import { describe, expect, it } from "vitest";
import { STRINGS } from "./i18n";

describe("i18n strings", () => {
  it.each(["en", "bn"] as const)("%s: every value is a non-empty string or function", (locale) => {
    for (const [key, value] of Object.entries(STRINGS[locale])) {
      if (typeof value === "function") continue;
      expect(value, `${locale}.${key}`).toEqual(expect.any(String));
      expect((value as string).length, `${locale}.${key} should not be empty`).toBeGreaterThan(0);
    }
  });

  it("pluralises English row counts correctly at the n=1 boundary", () => {
    expect(STRINGS.en.rowsRead(1)).toBe("1 row read");
    expect(STRINGS.en.rowsRead(2)).toBe("2 rows read");
    expect(STRINGS.en.rowsRead(0)).toBe("0 rows read");
  });

  it("pluralises the English dropped-rows warning's was/were correctly", () => {
    expect(STRINGS.en.droppedRowsWarning(1)).toContain("1 row had a problem and was left out");
    expect(STRINGS.en.droppedRowsWarning(2)).toContain("2 rows had a problem and were left out");
  });

  it("formats the Bangla 'showing X of Y' order with total-first word order", () => {
    expect(STRINGS.bn.showingOfOrders(3, 10)).toBe("10টার মধ্যে 3টা অর্ডার দেখানো হচ্ছে");
  });

  it("renders the export button label the same way in both locales when nothing is filtered out", () => {
    expect(STRINGS.en.exportAll).toBe("Export CSV");
    expect(STRINGS.bn.exportAll).toBe("CSV এক্সপোর্ট করুন");
  });

  it("interpolates an order id into the show/hide details labels for both locales", () => {
    expect(STRINGS.en.showDetailsFor("VST-1")).toBe("Show details for order VST-1");
    expect(STRINGS.bn.showDetailsFor("VST-1")).toContain("VST-1");
  });

  it("interpolates a date into the print report's 'generated on' line for both locales", () => {
    expect(STRINGS.en.printGeneratedOn("2026-12-05")).toBe("Generated on 2026-12-05");
    expect(STRINGS.bn.printGeneratedOn("2026-12-05")).toContain("2026-12-05");
  });

  it("pluralises the English print-report order count correctly at the n=1 boundary", () => {
    expect(STRINGS.en.printOrderCount(1)).toBe("1 order");
    expect(STRINGS.en.printOrderCount(2)).toBe("2 orders");
  });

  it("keeps the Bangla print-period placeholder in standard Hindu-Arabic digits, not Bangla numerals", () => {
    expect(STRINGS.bn.printPeriodPlaceholder).toMatch(/1.{0,2}15/);
    expect(STRINGS.bn.printPeriodPlaceholder).not.toMatch(/[০-৯]/);
  });
});
