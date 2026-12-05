import { describe, expect, it } from "vitest";
import { readCsvFile } from "./read-file";

describe("readCsvFile", () => {
  it("reads a File's text and parses it as CSV", async () => {
    const file = new File(["Order Id,COD Amount\nVST-1,1000\n"], "orders.csv", { type: "text/csv" });
    const parsed = await readCsvFile(file);
    expect(parsed.cleanHeaders).toEqual(["Order Id", "COD Amount"]);
    expect(parsed.rows).toEqual([{ "Order Id": "VST-1", "COD Amount": "1000" }]);
    expect(parsed.errors).toEqual([]);
  });

  it("surfaces a parse error from a malformed file", async () => {
    const file = new File(["A,B\n1,2,3\n"], "bad.csv");
    const parsed = await readCsvFile(file);
    expect(parsed.errors).toHaveLength(1);
  });

  it("reports an empty file instead of throwing", async () => {
    const file = new File([""], "empty.csv");
    const parsed = await readCsvFile(file);
    expect(parsed.errors).toEqual([{ row: 1, message: "File is empty" }]);
  });
});
