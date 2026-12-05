import { afterEach, describe, expect, it, vi } from "vitest";
import { parseCsv } from "./parse";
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

  it("parses a large file (20,000+ rows) correctly", async () => {
    const lines = ["Order Id,COD Amount"];
    for (let i = 0; i < 20_000; i++) lines.push(`VST-${i},${i}`);
    const file = new File([lines.join("\n") + "\n"], "big.csv");
    const parsed = await readCsvFile(file);
    expect(parsed.errors).toEqual([]);
    expect(parsed.rows).toHaveLength(20_000);
    expect(parsed.rows[0]).toEqual({ "Order Id": "VST-0", "COD Amount": "0" });
    expect(parsed.rows[19_999]).toEqual({ "Order Id": "VST-19999", "COD Amount": "19999" });
  });
});

describe("readCsvFile with a Worker available", () => {
  const text = "Order Id,COD Amount\nVST-1,1000\n";
  const expected = parseCsv(text);

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the worker's result when it responds successfully", async () => {
    class SucceedingWorker {
      onmessage: ((event: MessageEvent<unknown>) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      postMessage(data: { text: string }) {
        queueMicrotask(() => this.onmessage?.({ data: parseCsv(data.text) } as MessageEvent));
      }
      terminate() {}
    }
    vi.stubGlobal("Worker", SucceedingWorker);

    const file = new File([text], "orders.csv");
    const parsed = await readCsvFile(file);
    expect(parsed).toEqual(expected);
  });

  it("falls back to parsing directly when the worker errors", async () => {
    class FailingWorker {
      onmessage: ((event: MessageEvent<unknown>) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      postMessage() {
        queueMicrotask(() => this.onerror?.({ message: "boom" } as ErrorEvent));
      }
      terminate() {}
    }
    vi.stubGlobal("Worker", FailingWorker);

    const file = new File([text], "orders.csv");
    const parsed = await readCsvFile(file);
    expect(parsed).toEqual(expected);
  });
});
