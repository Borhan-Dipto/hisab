/** A CSV file parsed into header-keyed rows, with its headers cleaned up. */
export interface ParsedCsv {
  /** Original header strings, in column order. */
  headers: string[];
  /** Headers after whitespace/BOM cleanup, same order as `headers`. */
  cleanHeaders: string[];
  /** One object per data row, keyed by `cleanHeaders`. */
  rows: Record<string, string>[];
  /** Row-level problems found while parsing (e.g. a row with the wrong column count). */
  errors: CsvParseError[];
}

export interface CsvParseError {
  /** 1-based row number in the original file (header row is row 1). */
  row: number;
  message: string;
}
