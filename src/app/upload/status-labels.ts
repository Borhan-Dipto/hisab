import type { MatchMethod, ResultStatus } from "../../lib/reconcile";

export const STATUS_LABELS: Record<ResultStatus, string> = {
  paid: "Paid",
  short_paid: "Short paid",
  over_paid: "Over paid",
  unpaid: "Unpaid",
  returned: "Returned",
  pending: "Pending",
  partial: "Partial",
};

/** Statuses worth a shop owner's attention first, roughly in order of urgency. */
export const STATUS_ORDER: ResultStatus[] = [
  "unpaid",
  "short_paid",
  "partial",
  "pending",
  "over_paid",
  "returned",
  "paid",
];

export const MATCH_METHOD_LABELS: Record<MatchMethod, string> = {
  order_id: "Order ID",
  consignment_id: "Consignment ID",
  phone_amount: "Phone + amount",
  none: "Not matched",
};
