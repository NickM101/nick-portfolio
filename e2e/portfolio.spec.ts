import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "e2e-password-12345";

async function waitForHydration(page: Page, selector: string): Promise<void> {
  await page.waitForLoadState("networkidle");
  await page.waitForFunction((target) => {
    const element = document.querySelector(target);
    return Boolean(element && Object.keys(element).some((key) => key.startsWith("__reactProps") || key.startsWith("__reactFiber")));
  }, selector);
  // Let React finish committing hydration before typing into controlled fields.
  await page.waitForTimeout(100);
}

async function signIn(page: Page): Promise<void> {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function advanceWizard(page: Page, times = 1): Promise<void> {
  for (let index = 0; index < times; index += 1) {
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
}

async function tinyPng(): Promise<Buffer> {
  return sharp({ create: { width: 40, height: 30, channels: 4, background: { r: 184, g: 67, b: 27, alpha: 1 } } })
    .png()
    .toBuffer();
}

test.describe("authentication and access control", () => {
  test("unauthenticated visitors are sent to login and the upload API returns 401", async ({ page, request }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { name: "Welcome back." })).toBeVisible();

    await page.goto("/admin/writing");
    await expect(page).toHaveURL(/\/admin\/login$/);

    const upload = await request.post("/api/admin/upload", {
      multipart: {
        file: { name: "x.png", mimeType: "image/png", buffer: await tinyPng() },
      },
    });
    expect(upload.status()).toBe(401);
  });

  test("wrong credentials fail, correct credentials sign in, and sign out ends the session", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("That email and password combination is not correct.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Your studio." })).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login\?loggedOut=1/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("a narrow desktop viewport is sent away from admin to the public home page", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 700 });
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Welcome back." })).not.toBeVisible();

    await page.goto("/admin/writing/new");
    await expect(page).toHaveURL(/\/$/);
  });

  test.describe("phone user agent", () => {
    test.use({
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      viewport: { width: 390, height: 844 },
    });

    test("admin routes and admin uploads are blocked", async ({ page }) => {
      await page.goto("/admin/login");
      await expect(page).toHaveURL(/\/$/);
      await page.goto("/admin");
      await expect(page).toHaveURL(/\/$/);
      await page.goto("/admin/writing/new");
      await expect(page).toHaveURL(/\/$/);

      const status = await page.evaluate(async () => {
        const response = await fetch("/api/admin/upload", { method: "POST", body: new FormData() });
        return response.status;
      });
      expect(status).toBe(403);
    });
  });
});

test.describe("writing pipeline", () => {
  test("draft stays private; publishing and editing update the public site immediately", async ({ page }) => {
    test.setTimeout(90_000);
    const suffix = Date.now().toString(36);
    const title = `E2E field notes ${suffix}`;
    const slug = `e2e-field-notes-${suffix}`;
    const body = "## A section heading\n\nSome **bold** body copy for the end-to-end test.";

    await signIn(page);
    await page.goto("/admin/writing/new");
    await waitForHydration(page, "#title");
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Slug", { exact: true }).fill(slug);
    await page.getByLabel("Topic", { exact: true }).fill("Engineering");
    await advanceWizard(page);
    await page.getByLabel("Excerpt", { exact: true }).fill("A short excerpt written by the end-to-end test.");
    await advanceWizard(page);
    await page.getByLabel("Body", { exact: true }).fill(body);
    await advanceWizard(page, 7);
    await page.getByRole("button", { name: "Create article" }).click();

    await expect(page).toHaveURL(/\/admin\/writing\/[0-9a-f-]+\?saved=1$/);
    const editUrl = page.url().replace("?saved=1", "");
    await expect(page.getByText("Saved.")).toBeVisible();

    const draftResponse = await page.request.get(`/writing/${slug}`);
    expect(draftResponse.status()).toBe(404);
    await page.goto("/writing");
    await expect(page.getByText(title)).toHaveCount(0);

    await page.goto(editUrl);
    await waitForHydration(page, "#title");
    await advanceWizard(page, 4);
    await page.getByLabel("Status", { exact: true }).selectOption("published");
    await advanceWizard(page, 5);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\?saved=1$/);

    await page.goto(`/writing/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "A section heading" })).toBeVisible();
    await expect(page.getByText("bold body copy")).toBeVisible();

    await page.goto("/writing");
    await expect(page.getByText(title).first()).toBeVisible();

    const updatedTitle = `${title} (updated)`;
    await page.goto(editUrl);
    await waitForHydration(page, "#title");
    await page.getByLabel("Title", { exact: true }).fill(updatedTitle);
    await advanceWizard(page, 9);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\?saved=1$/);

    await page.goto(`/writing/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: updatedTitle })).toBeVisible();
    await page.goto("/writing");
    await expect(page.getByText(updatedTitle).first()).toBeVisible();
  });
});

