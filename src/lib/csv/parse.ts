import Papa from "papaparse";
import type { CsvParseError, ParsedCsv } from "./types";

/**
 * Strip a UTF-8 BOM (common in files exported from Excel) and normalise
 * line endings so Windows-exported CSVs parse the same as anything else.
 */
function cleanSource(text: string): string {
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  return withoutBom.replace(/\r\n?/g, "\n");
}

/**
 * Clean up a single header cell: trim surrounding whitespace, collapse
 * internal whitespace runs to a single space, and strip wrapping quotes
 * some exports leave in (`"Order Id"` → `Order Id`).
 */
export function cleanHeader(raw: string): string {
  const unquoted = raw.trim().replace(/^"(.*)"$/, "$1");
  return unquoted.trim().replace(/\s+/g, " ");
}

/**
 * Parse CSV text (an orders export or a courier payout report) into
 * header-keyed rows. Auto-detects the delimiter (comma, semicolon or tab —
 * common in Bangladeshi courier exports) and cleans up messy headers
 * (BOM, stray whitespace, quoted header cells). Does not yet map headers
 * to Order/PayoutLine fields — see the column-mapping step.
 */
export function parseCsv(text: string): ParsedCsv {
  const source = cleanSource(text);

  if (source.trim().length === 0) {
    return { headers: [], cleanHeaders: [], rows: [], errors: [{ row: 1, message: "File is empty" }] };
  }

  const result = Papa.parse<string[]>(source, {
    header: false,
    skipEmptyLines: true,
    delimitersToGuess: [",", ";", "\t", "|"],
  });

  const table = result.data;
  const errors: CsvParseError[] = result.errors.map((e) => ({
    row: (e.row ?? 0) + 1,
    message: e.message,
  }));

  if (table.length === 0) {
    return { headers: [], cleanHeaders: [], rows: [], errors };
  }

  const headers = table[0];
  const cleanHeaders = headers.map(cleanHeader);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < table.length; i++) {
    const cells = table[i];
    if (cells.length !== headers.length) {
      errors.push({
        row: i + 1,
        message: `Expected ${headers.length} columns, got ${cells.length}`,
      });
      continue;
    }
    const row: Record<string, string> = {};
    cleanHeaders.forEach((header, col) => {
      row[header] = (cells[col] ?? "").trim();
    });
    rows.push(row);
  }

  return { headers, cleanHeaders, rows, errors };
}
