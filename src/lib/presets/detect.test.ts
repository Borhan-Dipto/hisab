import { describe, expect, it } from "vitest";
import { detectPreset, matchPreset } from "./detect";
import { COURIER_PRESETS, STEADFAST_PRESET } from "./steadfast";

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
});
