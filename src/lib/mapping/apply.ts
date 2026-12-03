import type { ColumnMapping } from "./types";

/** A problem with a column mapping itself (not with a row's data). */
export interface MappingProblem {
  field: string;
  message: string;
}

/**
 * Applies a column mapping to one CSV row (as produced by `parseCsv`,
 * header-keyed), producing a record keyed by target field instead. A field
 * with no mapped header, or whose mapped header is missing from the row,
 * comes back `undefined`. Values are copied as-is — parsing them into
 * numbers, dates or phone numbers is the row-validation step's job.
 */
export function applyMapping<Field extends string>(
  mapping: ColumnMapping<Field>,
  row: Record<string, string>,
): Partial<Record<Field, string>> {
  const result: Partial<Record<Field, string>> = {};
  for (const field of Object.keys(mapping) as Field[]) {
    const header = mapping[field];
    if (header === undefined) continue;
    const value = row[header];
    if (value !== undefined) result[field] = value;
  }
  return result;
}

/** Applies a column mapping to every row. */
export function applyMappingToRows<Field extends string>(
  mapping: ColumnMapping<Field>,
  rows: Record<string, string>[],
): Partial<Record<Field, string>>[] {
  return rows.map((row) => applyMapping(mapping, row));
}

/** Target fields, from the given candidate list, that this mapping has not assigned a header to. */
export function unmappedFields<Field extends string>(
  mapping: ColumnMapping<Field>,
  fields: readonly Field[],
): Field[] {
  return fields.filter((field) => mapping[field] === undefined);
}

/**
 * Checks a mapping for structural problems: a required field with no column
 * assigned, or a field mapped to a header that does not exist in this file's
 * columns. Does not look at row data.
 */
export function validateMapping<Field extends string>(
  mapping: ColumnMapping<Field>,
  availableHeaders: readonly string[],
  required: readonly Field[],
): MappingProblem[] {
  const problems: MappingProblem[] = [];

  for (const field of unmappedFields(mapping, required)) {
    problems.push({ field, message: `"${field}" is required but has no column mapped to it` });
  }

  for (const field of Object.keys(mapping) as Field[]) {
    const header = mapping[field];
    if (header !== undefined && !availableHeaders.includes(header)) {
      problems.push({
        field,
        message: `"${field}" is mapped to "${header}", which is not a column in this file`,
      });
    }
  }

  return problems;
}
