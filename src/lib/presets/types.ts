import type { PayoutLineField } from "../mapping/types";

/**
 * A known courier's payout-report column layout, used to recognise "this looks like a Steadfast
 * export" (or another courier's) and pre-fill the mapping with more confidence than the generic
 * field-name guesser in `src/lib/mapping/guess.ts` can.
 *
 * Every preset starts `verified: false` — see `ROADMAP.md`'s "courier presets are marked
 * unverified until checked against a real export" rule. A preset's `fieldHeaders` is our best
 * guess at the header text a real export uses, built from whatever public information exists
 * about that courier (API docs, common courier-report conventions) rather than an actual file.
 * Flip `verified` to `true` only once the shop owner has checked a real export against it.
 */
export interface CourierPreset {
  /** Stable id, used as a React key and in tests — never shown to the user. */
  id: string;
  /** The courier's name as a shop owner would recognise it, e.g. "Steadfast". */
  courierName: string;
  /** See the module doc above — true only once checked against a real export. */
  verified: boolean;
  /**
   * The exact header text this courier's payout report is expected to use for each `PayoutLine`
   * field it supplies. Matched the same forgiving way `guessMapping` matches a synonym —
   * case/punctuation-insensitive — but as an exact match only, never a substring: a preset is
   * meant to be a *more* confident match than the generic guesser, not a looser one.
   */
  fieldHeaders: Partial<Record<PayoutLineField, string>>;
}
