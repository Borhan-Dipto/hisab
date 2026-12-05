import { parseCsv } from "./parse";
import type { ParsedCsv } from "./types";

/**
 * Reads a browser `File` (from a file input or a drag-and-drop event) as text and parses it as
 * CSV. Kept separate from `parseCsv` so the parsing logic itself never touches the File API and
 * stays testable with plain strings.
 */
export async function readCsvFile(file: File): Promise<ParsedCsv> {
  const text = await file.text();
  return parseCsv(text);
}
