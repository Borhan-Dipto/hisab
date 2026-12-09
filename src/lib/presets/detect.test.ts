import { describe, expect, it } from "vitest";
import { detectPreset, matchPreset } from "./detect";
import { COURIER_PRESETS } from "./registry";
import { STEADFAST_PRESET } from "./steadfast";
import { PATHAO_PRESET } from "./pathao";
import { REDX_PRESET } from "./redx";
import { PAPERFLY_PRESET } from "./paperfly";

describe("every courier preset", () => {
  it("starts unverified", () => {
    for (const preset of COURIER_PRESETS) {
      expect(preset.verified).toBe(false);
    }
  });
});

describe("matchPreset", () => {
  it("matches a payout CSV using the Steadfast preset's exact header text", () => {
    const headers = [
      "Invoice",
      "Consignment ID",
      "Recipient Phone",
      "Status",
      "COD Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    expect(matchPreset(STEADFAST_PRESET, headers)).toEqual({
      orderId: "Invoice",
      consignmentId: "Consignment ID",
      phone: "Recipient Phone",
      status: "Status",
      collected: "COD Amount",
      deliveryCharge: "Delivery Charge",
      codCharge: "COD Charge",
      paid: "Payable",
    });
  });

  it("is case- and punctuation-insensitive, like the generic guesser", () => {
    const headers = ["invoice", "consignment_id", "recipient-phone", "STATUS", "cod amount", "payable"];
    expect(matchPreset(STEADFAST_PRESET, headers)).toEqual({
      orderId: "invoice",
      consignmentId: "consignment_id",
      phone: "recipient-phone",
      status: "STATUS",
      collected: "cod amount",
      paid: "payable",
    });
  });

  it("still matches when extra, unrelated columns are present", () => {
    const headers = [
      "Invoice",
      "Consignment ID",
      "Recipient Phone",
      "Recipient Name",
      "Recipient Address",
      "Status",
      "COD Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
      "Note",
    ];
    const mapping = matchPreset(STEADFAST_PRESET, headers);
    expect(mapping?.orderId).toBe("Invoice");
    expect(mapping?.paid).toBe("Payable");
  });

  it("refuses to match when only the three required fields are present", () => {
    // Too thin a resemblance to call this "a Steadfast export" rather than a coincidence —
    // below MIN_MATCHED_FIELDS even though every required field technically matches.
    const headers = ["Status", "COD Amount", "Payable"];
    expect(matchPreset(STEADFAST_PRESET, headers)).toBeUndefined();
  });

  it("refuses to match when a required field is missing", () => {
    const headers = ["Invoice", "Consignment ID", "Recipient Phone", "Delivery Charge", "COD Charge"];
    expect(matchPreset(STEADFAST_PRESET, headers)).toBeUndefined();
  });

  it("never matches by substring", () => {
    // "Status" should not accidentally satisfy a field expecting "Order Status History" and
    // vice versa — a preset is supposed to be exact, unlike the generic guesser's fallback pass.
    const headers = ["Order Status History", "COD Amount Collected Total", "Net Payable Amount"];
    expect(matchPreset(STEADFAST_PRESET, headers)).toBeUndefined();
  });
});