test.describe("work pipeline", () => {
  test("a case study can be drafted, published and appears on home, work and its own page", async ({ page }) => {
    test.setTimeout(90_000);
    const suffix = Date.now().toString(36);
    const title = `E2E case study ${suffix}`;
    const slug = `e2e-case-study-${suffix}`;
    const body = "## What we changed\n\nThe **outcome** was a calmer release process.";

    await signIn(page);
    await page.goto("/admin/work/new");
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Slug", { exact: true }).fill(slug);
    await page.getByLabel("Category", { exact: true }).fill("Software Engineering");
    await advanceWizard(page);
    await page.getByLabel("Summary", { exact: true }).fill("A summary long enough to describe this end-to-end case study.");
    await advanceWizard(page);
    await page.getByLabel("Case study body", { exact: true }).fill(body);
    await advanceWizard(page);
    await page.getByLabel("Role", { exact: true }).fill("Lead engineer");
    await page.getByLabel("Timeline", { exact: true }).fill("4 weeks");
    await advanceWizard(page);
    await page.getByLabel("Facts", { exact: true }).fill("Stack: TypeScript, SQLite");
    await page.getByLabel("Outline", { exact: true }).fill("The problem: Too many hand-offs");
    await advanceWizard(page);
    await advanceWizard(page);
    await page.getByLabel("Sort order", { exact: true }).fill("0");
    await advanceWizard(page);
    await advanceWizard(page);
    await page.getByRole("button", { name: "Create project" }).click();

    await expect(page).toHaveURL(/\/admin\/work\/[0-9a-f-]+\?saved=1$/);
    const editUrl = page.url().replace("?saved=1", "");

    expect((await page.request.get(`/work/${slug}`)).status()).toBe(404);
    await page.goto("/work");
    await expect(page.getByText(title)).toHaveCount(0);
    await page.goto("/");
    await expect(page.getByText(title)).toHaveCount(0);

    await page.goto(editUrl);
    await advanceWizard(page, 6);
    await page.getByLabel("Status", { exact: true }).selectOption("published");
    await advanceWizard(page);
    await advanceWizard(page);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/\?saved=1$/);

    await page.goto(`/work/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "What we changed" })).toBeVisible();
    await expect(page.getByText("calmer release process")).toBeVisible();
    await expect(page.getByText("TypeScript, SQLite", { exact: true })).toBeVisible();

    await page.goto("/work");
    await expect(page.getByText(title).first()).toBeVisible();
    await page.goto("/");
    await expect(page.getByText(title).first()).toBeVisible();
  });
});

test.describe("media uploads", () => {
  test("authenticated uploads validate content and serve the stored file", async ({ page }) => {
    await signIn(page);

    const rejected = await page.request.post("/api/admin/upload", {
      multipart: {
        file: { name: "evil.png", mimeType: "image/png", buffer: Buffer.from("this is not a png") },
      },
    });
    expect(rejected.status()).toBe(400);
    await expect(rejected.json()).resolves.toMatchObject({ error: expect.stringMatching(/do not match|image/i) });

    const missingAlt = await page.request.post("/api/admin/upload", {
      multipart: {
        file: { name: "no-alt.png", mimeType: "image/png", buffer: await tinyPng() },
      },
    });
    expect(missingAlt.status()).toBe(400);
    await expect(missingAlt.json()).resolves.toMatchObject({ error: expect.stringMatching(/alt text/i) });

    const uploaded = await page.request.post("/api/admin/upload", {
      multipart: {
        file: { name: "tiny.png", mimeType: "image/png", buffer: await tinyPng() },
        alt: "A tiny ember square",
      },
    });
    expect(uploaded.status()).toBe(201);
    const payload = (await uploaded.json()) as { media: { url: string; width: number; height: number; alt: string } };
    expect(payload.media.width).toBe(40);
    expect(payload.media.height).toBe(30);
    expect(payload.media.alt).toBe("A tiny ember square");
    expect(payload.media.url).toMatch(/^\/media\/.+\.png$/);

    const served = await page.request.get(payload.media.url);
    expect(served.status()).toBe(200);
    expect(served.headers()["content-type"]).toBe("image/png");

    await page.goto("/admin/media");
    await expect(page.getByAltText("A tiny ember square").or(page.locator(`img[src="${payload.media.url}"]`)).first()).toBeVisible();
  });
});

test.describe("resume PDF", () => {
  test("the resume page is gone and a newly uploaded PDF becomes the active CV download", async ({ page, request }) => {
    expect((await request.get("/resume")).status()).toBe(404);

    await page.goto("/");
    await expect(page.getByRole("link", { name: /^Resume$/ })).toHaveCount(0);
    const before = await page.locator("header a[download]").first().getAttribute("href");
    expect(before).toMatch(/\.pdf$/);

    await signIn(page);
    await page.goto("/admin/resume");
    const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n", "ascii");
    const pdfForm = page.locator("form").filter({ has: page.locator("#resume-file") });
    await page.locator("#resume-file").setInputFiles({ name: "e2e-resume.pdf", mimeType: "application/pdf", buffer: pdf });
    await pdfForm.getByRole("button", { name: "Continue", exact: true }).click();
    await page.locator("#resume-alt").fill("E2E resume PDF");
    await pdfForm.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Upload and activate PDF" }).click();
    await expect(page).toHaveURL(/\/admin\/resume\?saved=pdf$/);
    await expect(page.getByText("Resume PDF updated and set as the active download.")).toBeVisible();

    await page.goto("/");
    const after = await page.locator("header a[download]").first().getAttribute("href");
    expect(after).toMatch(/^\/media\/.+\.pdf$/);
    expect(after).not.toBe(before);
    const file = await page.request.get(after!);
    expect(file.status()).toBe(200);
    expect(file.headers()["content-type"]).toBe("application/pdf");
  });
});

test.describe("site settings", () => {
  test("editing contact copy in the admin updates the cached public site", async ({ page }) => {
    const copy = `A freshly edited contact note from the E2E run ${Date.now().toString(36)}.`;
    await signIn(page);
    await page.goto("/admin/site");
    const contactForm = page.locator("form").filter({ has: page.locator("#contact-copy-message") });
    await page.getByLabel("Short contact message").fill(copy);
    await contactForm.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Save contact copy" }).click();
    await expect(page.getByText("Contact copy updated")).toBeVisible();

    await page.goto("/contact");
    await expect(page.getByText(copy)).toBeVisible();
    await page.goto("/");
    await expect(page.getByText(copy)).toBeVisible();
  });
});

test.describe("contact form", () => {
  test("rejects an invalid message, then stores a valid one in the admin inbox", async ({ page }) => {
    const suffix = Date.now().toString(36);
    const message = `Hello Nick — this is an end-to-end inquiry ${suffix} with enough words to pass validation.`;

    await page.goto("/contact");
    await expect(page.getByRole("heading", { name: /Good work starts with/ })).toBeVisible();
    await waitForHydration(page, "#contact-name");

    await page.getByLabel("First — who am I talking to?").fill("E2E Visitor");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Where should I reply?").fill("visitor@example.com");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("A number to reach you on?").fill("0700 123 456");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("radio", { name: /An employment opportunity/ }).check();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Tell me a little about it.").fill("Too short");
    // Let the time trap see a human-paced conversation (bots submit in under 1.5s and get a silent success).
    await page.waitForTimeout(1700);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Please write at least 20 characters.")).toBeVisible();

    await page.getByLabel("Tell me a little about it.").fill(message);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Does this look right?" })).toBeVisible();
    await expect(page.getByText("An employment opportunity — Full-time, contract or advisory role")).toBeVisible();
    await expect(page.getByText("0700 123 456")).toBeVisible();
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText("Message received.");
    await expect(page.getByText("Thanks — your message is in.")).toBeVisible();

    await signIn(page);
    await page.goto("/admin/messages");
    await expect(page.getByText("Role opportunity").first()).toBeVisible();
    await expect(page.getByText(message).first()).toBeVisible();
    await expect(page.getByText("visitor@example.com").first()).toBeVisible();
    await expect(page.getByText("0700 123 456").first()).toBeVisible();
  });
});
