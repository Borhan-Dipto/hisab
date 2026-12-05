import type { OrderResult } from "@/lib/reconcile";

export interface PayoutPeriod {
  /** ISO date (YYYY-MM-DD) of the earliest order or payout date found. */
  from: string;
  /** ISO date (YYYY-MM-DD) of the latest order or payout date found. */
  to: string;
}

/**
 * The span of dates a reconciliation run actually covers, read off whichever order and payout
 * dates its results carry (`order.date`, `line.paidOn` — both optional, since not every courier
 * report includes them). Used to pre-fill the printable report's period label so the owner isn't
 * stuck typing a date range by hand when the data already states one. Returns `undefined` when no
 * result carries a date at all, so the report can fall back to just "generated on" instead of a
 * misleading empty or all-time range.
 *
 * ISO `YYYY-MM-DD` strings compare correctly with plain `<`/`>`, so no date parsing is needed.
 */
export function inferPayoutPeriod(results: OrderResult[]): PayoutPeriod | undefined {
  let from: string | undefined;
  let to: string | undefined;
  for (const result of results) {
    for (const date of [result.order.date, result.line?.paidOn]) {
      if (!date) continue;
      if (!from || date < from) from = date;
      if (!to || date > to) to = date;
    }
  }
  if (!from || !to) return undefined;
  return { from, to };
}

/** Renders a period as a single label: a single date when `from` and `to` are the same day,
 * otherwise an en-dash-separated range. */
export function formatPayoutPeriod(period: PayoutPeriod): string {
  return period.from === period.to ? period.from : `${period.from} – ${period.to}`;
}
