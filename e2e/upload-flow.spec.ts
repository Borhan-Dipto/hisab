import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

/**
 * Exercises the one flow every other check in this project assumes works: open the app, bring
 * in two CSVs (here, the built-in sample data — same shape a real shop's export would take), and
 * see a real reconciliation. Runs against a production build (see playwright.config.ts) so it
 * catches anything a dev-only run would miss, the way every manual pre-release check recorded in
 * CHANGELOG.md has been done so far — this test automates that check instead of relying on it
 * being redone by hand before every release.
 */
test.describe("upload → results flow", () => {
  test("sample data reconciles into a results table with real numbers", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Hisab", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "The problem" })).toBeVisible();

    await page.getByRole("button", { name: "Try with sample data" }).click();

    await expect(page.getByText("sample-orders.csv")).toBeVisible();
    await expect(page.getByText("sample-payout.csv")).toBeVisible();

    // The sample files are built to auto-map cleanly; both mapping panels should say so rather
    // than asking the visitor to fix anything before they've even seen a result.
    await expect(page.getByText("All required columns are matched.")).toHaveCount(2);

    await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();

    // One row per order in the sample set (8), not a placeholder count.
    await expect(page.getByText("Showing 8 of 8 orders")).toBeVisible();
    await expect(page.locator("table tbody tr")).toHaveCount(8);

    // The sample data is built to cover every result status; a returned order must show as such.
    const returnedRow = page.locator("tbody tr", { has: page.getByText("Kamal Hossain") });
    await expect(returnedRow.getByText("Returned", { exact: true })).toBeVisible();

    // The headline "still owed" figure is a real computed taka amount, not empty or zero-shaped.
    const outstandingCard = page.getByText("Still owed", { exact: true }).locator("..");
    await expect(outstandingCard).toContainText("৳");

    // Free-text search narrows the table down to the matching order and back.
    await page.getByLabel("Search").fill("Rafiq");
    await expect(page.getByText("Showing 1 of 8 orders")).toBeVisible();
    await expect(page.getByRole("cell", { name: "VST-101 Rafiq Islam" })).toBeVisible();
    await page.getByLabel("Search").fill("");
    await expect(page.getByText("Showing 8 of 8 orders")).toBeVisible();
  });

  test("exports the reconciled rows as a CSV file", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Try with sample data" }).click();
    await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export CSV" }).click(),
    ]);

    expect(download.suggestedFilename()).toMatch(/^hisab-results-all-\d{4}-\d{2}-\d{2}\.csv$/);
    const path = await download.path();
    expect(path).toBeTruthy();
    const content = await readFile(path!, "utf-8");
    expect(content).toContain("VST-101");
    expect(content).toContain("VST-108");
  });

  test("opens and closes the printable report", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Try with sample data" }).click();
    await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();

    await page.getByRole("button", { name: "Print report" }).click();
    const dialog = page.getByRole("dialog", { name: "Payout reconciliation report" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("8 orders")).toBeVisible();

    await page.getByRole("button", { name: "Close" }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("switches the interface to Bangla and back without losing the loaded data", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Try with sample data" }).click();
    await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();

    await page.getByRole("button", { name: "বাংলা" }).click();
    await expect(page.getByRole("heading", { name: "হিসাব", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "ফলাফল" })).toBeVisible();

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { name: "Hisab", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  });

  test("has no horizontal scroll at a narrow mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: "Try with sample data" }).click();
    await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);
  });
});
