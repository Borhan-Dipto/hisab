import { ORDER_FIELDS, PAYOUT_LINE_FIELDS } from "./types";
import type { ColumnMapping, OrderColumnMapping, PayoutLineColumnMapping } from "./types";
import { ORDER_FIELD_SYNONYMS, PAYOUT_LINE_FIELD_SYNONYMS } from "./synonyms";

/**
 * Normalises a header for matching against a synonym: lowercases it (a
 * no-op on Bangla text, which has no case), turns underscores/dashes and
 * stray punctuation into spaces, and collapses whitespace. Not the same as
 * `cleanHeader` in `src/lib/csv` — that keeps a header's real casing and
 * punctuation for display, this only reshapes it enough to compare.
 *
 * Exported so `src/lib/presets` can match a courier preset's known header
 * text against a file's real headers the same forgiving way a synonym is
 * matched here — one normalisation rule for "is this basically the same
 * header text", not two that could quietly drift apart.
 */
export function normalizeForMatch(header: string): string {
  return header
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[().:/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface NormalizedHeader {
  original: string;
  normalized: string;
}

/** Synonyms shorter than this are only matched exactly, never as a substring — too easy to false-positive. */
const MIN_SUBSTRING_SYNONYM_LENGTH = 4;

/**
 * Guesses a column mapping from the CSV headers actually present, using a
 * table of known header text per target field (English and Bangla). Tries
 * an exact match for every field, in `fieldOrder`, before falling back to a
 * substring match for any field still unmapped — so an exact match for one
 * field is never bumped by a looser guess for another. Never assigns the
 * same header to two fields. A field nothing matches is left unmapped, for
 * the caller (or the person reviewing the guess) to fill in by hand.
 */
export function guessMapping<Field extends string>(
  headers: readonly string[],
  synonyms: Record<Field, readonly string[]>,
  fieldOrder: readonly Field[],
): ColumnMapping<Field> {
  const normalizedHeaders: NormalizedHeader[] = headers.map((h) => ({
    original: h,
    normalized: normalizeForMatch(h),
  }));
  const mapping: ColumnMapping<Field> = {};
  const used = new Set<string>();

  const sweep = (isMatch: (header: NormalizedHeader, synonym: string) => boolean, minSynonymLength: number) => {
    for (const field of fieldOrder) {
      if (mapping[field] !== undefined) continue;
      for (const synonym of synonyms[field]) {
        const normalizedSynonym = normalizeForMatch(synonym);
        if (normalizedSynonym.length < minSynonymLength) continue;
        const hit = normalizedHeaders.find((h) => !used.has(h.original) && isMatch(h, normalizedSynonym));
        if (hit) {
          mapping[field] = hit.original;
          used.add(hit.original);
          break;
        }
      }
    }
  };

  sweep((header, synonym) => header.normalized === synonym, 1);
  sweep((header, synonym) => header.normalized.includes(synonym), MIN_SUBSTRING_SYNONYM_LENGTH);

  return mapping;
}

/** Guesses which CSV header supplies each `Order` field, from known English/Bangla header text. */
export function guessOrderMapping(headers: readonly string[]): OrderColumnMapping {
  return guessMapping(headers, ORDER_FIELD_SYNONYMS, ORDER_FIELDS);
}

/** Guesses which CSV header supplies each `PayoutLine` field, from known English/Bangla header text. */
export function guessPayoutLineMapping(headers: readonly string[]): PayoutLineColumnMapping {
  return guessMapping(headers, PAYOUT_LINE_FIELD_SYNONYMS, PAYOUT_LINE_FIELDS);
}
