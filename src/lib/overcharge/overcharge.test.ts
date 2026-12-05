import { describe, expect, it } from "vitest";
import type { Order, OrderResult, PayoutLine } from "../reconcile/types";
import type { RateCard } from "../ratecard/types";
import { findOvercharges } from "./overcharge";
import type { ParcelInfo } from "./overcharge";

const card: RateCard = {
  courier: "Test Courier",
  zones: [{ zone: "inside_dhaka", tier: { baseWeightKg: 1, baseCharge: 60, extraPerKg: 15 } }],
  codChargePercent: 1,
};

function order(orderId: string, codAmount = 1000): Order {
  return { orderId, codAmount };
}

function line(deliveryCharge: number, codCharge: number): PayoutLine {
  return { status: "delivered", collected: 1000, deliveryCharge, codCharge, paid: 920 };
}

function result(orderId: string, l: PayoutLine | undefined, codAmount = 1000): OrderResult {
  return {
    order: order(orderId, codAmount),
    line: l,
    status: l ? "paid" : "pending",
    matchedBy: l ? "order_id" : "none",
    collected: l?.collected ?? 0,
    fees: l ? l.deliveryCharge + l.codCharge : 0,
    expectedPayout: 0,
    paid: l?.paid ?? 0,
    difference: 0,
  };
}

describe("findOvercharges", () => {
  it("flags a line charged more than the rate card says it should cost", () => {
    // Expected: delivery 60 (1kg, base) + cod 10 (1% of 1000) = 70. Charged 90.
    const r = result("VST-1", line(75, 15));
    const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "inside_dhaka", weightKg: 1 }]]);
    const flagged = findOvercharges([r], card, parcelInfo);
    expect(flagged).toEqual([{ result: r, expected: { deliveryCharge: 60, codCharge: 10, total: 70 }, actualCharge: 90, overcharge: 20 }]);
  });

  it("does not flag a line charged within tolerance of the expected total", () => {
    const r = result("VST-1", line(60, 10)); // exactly expected
    const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "inside_dhaka", weightKg: 1 }]]);
    expect(findOvercharges([r], card, parcelInfo)).toEqual([]);
  });

  it("does not flag a line charged less than expected", () => {
    const r = result("VST-1", line(40, 5));
    const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "inside_dhaka", weightKg: 1 }]]);
    expect(findOvercharges([r], card, parcelInfo)).toEqual([]);
  });

  it("skips a result with no payout line yet", () => {
    const r = result("VST-1", undefined);
    const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "inside_dhaka", weightKg: 1 }]]);
    expect(findOvercharges([r], card, parcelInfo)).toEqual([]);
  });

  it("skips a result with no known parcel info", () => {
    const r = result("VST-1", line(1000, 1000));
    expect(findOvercharges([r], card, new Map())).toEqual([]);
  });

  it("skips a result whose zone the rate card has no rates for", () => {
    const r = result("VST-1", line(1000, 1000));
    const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "sylhet", weightKg: 1 }]]);
    expect(findOvercharges([r], card, parcelInfo)).toEqual([]);
  });

  it("looks up parcel info by normalised order id", () => {
    const r = result("#vst 1", line(75, 15));
    const parcelInfo = new Map<string, ParcelInfo>([["VST1", { zone: "inside_dhaka", weightKg: 1 }]]);
    expect(findOvercharges([r], card, parcelInfo)).toHaveLength(1);
  });

  it("respects a custom tolerance", () => {
    const r = result("VST-1", line(65, 10)); // 5 over expected
    const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "inside_dhaka", weightKg: 1 }]]);
    expect(findOvercharges([r], card, parcelInfo, { tolerance: 10 })).toEqual([]);
    expect(findOvercharges([r], card, parcelInfo, { tolerance: 1 })).toHaveLength(1);
  });

  it("sorts the worst overcharge first", () => {
    const small = result("VST-1", line(65, 10)); // 5 over
    const big = result("VST-2", line(100, 50)); // 80 over
    const parcelInfo = new Map<string, ParcelInfo>([
      ["VST-1", { zone: "inside_dhaka", weightKg: 1 }],
      ["VST-2", { zone: "inside_dhaka", weightKg: 1 }],
    ]);
    const flagged = findOvercharges([small, big], card, parcelInfo);
    expect(flagged.map((f) => f.result.order.orderId)).toEqual(["VST-2", "VST-1"]);
  });
});
