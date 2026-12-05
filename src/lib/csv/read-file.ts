import { parseCsv } from "./parse";
import type { ParsedCsv } from "./types";

/**
 * Runs `parseCsv` on a worker thread via the bundled `csv.worker.ts`, so a large file's parsing
 * doesn't block the main thread. Rejects if the worker errors, so the caller can fall back to
 * parsing directly.
 */
function parseCsvInWorker(text: string): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./csv.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<ParsedCsv>) => {
      resolve(event.data);
      worker.terminate();
    };
    worker.onerror = (event) => {
      reject(event.error instanceof Error ? event.error : new Error(event.message || "CSV worker failed"));
      worker.terminate();
    };
    worker.postMessage({ text });
  });
}

/**
 * Reads a browser `File` (from a file input or a drag-and-drop event) as text and parses it as
 * CSV. Kept separate from `parseCsv` so the parsing logic itself never touches the File API and
 * stays testable with plain strings.
 *
 * Parsing a large courier export (20,000+ rows) can take long enough to visibly freeze the page,
 * so when Web Workers are available this hands the parsing off to one instead of running it on
 * the main thread. Falls back to parsing directly — same result, just on the main thread — when
 * Workers aren't available (older browsers) or the worker itself fails to start or run.
 */
export async function readCsvFile(file: File): Promise<ParsedCsv> {
  const text = await file.text();
  if (typeof Worker === "undefined") {
    return parseCsv(text);
  }
  try {
    return await parseCsvInWorker(text);
  } catch {
    return parseCsv(text);
  }
}
