import type { OrderResult, ResultStatus } from "../reconcile/types";

/** Statuses that mean the shop is still owed money, rather than merely not-yet-delivered. */
const OVERDUE_STATUSES: ResultStatus[] = ["unpaid", "short_paid"];

export interface OverdueOptions {
  /** How many days past the order's own date counts as overdue. Default 7. */
  thresholdDays?: number;
  /** The date everything is measured against. Defaults to now. */
  asOf?: Date;
}

export interface OverdueResult {
  result: OrderResult;
  /** Whole days between the order's date and `asOf`. */
  daysOverdue: number;
}

/** Parses "YYYY-MM-DD" as a UTC date, rejecting anything that isn't a real calendar date. */
function parseIsoDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return undefined;
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return undefined;
  }
  return date;
}

function daysBetween(from: Date, to: Date): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const fromUtc = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  const toUtc = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  return Math.floor((toUtc - fromUtc) / MS_PER_DAY);
}

/**
 * Flags reconciliation results that are still owed money and have been sitting unresolved too
 * long: a result with nothing paid out at all (`unpaid`) or less than expected (`short_paid`),
 * where more than `thresholdDays` have passed since the order's own date. A result with no
 * usable order date — missing, malformed, or in the future relative to `asOf` — is left out,
 * since there's nothing reliable to measure against; it isn't reported as overdue just because
 * it can't be checked. Sorted most-overdue first, since that's usually what a shop owner wants
 * to chase down.
 */
export function findOverdue(results: OrderResult[], options: OverdueOptions = {}): OverdueResult[] {
  const thresholdDays = options.thresholdDays ?? 7;
  const asOf = options.asOf ?? new Date();

  const overdue: OverdueResult[] = [];
  for (const result of results) {
    if (!OVERDUE_STATUSES.includes(result.status)) continue;
    if (!result.order.date) continue;
    const orderDate = parseIsoDate(result.order.date);
    if (!orderDate) continue;

    const daysOverdue = daysBetween(orderDate, asOf);
    if (daysOverdue > thresholdDays) {
      overdue.push({ result, daysOverdue });
    }
  }

  return overdue.sort((a, b) => b.daysOverdue - a.daysOverdue);
}
