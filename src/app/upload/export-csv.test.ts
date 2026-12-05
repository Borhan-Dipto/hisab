import { describe, expect, it } from "vitest";
import type { Order, OrderResult, PayoutLine } from "../../lib/reconcile";
import { buildResultsCsv } from "./export-csv";

function order(over: Partial<Order> = {}): Order {
  return { orderId: "VST-1", codAmount: 1000, ...over };
}

function line(over: Partial<PayoutLine> = {}): PayoutLine {
  return { status: "delivered", collected: 1000, deliveryCharge: 60, codCharge: 10, paid: 930, ...over };
}

function result(over: Partial<OrderResult> = {}): OrderResult {
  return {
    order: order(),
    line: line(),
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

describe("buildResultsCsv", () => {
  it("starts with a header row naming every column", () => {
    const csv = buildResultsCsv([]);
    expect(csv).toBe(
      "Order ID,Customer name,Phone,Consignment ID,Status,Matched by,Collected,Fees,Expected payout,Paid,Difference",
    );
  });

  it("renders one row per result with plain-English status and match labels", () => {
    const csv = buildResultsCsv([
      result({
        order: order({ customerName: "Rahim", phone: "01712345678", consignmentId: "CN-1" }),
        status: "short_paid",
        matchedBy: "consignment_id",
        difference: -130,
      }),
    ]);
    const rows = csv.split("\r\n");
    expect(rows).toHaveLength(2);
    expect(rows[1]).toBe("VST-1,Rahim,01712345678,CN-1,Short paid,Consignment ID,1000,70,930,930,-130");
  });

  it("leaves optional fields blank rather than writing undefined", () => {
    const csv = buildResultsCsv([result({ order: order() })]);
    const [, row] = csv.split("\r\n");
    const fields = row.split(",");
    // Customer name, phone, consignment ID
    expect(fields.slice(1, 4)).toEqual(["", "", ""]);
  });

  it("quotes a field that contains a comma and escapes embedded quotes", () => {
    const csv = buildResultsCsv([result({ order: order({ customerName: 'Rahim "Bhai", Jr.' }) })]);
    const [, row] = csv.split("\r\n");
    expect(row).toContain('"Rahim ""Bhai"", Jr."');
  });

  it("rounds amounts to at most 2 decimal places and keeps negative signs", () => {
    const csv = buildResultsCsv([result({ collected: 999.995, difference: -0.004 })]);
    const [, row] = csv.split("\r\n");
    const fields = row.split(",");
    expect(fields[6]).toBe("1000"); // 999.995 rounds to 1000.00 -> "1000"
    expect(fields[10]).toBe("0"); // -0.004 rounds to -0 -> normalized to "0"
  });

  it("uses CRLF between rows", () => {
    const csv = buildResultsCsv([result(), result({ order: order({ orderId: "VST-2" }) })]);
    expect(csv.split("\r\n")).toHaveLength(3);
    expect(csv).not.toMatch(/[^\r]\n/);
  });
});
