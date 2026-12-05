import { describe, expect, it } from "vitest";
import type { Order, OrderResult, PayoutLine } from "../reconcile/types";
import type { RateCard } from "../ratecard/types";
import type { ParcelInfo } from "../overcharge/overcharge";
import { findReturnChargeIssues } from "./returncharge";

const card: RateCard = {
  courier: "Test Courier",
  zones: [
    {
      zone: "inside_dhaka",
      tier: { baseWeightKg: 1, baseCharge: 60, extraPerKg: 15 },
      returnTier: { baseWeightKg: 1, baseCharge: 30, extraPerKg: 15 },
    },
  ],
  codChargePercent: 1,
};

function order(orderId: string): Order {
  return { orderId, codAmount: 1000 };
}

function returnedLine(deliveryCharge: number, codCharge = 0): PayoutLine {
  return { status: "returned", collected: 0, deliveryCharge, codCharge, paid: -deliveryCharge - codCharge };
}

function result(orderId: string, line: PayoutLine): OrderResult {
  return {
    order: order(orderId),
    line,
    status: "returned",
    matchedBy: "order_id",
    collected: 0,
    fees: line.deliveryCharge + line.codCharge,
    expectedPayout: -(line.deliveryCharge + line.codCharge),
    paid: line.paid,
    difference: 0,
  };
}

const parcelInfo = new Map<string, ParcelInfo>([["VST-1", { zone: "inside_dhaka", weightKg: 1 }]]);

describe("findReturnChargeIssues", () => {
  it("flags a COD charge billed on a returned parcel", () => {
    const r = result("VST-1", returnedLine(30, 10));
    const issues = findReturnChargeIssues([r], card, parcelInfo);
    expect(issues).toContainEqual({ result: r, kind: "cod_charge_on_return", expectedCharge: 0, actualCharge: 10, difference: 10 });
  });

  it("does not flag a returned parcel with no COD charge", () => {
    const r = result("VST-1", returnedLine(30, 0));
    expect(findReturnChargeIssues([r], card, parcelInfo)).toEqual([]);
  });

  it("flags a return fee higher than the rate card's return tier", () => {
    const r = result("VST-1", returnedLine(60)); // full delivery charge, not the discounted return fee
    const issues = findReturnChargeIssues([r], card, parcelInfo);
    expect(issues).toEqual([{ result: r, kind: "overcharged", expectedCharge: 30, actualCharge: 60, difference: 30 }]);
  });

  it("does not flag a return fee that matches the return tier", () => {
    const r = result("VST-1", returnedLine(30));
    expect(findReturnChargeIssues([r], card, parcelInfo)).toEqual([]);
  });

  it("ignores a line that wasn't returned", () => {
    const delivered: PayoutLine = { status: "delivered", collected: 1000, deliveryCharge: 1000, codCharge: 1000, paid: 0 };
    const r = result("VST-1", delivered);
    expect(findReturnChargeIssues([r], card, parcelInfo)).toEqual([]);
  });

  it("checks the COD-charge issue even with no parcel info, but skips the fee check", () => {
    const r = result("VST-1", returnedLine(999, 10));
    const issues = findReturnChargeIssues([r], card, new Map());
    expect(issues).toEqual([{ result: r, kind: "cod_charge_on_return", expectedCharge: 0, actualCharge: 10, difference: 10 }]);
  });

  it("can report both issues for the same line", () => {
    const r = result("VST-1", returnedLine(60, 10));
    const issues = findReturnChargeIssues([r], card, parcelInfo);
    expect(issues).toHaveLength(2);
    expect(issues.map((i) => i.kind).sort()).toEqual(["cod_charge_on_return", "overcharged"]);
  });

  it("sorts the worst difference first", () => {
    const small = result("VST-1", returnedLine(35)); // 5 over
    const big = result("VST-1", returnedLine(80)); // 50 over
    const issues = findReturnChargeIssues([small, big], card, parcelInfo);
    expect(issues.map((i) => i.difference)).toEqual([50, 5]);
  });

  it("respects a custom tolerance", () => {
    const r = result("VST-1", returnedLine(35)); // 5 over
    expect(findReturnChargeIssues([r], card, parcelInfo, { tolerance: 10 })).toEqual([]);
    expect(findReturnChargeIssues([r], card, parcelInfo, { tolerance: 1 })).toHaveLength(1);
  });
});
