import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "e2e-password-12345";
const LAPTOP = { width: 1366, height: 768 };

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

async function expectNoPageScroll(page: Page, label: string): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(metrics.scrollHeight, `${label} should fit without page scrolling`).toBeLessThanOrEqual(metrics.innerHeight + 1);
}

const PNG = sharp({ create: { width: 4, height: 4, channels: 4, background: { r: 184, g: 67, b: 27, alpha: 1 } } })
  .png()
  .toBuffer();
const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n", "ascii");

/** Steps through a wizard inside one form and checks the form itself fits the laptop viewport. */
async function walkFormSteps(page: Page, formSelector: string, label: string): Promise<void> {
  const form = page.locator(formSelector).first();
  await form.scrollIntoViewIfNeeded();
  const steps = await form.locator("[data-wizard-step]").count();
  for (let step = 0; step < steps; step += 1) {
    const height = await form.evaluate((element) => element.getBoundingClientRect().height);
    expect(height, `${label} step ${step + 1} height`).toBeLessThanOrEqual(LAPTOP.height - 16);
    const next = form.getByRole("button", { name: "Continue", exact: true });
    if ((await next.count()) > 0 && (await next.isVisible())) {
      const inputs = form.locator("[data-wizard-step]:not([hidden]) [required]");
      const inputCount = await inputs.count();
      for (let index = 0; index < inputCount; index += 1) {
        const input = inputs.nth(index);
        const tag = await input.evaluate((element) => element.tagName.toLowerCase());
        const type = await input.getAttribute("type");
        if (tag === "select") continue;
        if (type === "checkbox") {
          if (!(await input.isChecked())) await input.check();
          continue;
        }
        if (type === "file") {
          const id = (await input.getAttribute("id")) ?? "";
          const isPdf = id === "resume-file";
          await input.setInputFiles({
            name: isPdf ? "fit-check.pdf" : "fit-check.png",
            mimeType: isPdf ? "application/pdf" : "image/png",
            buffer: isPdf ? PDF : await PNG,
          });
          continue;
        }
        if ((await input.inputValue()) === "") {
          await input.fill(
            type === "email" ? "owner@example.com" : type === "url" ? "https://example.com" : "Laptop fit check value",
          );
        }
      }
      await next.click();
    }
  }
}

test.describe("admin wizards", () => {
  test("article creation validates steps and reviews before saving", async ({ page }) => {
    await page.setViewportSize(LAPTOP);
    await signIn(page);
    await page.goto("/admin/writing/new");
    await waitForHydration(page, "#title");

    const continueButton = page.getByRole("button", { name: "Continue", exact: true });

    // Empty required fields block progress.
    await continueButton.click();
    await expect(page.getByRole("heading", { name: "Basics" })).toBeVisible();

    await page.getByLabel("Title", { exact: true }).fill("Laptop wizard article");
    await page.getByLabel("Slug", { exact: true }).fill("laptop-wizard-article");
    await page.getByLabel("Topic", { exact: true }).fill("Engineering");
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Summary & tags" })).toBeVisible();
    await page.getByLabel("Excerpt", { exact: true }).fill("A short excerpt long enough for the wizard review step.");
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Body" })).toBeVisible();
    await page.getByLabel("Body", { exact: true }).fill("## Body heading\n\nEnough body copy to pass the wizard validation.");
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Media", exact: true })).toBeVisible();
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Governance & workflow" })).toBeVisible();
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Ownership & compliance" })).toBeVisible();
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "SEO & social" })).toBeVisible();
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Structured data" })).toBeVisible();
    await expect(page.getByText("JSON-LD preview", { exact: true })).toBeVisible();
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Localization" })).toBeVisible();
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Review & create", level: 2 })).toBeVisible();
    await expect(page.locator("[data-wizard-step]:not([hidden])").getByText("Laptop wizard article").first()).toBeVisible();
    await expect(
      page.locator("[data-wizard-step]:not([hidden])").getByText("/writing/laptop-wizard-article").first(),
    ).toBeVisible();
    await expect(page.getByText("Not set").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Create article" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue", exact: true })).toHaveCount(0);
  });

  test("project creation fits a laptop viewport across all steps", async ({ page }) => {
    await page.setViewportSize(LAPTOP);
    await signIn(page);
    await page.goto("/admin/work/new");

    const continueButton = page.getByRole("button", { name: "Continue", exact: true });

    await page.getByLabel("Title", { exact: true }).fill("Laptop wizard project");
    await page.getByLabel("Slug", { exact: true }).fill("laptop-wizard-project");
    await page.getByLabel("Category", { exact: true }).fill("Platform");
    await expectNoPageScroll(page, "project basics");
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Summary & tags" })).toBeVisible();
    await page.getByLabel("Summary", { exact: true }).fill("A project summary long enough for the wizard review step.");
    await expectNoPageScroll(page, "project summary");
    await continueButton.click();

    await expect(page.getByRole("heading", { name: "Case study body" })).toBeVisible();
    await page.getByLabel("Case study body", { exact: true }).fill("## Project heading\n\nEnough case study copy to pass validation.");
    await expectNoPageScroll(page, "project body");
    await continueButton.click();

    for (const title of ["Project details", "Story structure", "Media", "Publishing", "SEO"]) {
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
      await expectNoPageScroll(page, `project ${title}`);
      await continueButton.click();
    }

    await expect(page.getByRole("heading", { name: "Review & create", level: 2 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Create project" })).toBeVisible();
    await expectNoPageScroll(page, "project review");
  });

  test("embedded admin wizards fit within a laptop viewport", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(LAPTOP);
    await signIn(page);

    await page.goto("/admin/media");
    await walkFormSteps(page, 'form:has(#media-file)', "media upload");

    await page.goto("/admin/resume");
    await walkFormSteps(page, 'form:has(#resume-file)', "resume PDF");
    await walkFormSteps(page, 'form:has(#entry-new-title)', "resume entry");

    await page.goto("/admin/site");
    await walkFormSteps(page, 'form:has(#profile-firstName)', "profile");
    await walkFormSteps(page, 'form:has(#about-lede)', "about");
    await walkFormSteps(page, 'form:has(#contact-copy-message)', "contact copy");
    await walkFormSteps(page, 'form:has(#scene-prints)', "footer links");
    await walkFormSteps(page, 'form:has(input[name="groups"])', "expertise groups");
  });
});
