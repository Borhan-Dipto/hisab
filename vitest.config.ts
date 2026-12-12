import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Playwright owns everything under e2e/ (see playwright.config.ts) — without this, Vitest's
    // default include pattern picks up e2e/*.spec.ts too and tries to run Playwright's `test()`
    // under its own runner, which fails immediately since there's no browser or page fixture.
    exclude: ["**/node_modules/**", "**/dist/**", "**/.next/**", "e2e/**"],
  },
});
