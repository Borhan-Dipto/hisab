import type { MatchMethod, ResultStatus } from "../../lib/reconcile";
import type { Locale } from "./i18n";

export const STATUS_LABELS_BY_LOCALE: Record<Locale, Record<ResultStatus, string>> = {
  en: {
    paid: "Paid",
    short_paid: "Short paid",
    over_paid: "Over paid",
    unpaid: "Unpaid",
    returned: "Returned",
    pending: "Pending",
    partial: "Partial",
  },
  bn: {
    paid: "পরিশোধিত",
    short_paid: "কম পরিশোধিত",
    over_paid: "বেশি পরিশোধিত",
    unpaid: "অপরিশোধিত",
    returned: "ফেরত",
    pending: "মুলতুবি",
    partial: "আংশিক",
  },
};

/** English status labels — used by the CSV export, which stays in English regardless of the on-screen locale. */
export const STATUS_LABELS: Record<ResultStatus, string> = STATUS_LABELS_BY_LOCALE.en;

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

export const MATCH_METHOD_LABELS_BY_LOCALE: Record<Locale, Record<MatchMethod, string>> = {
  en: {
    order_id: "Order ID",
    consignment_id: "Consignment ID",
    phone_amount: "Phone + amount",
    none: "Not matched",
  },
  bn: {
    order_id: "অর্ডার আইডি",
    consignment_id: "কনসাইনমেন্ট আইডি",
    phone_amount: "ফোন + এমাউন্ট",
    none: "মেলেনি",
  },
};

/** English match-method labels — used by the CSV export, which stays in English regardless of the on-screen locale. */
export const MATCH_METHOD_LABELS: Record<MatchMethod, string> = MATCH_METHOD_LABELS_BY_LOCALE.en;
