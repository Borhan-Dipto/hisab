import { describe, expect, it } from "vitest";
import type { Order, PayoutLine } from "../reconcile/types";
import { findDuplicateOrders, findDuplicatePayouts } from "./duplicates";

function order(orderId: string, extra: Partial<Order> = {}): Order {
  return { orderId, codAmount: 1000, ...extra };
}

function line(orderId: string | undefined, paid: number, extra: Partial<PayoutLine> = {}): PayoutLine {
  return { orderId, status: "delivered", collected: 1000, deliveryCharge: 0, codCharge: 0, paid, ...extra };
}

describe("findDuplicateOrders", () => {
  it("returns nothing when every order id is unique", () => {
    expect(findDuplicateOrders([order("VST-1"), order("VST-2"), order("VST-3")])).toEqual([]);
  });

  it("flags an order id that appears twice", () => {
    const a = order("VST-1", { customerName: "Rahim" });
    const b = order("VST-1", { customerName: "Karim" });
    const c = order("VST-2");
    const groups = findDuplicateOrders([a, b, c]);
    expect(groups).toEqual([{ id: "VST-1", rows: [1, 2], items: [a, b] }]);
  });

  it("matches ids that only differ by case, spacing or a leading #", () => {
    const a = order("#VST-1");
    const b = order(" vst-1 ");
    expect(findDuplicateOrders([a, b])).toEqual([{ id: "VST-1", rows: [1, 2], items: [a, b] }]);
  });

  it("can report more than one duplicate group, each with its own rows", () => {
    const a1 = order("VST-1");
    const a2 = order("VST-1");
    const b1 = order("VST-2");
    const b2 = order("VST-2");
    const c = order("VST-3");
    const groups = findDuplicateOrders([a1, b1, a2, b2, c]);
    expect(groups).toEqual([
      { id: "VST-1", rows: [1, 3], items: [a1, a2] },
      { id: "VST-2", rows: [2, 4], items: [b1, b2] },
    ]);
  });

  it("ignores rows with no usable order id", () => {
    expect(findDuplicateOrders([order(""), order("  ")])).toEqual([]);
  });
});

describe("findDuplicatePayouts", () => {
  it("returns nothing when every order id is paid at most once", () => {
    expect(findDuplicatePayouts([line("VST-1", 1000), line("VST-2", 900), line("VST-3", 0)])).toEqual([]);
  });

  it("flags an order id paid out twice", () => {
    const a = line("VST-1", 1000);
    const b = line("VST-1", 1000);
    const groups = findDuplicatePayouts([a, b]);
    expect(groups).toEqual([{ id: "VST-1", rows: [1, 2], items: [a, b] }]);
  });

  it("does not flag the same order id appearing twice when only one line actually paid out", () => {
    // e.g. a pending line later followed by the real payout, or a zeroed-out correction row.
    const pending = line("VST-1", 0, { status: "pending" });
    const paid = line("VST-1", 1000);
    expect(findDuplicatePayouts([pending, paid])).toEqual([]);
  });

  it("ignores lines with no order id, even when every other field matches", () => {
    expect(findDuplicatePayouts([line(undefined, 1000), line(undefined, 1000)])).toEqual([]);
  });

  it("matches ids that only differ by case, spacing or a leading #", () => {
    const a = line("#VST-1", 500);
    const b = line(" vst-1 ", 500);
    expect(findDuplicatePayouts([a, b])).toEqual([{ id: "VST-1", rows: [1, 2], items: [a, b] }]);
  });
});
