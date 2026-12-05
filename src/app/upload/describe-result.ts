import type { MatchMethod, OrderResult } from "../../lib/reconcile";
import { formatTaka } from "./format-taka";

const MATCH_METHOD_LABELS: Record<MatchMethod, string> = {
  order_id: "order ID",
  consignment_id: "consignment ID",
  phone_amount: "phone number and COD amount",
  none: "nothing — no payout line matched",
};

/** Smaller than a paisa — treats a difference this small as exactly zero, floating-point noise aside. */
const ZERO_TOLERANCE = 0.009;

/**
 * Plain-English lines explaining how one reconciliation result's numbers were worked out, for
 * the order-detail panel. Written for a shop owner, not a developer: no field names, just what
 * happened and why the difference (if any) came out the way it did.
 */
export function describeResult(result: OrderResult): string[] {
  if (!result.line) {
    return ["No payout line has matched this order yet — there's nothing to compare it against."];
  }

  const lines: string[] = [
    `Matched by ${MATCH_METHOD_LABELS[result.matchedBy]}.`,
    `The courier collected ${formatTaka(result.collected)} from the customer.`,
    `Courier fees came to ${formatTaka(result.fees)} (delivery ${formatTaka(result.line.deliveryCharge)} + COD charge ${formatTaka(result.line.codCharge)}).`,
    `Expected payout = collected − fees = ${formatTaka(result.expectedPayout)}.`,
    `The courier actually paid out ${formatTaka(result.paid)}.`,
  ];

  if (result.difference < -ZERO_TOLERANCE) {
    lines.push(`That's ${formatTaka(Math.abs(result.difference))} less than expected — still owed to you.`);
  } else if (result.difference > ZERO_TOLERANCE) {
    lines.push(`That's ${formatTaka(result.difference)} more than expected — an overpayment.`);
  } else {
    lines.push("Paid in full, exactly as expected.");
  }

  return lines;
}
