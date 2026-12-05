import type { ColumnMapping } from "./types";
import { cleanHeader } from "../csv";

/**
 * The slice of the `Storage` interface (what `window.localStorage` implements) this module
 * needs — kept narrow and injectable so remembering a mapping can be unit-tested with a plain
 * in-memory fake instead of a real browser `Storage` object.
 */
export interface MappingStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Which CSV this mapping is for — each gets its own namespace of remembered mappings. */
export type MappingKind = "orders" | "payouts";

/**
 * A stable identifier for a set of CSV headers: cleaned, lower-cased and sorted, so the same
 * courier's export is recognised as "the same file shape" even if a later export reorders its
 * columns, while two different header sets (a different courier, or the shop's own order list)
 * never collide. Not meant to be read by a person — just a lookup key.
 */
export function headerSignature(headers: readonly string[]): string {
  return headers
    .map((h) => cleanHeader(h).toLowerCase())
    .filter((h) => h !== "")
    .sort()
    .join("|");
}

function storageKey(kind: MappingKind, headers: readonly string[]): string {
  return `hisab:mapping:${kind}:${headerSignature(headers)}`;
}

/**
 * Looks up a column mapping remembered for this exact set of headers (see `headerSignature`).
 * Returns `undefined` when nothing is stored, the stored value isn't valid JSON, or every header
 * it names has since disappeared from the file — a sign the stored mapping is for a different
 * file shape and should be guessed fresh instead of trusted blindly.
 */
export function loadRememberedMapping<Field extends string>(
  store: MappingStore,
  kind: MappingKind,
  headers: readonly string[],
): ColumnMapping<Field> | undefined {
  let raw: string | null;
  try {
    raw = store.getItem(storageKey(kind, headers));
  } catch {
    return undefined;
  }
  if (!raw) return undefined;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return undefined;

  const headerSet = new Set(headers);
  const mapping: ColumnMapping<Field> = {};
  let sawAnyField = false;
  for (const [field, header] of Object.entries(parsed)) {
    if (typeof header !== "string") continue;
    sawAnyField = true;
    // A header the stored mapping names but that no longer exists in the file is dropped rather
    // than kept dangling — the mapping form only ever offers headers that are actually present.
    if (headerSet.has(header)) mapping[field as Field] = header;
  }
  return sawAnyField ? mapping : undefined;
}

/** Remembers a column mapping against this exact set of headers, for `loadRememberedMapping` to find later. */
export function rememberMapping<Field extends string>(
  store: MappingStore,
  kind: MappingKind,
  headers: readonly string[],
  mapping: ColumnMapping<Field>,
): void {
  try {
    store.setItem(storageKey(kind, headers), JSON.stringify(mapping));
  } catch {
    // Storage full, disabled, or unavailable (private browsing in some browsers) — remembering
    // the mapping is a convenience, not something worth failing the upload over.
  }
}
