import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://127.0.0.1:${PORT}`;
const e2eDb = "/tmp/opencode/nm-e2e/portfolio.db";
const e2eUploads = "/tmp/opencode/nm-e2e/uploads";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `rm -f ${e2eDb} ${e2eDb}-shm ${e2eDb}-wal && rm -rf ${e2eUploads} && pnpm db:seed && pnpm start -p ${PORT} -H 127.0.0.1`,
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SITE_URL: baseURL,
      DATABASE_PATH: e2eDb,
      STORAGE_DIR: e2eUploads,
      ADMIN_EMAIL: "admin@example.com",
      ADMIN_PASSWORD: "e2e-password-12345",
      ADMIN_NAME: "E2E Admin",
      COOKIE_INSECURE: "1",
    },
  },
});
