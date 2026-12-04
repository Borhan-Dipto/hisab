import { describe, expect, it } from "vitest";
import { normalizeStatus } from "./status";

describe("normalizeStatus", () => {
  it("recognises common English delivery-status words", () => {
    expect(normalizeStatus("Delivered")).toBe("delivered");
    expect(normalizeStatus("Completed")).toBe("delivered");
    expect(normalizeStatus("Partial Delivery")).toBe("partial");
    expect(normalizeStatus("RTS")).toBe("returned");
    expect(normalizeStatus("Cancelled")).toBe("cancelled");
    expect(normalizeStatus("Canceled")).toBe("cancelled");
    expect(normalizeStatus("Pending")).toBe("pending");
    expect(normalizeStatus("In Transit")).toBe("pending");
  });

  it("recognises Bangla delivery-status words", () => {
    expect(normalizeStatus("ডেলিভারড")).toBe("delivered");
    expect(normalizeStatus("আংশিক")).toBe("partial");
    expect(normalizeStatus("ফেরত")).toBe("returned");
    expect(normalizeStatus("বাতিল")).toBe("cancelled");
    expect(normalizeStatus("অপেক্ষমাণ")).toBe("pending");
  });

  it("is case-insensitive and trims whitespace", () => {
    expect(normalizeStatus("  DELIVERED  ")).toBe("delivered");
    expect(normalizeStatus("Return To Shipper")).toBe("returned");
  });

  it("returns undefined for unrecognised text", () => {
    expect(normalizeStatus("Out for delivery")).toBeUndefined();
    expect(normalizeStatus("Lost")).toBeUndefined();
  });

  it("returns undefined for empty or missing values", () => {
    expect(normalizeStatus("")).toBeUndefined();
    expect(normalizeStatus("   ")).toBeUndefined();
    expect(normalizeStatus(undefined)).toBeUndefined();
    expect(normalizeStatus(null)).toBeUndefined();
  });
});
