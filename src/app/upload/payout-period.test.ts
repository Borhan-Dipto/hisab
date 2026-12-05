import { describe, expect, it } from "vitest";
import type { OrderResult } from "../../lib/reconcile";
import { formatPayoutPeriod, inferPayoutPeriod } from "./payout-period";

function result(overrides: { date?: string; paidOn?: string }): OrderResult {
  return {
    order: { orderId: "O1", codAmount: 100, date: overrides.date },
    line: overrides.paidOn ? { status: "delivered", collected: 100, deliveryCharge: 0, codCharge: 0, paid: 100, paidOn: overrides.paidOn } : undefined,
    status: "paid",
    matchedBy: "order_id",
    collected: 100,
    fees: 0,
    expectedPayout: 100,
    paid: 100,
    difference: 0,
  };
}

describe("inferPayoutPeriod", () => {
  it("returns undefined when no result carries any date", () => {
    expect(inferPayoutPeriod([result({}), result({})])).toBeUndefined();
  });

  it("returns undefined for an empty results list", () => {
    expect(inferPayoutPeriod([])).toBeUndefined();
  });

  it("uses a single date as both from and to when only one date appears", () => {
    expect(inferPayoutPeriod([result({ date: "2026-11-20" })])).toEqual({ from: "2026-11-20", to: "2026-11-20" });
  });

  it("spans across both order dates and payout paidOn dates", () => {
    const results = [
      result({ date: "2026-11-05" }),
      result({ paidOn: "2026-11-25" }),
      result({ date: "2026-11-12", paidOn: "2026-11-18" }),
    ];
    expect(inferPayoutPeriod(results)).toEqual({ from: "2026-11-05", to: "2026-11-25" });
  });

  it("ignores results with no date while still using dates from the others", () => {
    const results = [result({}), result({ date: "2026-11-01" }), result({}), result({ date: "2026-11-30" })];
    expect(inferPayoutPeriod(results)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
  });
});

describe("formatPayoutPeriod", () => {
  it("renders a single day as one date with no dash", () => {
    expect(formatPayoutPeriod({ from: "2026-11-20", to: "2026-11-20" })).toBe("2026-11-20");
  });

  it("renders a range with an en dash between the two dates", () => {
    expect(formatPayoutPeriod({ from: "2026-11-01", to: "2026-11-30" })).toBe("2026-11-01 – 2026-11-30");
  });
});
