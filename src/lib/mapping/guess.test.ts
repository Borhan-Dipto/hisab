import { describe, expect, it } from "vitest";
import { guessOrderMapping, guessPayoutLineMapping } from "./guess";

describe("guessOrderMapping", () => {
  it("guesses a clean English header set", () => {
    const headers = ["Order ID", "COD Amount", "Phone", "Customer Name", "Consignment ID", "Date"];
    expect(guessOrderMapping(headers)).toEqual({
      orderId: "Order ID",
      codAmount: "COD Amount",
      phone: "Phone",
      customerName: "Customer Name",
      consignmentId: "Consignment ID",
      date: "Date",
    });
  });

  it("guesses an all-Bangla header set", () => {
    const headers = ["ইনভয়েস", "টাকা", "মোবাইল নম্বর", "গ্রাহকের নাম"];
    expect(guessOrderMapping(headers)).toEqual({
      orderId: "ইনভয়েস",
      codAmount: "টাকা",
      phone: "মোবাইল নম্বর",
      customerName: "গ্রাহকের নাম",
    });
  });

  it("guesses a mixed English/Bangla header set used by a real shop export", () => {
    const headers = ["Invoice", "সিওডি পরিমাণ", "Customer Phone", "তারিখ"];
    expect(guessOrderMapping(headers)).toEqual({
      orderId: "Invoice",
      codAmount: "সিওডি পরিমাণ",
      phone: "Customer Phone",
      date: "তারিখ",
    });
  });

  it("is case- and punctuation-insensitive", () => {
    const headers = ["order_id", "COD-AMOUNT", "Mobile.No"];
    expect(guessOrderMapping(headers)).toEqual({
      orderId: "order_id",
      codAmount: "COD-AMOUNT",
      phone: "Mobile.No",
    });
  });

  it("matches a synonym embedded in a longer header", () => {
    const headers = ["Customer Mobile Number", "Order Amount (COD)"];
    const mapping = guessOrderMapping(headers);
    expect(mapping.phone).toBe("Customer Mobile Number");
    expect(mapping.codAmount).toBe("Order Amount (COD)");
  });

  it("never assigns the same header to two fields", () => {
    // "Amount" alone only has a synonym for codAmount, so this shouldn't also claim phone or date.
    const headers = ["Amount"];
    const mapping = guessOrderMapping(headers);
    const assignedHeaders = Object.values(mapping);
    expect(new Set(assignedHeaders).size).toBe(assignedHeaders.length);
  });

  it("leaves fields unmapped when nothing matches", () => {
    const headers = ["Random Column", "Another One"];
    expect(guessOrderMapping(headers)).toEqual({});
  });

  it("prefers an exact match for one field over a substring match that would steal its header for another", () => {
    // "Total" is an exact match for codAmount; nothing else should grab it first via a substring pass.
    const headers = ["Total", "Order No"];
    const mapping = guessOrderMapping(headers);
    expect(mapping.codAmount).toBe("Total");
    expect(mapping.orderId).toBe("Order No");
  });
});

describe("guessPayoutLineMapping", () => {
  it("guesses a typical courier payout report header set", () => {
    const headers = [
      "Merchant Order ID",
      "Consignment No",
      "Status",
      "Collected Amount",
      "Delivery Charge",
      "COD Charge",
      "Paid Amount",
      "Payout Date",
    ];
    expect(guessPayoutLineMapping(headers)).toEqual({
      orderId: "Merchant Order ID",
      consignmentId: "Consignment No",
      status: "Status",
      collected: "Collected Amount",
      deliveryCharge: "Delivery Charge",
      codCharge: "COD Charge",
      paid: "Paid Amount",
      paidOn: "Payout Date",
    });
  });

  it("guesses Bangla payout-report headers", () => {
    const headers = ["অর্ডার আইডি", "স্ট্যাটাস", "সংগৃহীত টাকা", "পরিশোধিত"];
    expect(guessPayoutLineMapping(headers)).toEqual({
      orderId: "অর্ডার আইডি",
      status: "স্ট্যাটাস",
      collected: "সংগৃহীত টাকা",
      paid: "পরিশোধিত",
    });
  });

  it("does not confuse a payout's 'paid' column with an order's 'cod amount'", () => {
    const headers = ["Paid", "COD Amount"];
    const mapping = guessPayoutLineMapping(headers);
    expect(mapping.paid).toBe("Paid");
    // "COD Amount" has no PayoutLine synonym (codCharge means the fee, not the order's COD value), so it's left unmapped.
    expect(mapping.codCharge).toBeUndefined();
  });
});
