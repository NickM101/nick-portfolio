import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "e2e-password-12345";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const PUBLIC_ROUTES = [
  "/",
  "/expertise",
  "/work",
  "/work/operational-platform",
  "/about",
  "/writing",
  "/writing/operable-systems",
  "/contact",
  "/privacy",
];

const ADMIN_ROUTES = [
  "/admin",
  "/admin/writing",
  "/admin/writing/new",
  "/admin/work",
  "/admin/work/new",
  "/admin/resume",
  "/admin/site",
  "/admin/media",
  "/admin/messages",
];

interface Finding {
  route: string;
  id: string;
  impact: string;
  help: string;
  targets: string[];
}

async function prepare(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Skip the intro curtain and motion for stable contrast/visibility checks.
    try {
      localStorage.setItem("nm-motion", "off");
      sessionStorage.setItem("intro-seen", "1");
    } catch {
      // Storage can be blocked; the scan still works on the reduced-motion fallback.
    }
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
}

async function scan(page: Page, routes: string[]): Promise<Finding[]> {
  const findings: Finding[] = [];
  for (const route of routes) {
    await page.goto(route, { waitUntil: "load" });
    // Scroll through once so in-view reveals finish, then return to the top and let transitions settle.
    await page.evaluate(async () => {
      const step = Math.max(window.innerHeight * 0.75, 400);
      for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 70));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1000);
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    for (const violation of results.violations) {
      findings.push({
        route,
        id: violation.id,
        impact: violation.impact ?? "unknown",
        help: violation.help,
        targets: violation.nodes.flatMap((node) => node.target.map(String)),
      });
    }
  }
  return findings;
}

function report(findings: Finding[]): string {
  return findings
    .map((finding) => `[${finding.impact}] ${finding.route} · ${finding.id}: ${finding.help}\n    ${finding.targets.join("\n    ")}`)
    .join("\n");
}

test.describe("accessibility", () => {
  test("login page has no WCAG A/AA violations", async ({ page }) => {
    await prepare(page);
    const findings = await scan(page, ["/admin/login"]);
    expect(findings, report(findings)).toEqual([]);
  });

  test("key public routes have no WCAG A/AA violations", async ({ page }) => {
    test.setTimeout(120_000);
    await prepare(page);
    const findings = await scan(page, PUBLIC_ROUTES);
    expect(findings, report(findings)).toEqual([]);
  });

  test("key admin routes have no WCAG A/AA violations once signed in", async ({ page }) => {
    test.setTimeout(120_000);
    await prepare(page);
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    const findings = await scan(page, ADMIN_ROUTES);
    expect(findings, report(findings)).toEqual([]);
  });

  test("the custom 404 page has no WCAG A/AA violations", async ({ page }) => {
    await prepare(page);
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    const findings: Finding[] = results.violations.map((violation) => ({
      route: "/this-page-does-not-exist",
      id: violation.id,
      impact: violation.impact ?? "unknown",
      help: violation.help,
      targets: violation.nodes.flatMap((node) => node.target.map(String)),
    }));
    expect(findings, report(findings)).toEqual([]);
  });
});
