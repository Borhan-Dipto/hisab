import { parseCsv } from "./parse";

/**
 * Web Worker entry point for the CSV parser. A large courier payout export or order list
 * (20,000+ rows) can take long enough for Papa Parse + our header/row cleanup to visibly freeze
 * the page if it runs on the main thread — this runs that same work on a worker thread instead.
 *
 * Bundled as its own chunk via `new Worker(new URL("./csv.worker.ts", import.meta.url))` in
 * `read-file.ts`, which also holds the feature-detected fallback for environments without
 * Workers (older browsers, tests, SSR).
 */
self.onmessage = (event: MessageEvent<{ text: string }>) => {
  const parsed = parseCsv(event.data.text);
  self.postMessage(parsed);
};
