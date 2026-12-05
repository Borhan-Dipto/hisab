import { validateOrderRows, validatePayoutLineRows } from "../../lib/mapping";
import type { OrderColumnMapping, PayoutLineColumnMapping, RowError } from "../../lib/mapping";
import { reconcile } from "../../lib/reconcile";
import type { Reconciliation } from "../../lib/reconcile";

export interface BuildReconciliationResult {
  reconciliation: Reconciliation;
  /** Row problems found while turning the orders CSV into `Order`s (see `validateOrderRows`). */
  orderErrors: RowError[];
  /** Row problems found while turning the payout CSV into `PayoutLine`s (see `validatePayoutLineRows`). */
  payoutErrors: RowError[];
}

/**
 * Turns the two mapped CSVs (orders and payout report) into a full reconciliation: validates
 * and converts each file's rows with the given column mapping, then reconciles the resulting
 * orders against the payout lines. A row that fails validation (missing order id, unusable
 * amount, etc) is left out of the reconciliation rather than the whole run failing — its
 * problem is reported in `orderErrors`/`payoutErrors` instead.
 */
export function buildReconciliation(
  orderMapping: OrderColumnMapping,
  orderRows: Record<string, string>[],
  payoutMapping: PayoutLineColumnMapping,
  payoutRows: Record<string, string>[],
): BuildReconciliationResult {
  const orders = validateOrderRows(orderMapping, orderRows);
  const payouts = validatePayoutLineRows(payoutMapping, payoutRows);
  const reconciliation = reconcile(orders.rows, payouts.rows);
  return { reconciliation, orderErrors: orders.errors, payoutErrors: payouts.errors };
}
