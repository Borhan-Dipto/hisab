import { describe, expect, it } from "vitest";
import { applyMapping, applyMappingToRows, unmappedFields, validateMapping } from "./apply";
import type { OrderField } from "./types";
import { REQUIRED_ORDER_FIELDS } from "./types";

describe("applyMapping", () => {
  it("maps a row from CSV headers to target fields", () => {
    const mapping = { orderId: "Invoice", codAmount: "COD Amount" };
    const row = { Invoice: "VST-1", "COD Amount": "1250", Extra: "ignored" };
    expect(applyMapping(mapping, row)).toEqual({ orderId: "VST-1", codAmount: "1250" });
  });

  it("leaves a field out when it has no mapped header", () => {
    const mapping: Partial<Record<OrderField, string>> = { orderId: "Invoice", phone: undefined };
    const row = { Invoice: "VST-1" };
    expect(applyMapping(mapping, row)).toEqual({ orderId: "VST-1" });
  });

  it("leaves a field out when its mapped header is missing from the row", () => {
    const mapping = { orderId: "Invoice", phone: "Phone" };
    const row = { Invoice: "VST-1" };
    expect(applyMapping(mapping, row)).toEqual({ orderId: "VST-1" });
  });

  it("supports Bangla headers", () => {
    const mapping = { orderId: "ইনভয়েস" };
    const row = { ইনভয়েস: "VST-1" };
    expect(applyMapping(mapping, row)).toEqual({ orderId: "VST-1" });
  });

  it("passes values through unparsed", () => {
    const mapping = { codAmount: "COD Amount" };
    const row = { "COD Amount": "৳1,250" };
    expect(applyMapping(mapping, row).codAmount).toBe("৳1,250");
  });
});

describe("applyMappingToRows", () => {
  it("maps every row", () => {
    const mapping = { orderId: "Invoice" };
    const rows = [{ Invoice: "VST-1" }, { Invoice: "VST-2" }];
    expect(applyMappingToRows(mapping, rows)).toEqual([{ orderId: "VST-1" }, { orderId: "VST-2" }]);
  });

  it("returns an empty array for no rows", () => {
    expect(applyMappingToRows({ orderId: "Invoice" }, [])).toEqual([]);
  });
});

describe("unmappedFields", () => {
  it("lists fields with no assigned header", () => {
    const mapping = { orderId: "Invoice" };
    expect(unmappedFields(mapping, ["orderId", "codAmount", "phone"])).toEqual(["codAmount", "phone"]);
  });

  it("returns an empty array when every field is mapped", () => {
    const mapping = { orderId: "Invoice", codAmount: "COD Amount" };
    expect(unmappedFields(mapping, ["orderId", "codAmount"])).toEqual([]);
  });
});

describe("validateMapping", () => {
  it("reports no problems for a complete, valid mapping", () => {
    const mapping = { orderId: "Invoice", codAmount: "COD Amount" };
    const problems = validateMapping(mapping, ["Invoice", "COD Amount", "Phone"], REQUIRED_ORDER_FIELDS);
    expect(problems).toEqual([]);
  });

  it("reports a missing required field", () => {
    const mapping = { orderId: "Invoice" };
    const problems = validateMapping(mapping, ["Invoice"], REQUIRED_ORDER_FIELDS);
    expect(problems).toEqual([
      { field: "codAmount", message: '"codAmount" is required but has no column mapped to it' },
    ]);
  });

  it("reports a field mapped to a column that does not exist in the file", () => {
    const mapping = { orderId: "Invoice", codAmount: "Amount Collected" };
    const problems = validateMapping(mapping, ["Invoice", "COD Amount"], REQUIRED_ORDER_FIELDS);
    expect(problems).toEqual([
      {
        field: "codAmount",
        message: '"codAmount" is mapped to "Amount Collected", which is not a column in this file',
      },
    ]);
  });

  it("reports both a missing required field and an invalid header in one pass", () => {
    const mapping = { orderId: "Does Not Exist" };
    const problems = validateMapping(mapping, ["Invoice"], REQUIRED_ORDER_FIELDS);
    expect(problems).toContainEqual({
      field: "codAmount",
      message: '"codAmount" is required but has no column mapped to it',
    });
    expect(problems).toContainEqual({
      field: "orderId",
      message: '"orderId" is mapped to "Does Not Exist", which is not a column in this file',
    });
  });
});
