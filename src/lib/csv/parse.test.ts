import { describe, expect, it } from "vitest";
import { cleanHeader, parseCsv } from "./parse";

describe("cleanHeader", () => {
  it("trims surrounding whitespace", () => {
    expect(cleanHeader("  Order Id  ")).toBe("Order Id");
  });

  it("strips wrapping quotes", () => {
    expect(cleanHeader('"COD Amount"')).toBe("COD Amount");
  });

  it("collapses internal whitespace runs", () => {
    expect(cleanHeader("Order   Id")).toBe("Order Id");
  });
});

describe("parseCsv", () => {
  it("parses a simple comma-separated file into header-keyed rows", () => {
    const csv = "Order Id,COD Amount,Phone\nVST-1,1250,01712345678\nVST-2,900,01812345678\n";
    const result = parseCsv(csv);

    expect(result.cleanHeaders).toEqual(["Order Id", "COD Amount", "Phone"]);
    expect(result.rows).toEqual([
      { "Order Id": "VST-1", "COD Amount": "1250", Phone: "01712345678" },
      { "Order Id": "VST-2", "COD Amount": "900", Phone: "01812345678" },
    ]);
    expect(result.errors).toHaveLength(0);
  });

  it("auto-detects semicolon-delimited files", () => {
    const csv = "Order Id;COD Amount\nVST-1;1250\n";
    const result = parseCsv(csv);
    expect(result.cleanHeaders).toEqual(["Order Id", "COD Amount"]);
    expect(result.rows).toEqual([{ "Order Id": "VST-1", "COD Amount": "1250" }]);
  });

  it("auto-detects tab-delimited files (common in courier exports)", () => {
    const csv = "Order Id\tCOD Amount\nVST-1\t1250\n";
    const result = parseCsv(csv);
    expect(result.cleanHeaders).toEqual(["Order Id", "COD Amount"]);
    expect(result.rows).toEqual([{ "Order Id": "VST-1", "COD Amount": "1250" }]);
  });

  it("strips a UTF-8 BOM from the first header", () => {
    const csv = "﻿Order Id,COD Amount\nVST-1,1250\n";
    const result = parseCsv(csv);
    expect(result.cleanHeaders[0]).toBe("Order Id");
  });

  it("cleans quoted and whitespace-padded headers", () => {
    const csv = '" Order Id ", COD  Amount \nVST-1,1250\n';
    const result = parseCsv(csv);
    expect(result.cleanHeaders).toEqual(["Order Id", "COD Amount"]);
  });

  it("trims whitespace from data cells", () => {
    const csv = "Order Id,COD Amount\n VST-1 , 1250 \n";
    const result = parseCsv(csv);
    expect(result.rows[0]).toEqual({ "Order Id": "VST-1", "COD Amount": "1250" });
  });

  it("skips blank lines", () => {
    const csv = "Order Id,COD Amount\nVST-1,1250\n\nVST-2,900\n";
    const result = parseCsv(csv);
    expect(result.rows).toHaveLength(2);
  });

  it("reports a row with the wrong number of columns and skips it", () => {
    const csv = "Order Id,COD Amount,Phone\nVST-1,1250\nVST-2,900,01812345678\n";
    const result = parseCsv(csv);
    expect(result.rows).toEqual([{ "Order Id": "VST-2", "COD Amount": "900", Phone: "01812345678" }]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].row).toBe(2);
  });

  it("returns an error for an empty file", () => {
    const result = parseCsv("");
    expect(result.rows).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
  });

  it("returns an empty result for a header-only file", () => {
    const result = parseCsv("Order Id,COD Amount\n");
    expect(result.cleanHeaders).toEqual(["Order Id", "COD Amount"]);
    expect(result.rows).toHaveLength(0);
    expect(result.errors).toHaveLength(0);
  });

  it("preserves Bangla text in headers and cells untouched", () => {
    const csv = "ইনভয়েস,COD Amount\nVST-1,১২৫০\n";
    const result = parseCsv(csv);
    expect(result.cleanHeaders).toEqual(["ইনভয়েস", "COD Amount"]);
    expect(result.rows[0]["ইনভয়েস"]).toBe("VST-1");
    expect(result.rows[0]["COD Amount"]).toBe("১২৫০");
  });
});