describe("detectPreset", () => {
  it("returns the matching preset and its mapping for a Steadfast-shaped file", () => {
    const headers = [
      "Invoice",
      "Consignment ID",
      "Recipient Phone",
      "Status",
      "COD Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    const result = detectPreset(headers);
    expect(result?.preset.id).toBe("steadfast");
    expect(result?.mapping.status).toBe("Status");
  });

  it("returns the matching preset and its mapping for a Pathao-shaped file", () => {
    const headers = [
      "Merchant Order ID",
      "Consignment ID",
      "Recipient Phone",
      "Order Status",
      "Amount Collected",
      "Delivery Fee",
      "COD Charge",
      "Payable",
    ];
    const result = detectPreset(headers);
    expect(result?.preset.id).toBe("pathao");
    expect(result?.mapping.orderId).toBe("Merchant Order ID");
  });

  it("returns the matching preset and its mapping for a RedX-shaped file", () => {
    const headers = [
      "Merchant Invoice ID",
      "Tracking ID",
      "Customer Phone",
      "Status",
      "Cash Collection Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    const result = detectPreset(headers);
    expect(result?.preset.id).toBe("redx");
    expect(result?.mapping.consignmentId).toBe("Tracking ID");
  });

  it("returns the matching preset and its mapping for a Paperfly-shaped file", () => {
    const headers = [
      "Merchant Order Reference",
      "Tracking Number",
      "Customer Phone",
      "Status",
      "Cash Collected",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    const result = detectPreset(headers);
    expect(result?.preset.id).toBe("paperfly");
    expect(result?.mapping.consignmentId).toBe("Tracking Number");
  });

  it("returns undefined for a shop's own order-list headers", () => {
    const headers = ["Order ID", "COD Amount", "Phone", "Customer Name", "Consignment ID", "Date"];
    expect(detectPreset(headers)).toBeUndefined();
  });

  it("returns undefined for an unrelated courier-shaped payout file", () => {
    const headers = [
      "Merchant Order ID",
      "Tracking Number",
      "Parcel Status",
      "Amount Collected",
      "Shipping Fee",
      "Net Paid",
    ];
    expect(detectPreset(headers)).toBeUndefined();
  });

  it("tries presets in order and does not let Pathao's header overlap with Steadfast's shadow it", () => {
    // Steadfast is listed first in COURIER_PRESETS; a genuinely Steadfast-shaped file should
    // still resolve to "steadfast" even though both presets share some header text in common
    // (e.g. "Consignment ID", "Recipient Phone", "COD Charge", "Payable").
    const steadfastHeaders = [
      "Invoice",
      "Consignment ID",
      "Recipient Phone",
      "Status",
      "COD Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    expect(detectPreset(steadfastHeaders)?.preset.id).toBe("steadfast");
  });

  it("tries presets in order and does not let RedX's header overlap with Steadfast or Pathao shadow it", () => {
    // RedX is listed last in COURIER_PRESETS; a genuinely RedX-shaped file should still resolve
    // to "redx" even though it shares some header text with the other two (e.g. "Status",
    // "Delivery Charge", "COD Charge", "Payable").
    const redxHeaders = [
      "Merchant Invoice ID",
      "Tracking ID",
      "Customer Phone",
      "Status",
      "Cash Collection Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    expect(detectPreset(redxHeaders)?.preset.id).toBe("redx");
  });

  it("tries presets in order and does not let Paperfly's header overlap with the other three shadow it", () => {
    // Paperfly is listed last in COURIER_PRESETS; a genuinely Paperfly-shaped file should still
    // resolve to "paperfly" even though it shares header text with RedX ("Customer Phone") and
    // with all three others ("Status", "Delivery Charge", "COD Charge", "Payable").
    const paperflyHeaders = [
      "Merchant Order Reference",
      "Tracking Number",
      "Customer Phone",
      "Status",
      "Cash Collected",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    expect(detectPreset(paperflyHeaders)?.preset.id).toBe("paperfly");
  });
});

describe("PATHAO_PRESET", () => {
  it("matches its own exact header text", () => {
    const headers = [
      "Merchant Order ID",
      "Consignment ID",
      "Recipient Phone",
      "Order Status",
      "Amount Collected",
      "Delivery Fee",
      "COD Charge",
      "Payable",
    ];
    expect(matchPreset(PATHAO_PRESET, headers)).toEqual({
      orderId: "Merchant Order ID",
      consignmentId: "Consignment ID",
      phone: "Recipient Phone",
      status: "Order Status",
      collected: "Amount Collected",
      deliveryCharge: "Delivery Fee",
      codCharge: "COD Charge",
      paid: "Payable",
    });
  });

  it("is case- and punctuation-insensitive, like the generic guesser", () => {
    const headers = ["merchant_order_id", "consignment_id", "order-status", "AMOUNT COLLECTED", "payable"];
    expect(matchPreset(PATHAO_PRESET, headers)).toEqual({
      orderId: "merchant_order_id",
      consignmentId: "consignment_id",
      status: "order-status",
      collected: "AMOUNT COLLECTED",
      paid: "payable",
    });
  });

  it("refuses to match a Steadfast-worded file even though several fields overlap", () => {
    // "Status", "COD Amount" and "Delivery Charge" aren't Pathao's header text ("Order Status",
    // "Amount Collected", "Delivery Fee"), so this should fall short of Pathao's required fields.
    const headers = ["Invoice", "Consignment ID", "Recipient Phone", "Status", "COD Amount", "Delivery Charge"];
    expect(matchPreset(PATHAO_PRESET, headers)).toBeUndefined();
  });

  it("never matches by substring", () => {
    const headers = ["Order Status History", "Amount Collected Total", "Net Payable Amount"];
    expect(matchPreset(PATHAO_PRESET, headers)).toBeUndefined();
  });
});

describe("REDX_PRESET", () => {
  it("matches its own exact header text", () => {
    const headers = [
      "Merchant Invoice ID",
      "Tracking ID",
      "Customer Phone",
      "Status",
      "Cash Collection Amount",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    expect(matchPreset(REDX_PRESET, headers)).toEqual({
      orderId: "Merchant Invoice ID",
      consignmentId: "Tracking ID",
      phone: "Customer Phone",
      status: "Status",
      collected: "Cash Collection Amount",
      deliveryCharge: "Delivery Charge",
      codCharge: "COD Charge",
      paid: "Payable",
    });
  });

  it("is case- and punctuation-insensitive, like the generic guesser", () => {
    const headers = ["merchant_invoice_id", "tracking-id", "STATUS", "cash collection amount", "payable"];
    expect(matchPreset(REDX_PRESET, headers)).toEqual({
      orderId: "merchant_invoice_id",
      consignmentId: "tracking-id",
      status: "STATUS",
      collected: "cash collection amount",
      paid: "payable",
    });
  });

  it("refuses to match a Steadfast-worded file even though several fields overlap", () => {
    // "Invoice", "Consignment ID" and "Recipient Phone" aren't RedX's header text ("Merchant
    // Invoice ID", "Tracking ID", "Customer Phone"), so this should fall short of RedX's
    // required fields.
    const headers = ["Invoice", "Consignment ID", "Recipient Phone", "Status", "COD Amount", "Delivery Charge"];
    expect(matchPreset(REDX_PRESET, headers)).toBeUndefined();
  });

  it("refuses to match when only the three required fields are present", () => {
    const headers = ["Status", "Cash Collection Amount", "Payable"];
    expect(matchPreset(REDX_PRESET, headers)).toBeUndefined();
  });

  it("never matches by substring", () => {
    const headers = ["Order Status History", "Cash Collection Amount Total", "Net Payable Amount"];
    expect(matchPreset(REDX_PRESET, headers)).toBeUndefined();
  });
});

describe("PAPERFLY_PRESET", () => {
  it("matches its own exact header text", () => {
    const headers = [
      "Merchant Order Reference",
      "Tracking Number",
      "Customer Phone",
      "Status",
      "Cash Collected",
      "Delivery Charge",
      "COD Charge",
      "Payable",
    ];
    expect(matchPreset(PAPERFLY_PRESET, headers)).toEqual({
      orderId: "Merchant Order Reference",
      consignmentId: "Tracking Number",
      phone: "Customer Phone",
      status: "Status",
      collected: "Cash Collected",
      deliveryCharge: "Delivery Charge",
      codCharge: "COD Charge",
      paid: "Payable",
    });
  });

  it("is case- and punctuation-insensitive, like the generic guesser", () => {
    const headers = ["merchant_order_reference", "tracking-number", "STATUS", "cash collected", "payable"];
    expect(matchPreset(PAPERFLY_PRESET, headers)).toEqual({
      orderId: "merchant_order_reference",
      consignmentId: "tracking-number",
      status: "STATUS",
      collected: "cash collected",
      paid: "payable",
    });
  });

  it("refuses to match a RedX-worded file even though several fields overlap", () => {
    // "Merchant Invoice ID" and "Tracking ID" aren't Paperfly's header text ("Merchant Order
    // Reference", "Tracking Number"), so this should fall short of Paperfly's required fields.
    const headers = ["Merchant Invoice ID", "Tracking ID", "Customer Phone", "Status", "Cash Collection Amount"];
    expect(matchPreset(PAPERFLY_PRESET, headers)).toBeUndefined();
  });

  it("refuses to match when only the three required fields are present", () => {
    const headers = ["Status", "Cash Collected", "Payable"];
    expect(matchPreset(PAPERFLY_PRESET, headers)).toBeUndefined();
  });

  it("never matches by substring", () => {
    const headers = ["Order Status History", "Cash Collected Total", "Net Payable Amount"];
    expect(matchPreset(PAPERFLY_PRESET, headers)).toBeUndefined();
  });
});
