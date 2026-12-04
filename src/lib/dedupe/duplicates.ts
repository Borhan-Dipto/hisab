import { normalizeId } from "../reconcile/normalize";
import type { Order, PayoutLine } from "../reconcile/types";

/** A set of rows that share the same id and shouldn't — worth a shop owner's attention. */
export interface DuplicateGroup<T> {
  /** The normalised id shared by every row in this group. */
  id: string;
  /** 1-based positions of these rows among the array that was checked. */
  rows: number[];
  items: T[];
}

function groupById<T>(items: T[], idOf: (item: T) => string | undefined): Map<string, { rows: number[]; items: T[] }> {
  const groups = new Map<string, { rows: number[]; items: T[] }>();
  items.forEach((item, index) => {
    const id = idOf(item);
    if (!id) return;
    const group = groups.get(id);
    if (group) {
      group.rows.push(index + 1);
      group.items.push(item);
    } else {
      groups.set(id, { rows: [index + 1], items: [item] });
    }
  });
  return groups;
}

/**
 * Finds order ids that appear more than once in the shop's own order list — usually a
 * copy-paste mistake or the same order exported twice, and worth flagging before it throws
 * off the totals (the reconciliation engine would otherwise match the same payout line to
 * whichever one of them comes first and leave the rest looking unpaid).
 */
export function findDuplicateOrders(orders: Order[]): DuplicateGroup<Order>[] {
  const groups = groupById(orders, (o) => normalizeId(o.orderId));
  return [...groups.entries()]
    .filter(([, g]) => g.items.length > 1)
    .map(([id, g]) => ({ id, rows: g.rows, items: g.items }));
}

/**
 * Finds order ids that were actually paid out more than once in a courier's payout report —
 * a real money risk, since it means the shop's own books would show the order paid twice
 * when the courier only owed it once. A repeated order id where only one line has a nonzero
 * `paid` (e.g. a correction row that zeroes out an earlier mistake) is not flagged: the risk
 * is two *payments*, not two mentions of the same order.
 */
export function findDuplicatePayouts(lines: PayoutLine[]): DuplicateGroup<PayoutLine>[] {
  const groups = groupById(lines, (l) => normalizeId(l.orderId));
  return [...groups.entries()]
    .filter(([, g]) => g.items.filter((l) => l.paid > 0).length > 1)
    .map(([id, g]) => ({ id, rows: g.rows, items: g.items }));
}
