import { describe, expect, it } from "vitest";
import type { Order, OrderResult, PayoutLine } from "../../lib/reconcile";
import { describeResult } from "./describe-result";

function order(): Order {
  return { orderId: "VST-1", codAmount: 1000 };
}

function line(over: Partial<PayoutLine> = {}): PayoutLine {
  return { status: "delivered", collected: 1000, deliveryCharge: 60, codCharge: 10, paid: 930, ...over };
}

function result(over: Partial<OrderResult>): OrderResult {
  return {
    order: order(),
    matchedBy: "order_id",
    status: "paid",
    collected: 1000,
    fees: 70,
    expectedPayout: 930,
    paid: 930,
    difference: 0,
    ...over,
  };
}

describe("describeResult (English)", () => {
  it("explains there's nothing to compare when no payout line matched", () => {
    expect(describeResult(result({ line: undefined, matchedBy: "none", status: "pending" }), "en")).toEqual([
      "No payout line has matched this order yet — there's nothing to compare it against.",
    ]);
  });

  it("names the match method", () => {
    const lines = describeResult(result({ line: line(), matchedBy: "consignment_id" }), "en");
    expect(lines[0]).toBe("Matched by consignment ID.");
  });

  it("breaks down collected, fees and expected payout", () => {
    const lines = describeResult(result({ line: line() }), "en");
    expect(lines).toContain("The courier collected ৳1,000 from the customer.");
    expect(lines).toContain("Courier fees came to ৳70 (delivery ৳60 + COD charge ৳10).");
    expect(lines).toContain("Expected payout = collected − fees = ৳930.");
    expect(lines).toContain("The courier actually paid out ৳930.");
  });

  it("flags a shortfall as still owed", () => {
    const lines = describeResult(result({ line: line({ paid: 800 }), paid: 800, difference: -130 }), "en");
    expect(lines.at(-1)).toBe("That's ৳130 less than expected — still owed to you.");
  });

  it("flags an overpayment", () => {
    const lines = describeResult(result({ line: line({ paid: 1000 }), paid: 1000, difference: 70 }), "en");
    expect(lines.at(-1)).toBe("That's ৳70 more than expected — an overpayment.");
  });

  it("reports an exact match as paid in full", () => {
    const lines = describeResult(result({ line: line() }), "en");
    expect(lines.at(-1)).toBe("Paid in full, exactly as expected.");
  });

  it("treats a sub-paisa difference as paid in full, not a shortfall or overpayment", () => {
    const lines = describeResult(result({ line: line(), difference: 0.001 }), "en");
    expect(lines.at(-1)).toBe("Paid in full, exactly as expected.");
  });
});

describe("describeResult (Bangla)", () => {
  it("explains there's nothing to compare when no payout line matched", () => {
    expect(describeResult(result({ line: undefined, matchedBy: "none", status: "pending" }), "bn")).toEqual([
      "এই অর্ডারের সাথে এখনো কোনো পেআউট লাইন মেলেনি — তুলনা করার কিছু নেই।",
    ]);
  });

  it("names the match method in Bangla", () => {
    const lines = describeResult(result({ line: line(), matchedBy: "consignment_id" }), "bn");
    expect(lines[0]).toBe("মিলেছে কনসাইনমেন্ট আইডি দিয়ে।");
  });

  it("breaks down collected, fees and expected payout with the same taka figures as English", () => {
    const lines = describeResult(result({ line: line() }), "bn");
    expect(lines.some((l) => l.includes("৳1,000"))).toBe(true);
    expect(lines.some((l) => l.includes("৳70") && l.includes("৳60") && l.includes("৳10"))).toBe(true);
    expect(lines.some((l) => l.includes("৳930"))).toBe(true);
  });

  it("flags a shortfall as still owed, in Bangla", () => {
    const lines = describeResult(result({ line: line({ paid: 800 }), paid: 800, difference: -130 }), "bn");
    expect(lines.at(-1)).toBe("এটা প্রত্যাশিতের চেয়ে ৳130 কম — এখনো আপনার পাওনা।");
  });

  it("reports an exact match as paid in full, in Bangla", () => {
    const lines = describeResult(result({ line: line() }), "bn");
    expect(lines.at(-1)).toBe("পুরো টাকা পরিশোধিত, ঠিক প্রত্যাশামতো।");
  });
});
