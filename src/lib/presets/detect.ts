import type { PayoutLineColumnMapping, PayoutLineField } from "../mapping/types";
import { normalizeForMatch } from "../mapping/guess";
import type { CourierPreset } from "./types";
import { COURIER_PRESETS } from "./steadfast";

/**
 * Payout fields a preset must supply to ever be considered a match — the same fields the
 * reconciliation engine itself requires (`REQUIRED_PAYOUT_LINE_FIELDS`), so a "detected" preset
 * is never missing something the file couldn't be reconciled without anyway.
 */
const PRESET_MUST_MATCH: readonly PayoutLineField[] = ["status", "collected", "paid"];

/**
 * Of a preset's total defined fields, at least this many must actually be found in the file —
 * not just the required three — before it's treated as a real match rather than a coincidence.
 * A genuine export from that courier is expected to look like most of the preset, not just the
 * bare minimum a handful of generic column names could satisfy by chance.
 */
const MIN_MATCHED_FIELDS = 5;

/**
 * Checks one preset against a payout CSV's actual headers. Matching is exact (after the same
 * case/punctuation-insensitive normalisation `guessMapping` uses for a synonym), never a
 * substring — see `CourierPreset`'s doc for why. Returns the mapping this preset would produce,
 * or `undefined` if the file doesn't look enough like this courier's report.
 */
export function matchPreset(preset: CourierPreset, headers: readonly string[]): PayoutLineColumnMapping | undefined {
  const normalizedHeaders = headers.map((h) => ({ original: h, normalized: normalizeForMatch(h) }));
  const mapping: PayoutLineColumnMapping = {};

  for (const [field, expectedHeader] of Object.entries(preset.fieldHeaders)) {
    if (typeof expectedHeader !== "string") continue;
    const normalizedExpected = normalizeForMatch(expectedHeader);
    const hit = normalizedHeaders.find((h) => h.normalized === normalizedExpected);
    if (hit) mapping[field as PayoutLineField] = hit.original;
  }

  const hasAllRequired = PRESET_MUST_MATCH.every((field) => mapping[field] !== undefined);
  if (!hasAllRequired || Object.keys(mapping).length < MIN_MATCHED_FIELDS) return undefined;

  return mapping;
}

/**
 * Checks a payout CSV's headers against every known courier preset (`COURIER_PRESETS`, tried in
 * order) and returns the first one that looks like a match, with the mapping it produces — or
 * `undefined` if no preset recognises this file's columns, in which case the caller should fall
 * back to `guessPayoutLineMapping`.
 */
export function detectPreset(
  headers: readonly string[],
): { preset: CourierPreset; mapping: PayoutLineColumnMapping } | undefined {
  for (const preset of COURIER_PRESETS) {
    const mapping = matchPreset(preset, headers);
    if (mapping) return { preset, mapping };
  }
  return undefined;
}
