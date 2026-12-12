import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against a real production build (`next build && next start`), the same
 * way every manual pre-release check recorded in CHANGELOG.md has been done — a dev-server run
 * would miss issues Turbopack's production optimizations or static generation can introduce.
 * Only Chromium is configured: it's the browser available in this project's environments, and
 * it's enough to catch real regressions in the one flow that matters most — upload (or sample
 * data) through to a working results table.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // CI already ran `npm run build` as its own step before this; reuse that output instead of
    // building a second time. Outside CI, build first so `npm run test:e2e` works on its own.
    command: process.env.CI ? "npm run start -- -p 4173" : "npm run build && npm run start -- -p 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
