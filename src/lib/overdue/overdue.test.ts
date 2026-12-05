import { describe, expect, it } from "vitest";
import type { Order, OrderResult } from "../reconcile/types";
import { findOverdue } from "./overdue";

const ASOF = new Date("2026-12-05T12:00:00Z");

function order(date: string | undefined, extra: Partial<Order> = {}): Order {
  return { orderId: "VST-1", codAmount: 1000, date, ...extra };
}

function result(status: OrderResult["status"], date: string | undefined, extra: Partial<OrderResult> = {}): OrderResult {
  return {
    order: order(date),
    status,
    matchedBy: "order_id",
    collected: 1000,
    fees: 0,
    expectedPayout: 1000,
    paid: 0,
    difference: -1000,
    ...extra,
  };
}

describe("findOverdue", () => {
  it("flags an unpaid result more than the threshold past its order date", () => {
    const r = result("unpaid", "2026-11-20"); // 15 days before asOf
    expect(findOverdue([r], { asOf: ASOF })).toEqual([{ result: r, daysOverdue: 15 }]);
  });

  it("flags a short_paid result the same way", () => {
    const r = result("short_paid", "2026-11-01"); // 34 days
    expect(findOverdue([r], { asOf: ASOF })).toEqual([{ result: r, daysOverdue: 34 }]);
  });

  it("does not flag a result within the threshold", () => {
    const r = result("unpaid", "2026-12-01"); // 4 days before asOf, default threshold 7
    expect(findOverdue([r], { asOf: ASOF })).toEqual([]);
  });

  it("does not flag exactly the threshold — only more than it", () => {
    const r = result("unpaid", "2026-11-28"); // exactly 7 days before asOf
    expect(findOverdue([r], { asOf: ASOF, thresholdDays: 7 })).toEqual([]);
  });

  it.each<OrderResult["status"]>(["paid", "over_paid", "returned", "pending", "partial"])(
    "never flags a %s result, however old",
    (status) => {
      const r = result(status, "2020-01-01");
      expect(findOverdue([r], { asOf: ASOF })).toEqual([]);
    },
  );

  it("skips a result with no order date", () => {
    const r = result("unpaid", undefined);
    expect(findOverdue([r], { asOf: ASOF })).toEqual([]);
  });

  it("skips a result with a malformed order date", () => {
    const r = result("unpaid", "not-a-date");
    expect(findOverdue([r], { asOf: ASOF })).toEqual([]);
  });

  it("skips a result whose order date is in the future", () => {
    const r = result("unpaid", "2026-12-10");
    expect(findOverdue([r], { asOf: ASOF })).toEqual([]);
  });

  it("respects a custom threshold", () => {
    const r = result("unpaid", "2026-11-20"); // 15 days
    expect(findOverdue([r], { asOf: ASOF, thresholdDays: 20 })).toEqual([]);
    expect(findOverdue([r], { asOf: ASOF, thresholdDays: 10 })).toEqual([{ result: r, daysOverdue: 15 }]);
  });

  it("sorts the most overdue first", () => {
    const soonest = result("unpaid", "2026-11-25"); // 10 days
    const oldest = result("short_paid", "2026-10-01"); // 65 days
    const middle = result("unpaid", "2026-11-10"); // 25 days
    expect(findOverdue([soonest, oldest, middle], { asOf: ASOF })).toEqual([
      { result: oldest, daysOverdue: 65 },
      { result: middle, daysOverdue: 25 },
      { result: soonest, daysOverdue: 10 },
    ]);
  });

  it("defaults asOf to now when not given", () => {
    const r = result("unpaid", "2000-01-01");
    const [overdue] = findOverdue([r]);
    expect(overdue.result).toBe(r);
    expect(overdue.daysOverdue).toBeGreaterThan(365);
  });
});
