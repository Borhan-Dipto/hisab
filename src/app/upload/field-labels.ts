import type { OrderField, PayoutLineField } from "@/lib/mapping";
import type { Locale } from "./i18n";

/** Plain-English/Bangla labels for each `Order` field, for the column-mapping screen. */
export const ORDER_FIELD_LABELS: Record<Locale, Record<OrderField, string>> = {
  en: {
    orderId: "Order ID",
    codAmount: "COD amount",
    phone: "Phone",
    customerName: "Customer name",
    consignmentId: "Consignment ID",
    date: "Order date",
  },
  bn: {
    orderId: "অর্ডার আইডি",
    codAmount: "COD এমাউন্ট",
    phone: "ফোন",
    customerName: "কাস্টমারের নাম",
    consignmentId: "কনসাইনমেন্ট আইডি",
    date: "অর্ডারের তারিখ",
  },
};

/** Plain-English/Bangla labels for each `PayoutLine` field, for the column-mapping screen. */
export const PAYOUT_LINE_FIELD_LABELS: Record<Locale, Record<PayoutLineField, string>> = {
  en: {
    orderId: "Order ID",
    consignmentId: "Consignment ID",
    phone: "Phone",
    status: "Delivery status",
    collected: "Collected amount",
    deliveryCharge: "Delivery charge",
    codCharge: "COD charge",
    paid: "Paid amount",
    paidOn: "Paid-on date",
  },
  bn: {
    orderId: "অর্ডার আইডি",
    consignmentId: "কনসাইনমেন্ট আইডি",
    phone: "ফোন",
    status: "ডেলিভারি স্ট্যাটাস",
    collected: "সংগৃহীত এমাউন্ট",
    deliveryCharge: "ডেলিভারি চার্জ",
    codCharge: "COD চার্জ",
    paid: "পরিশোধিত এমাউন্ট",
    paidOn: "পরিশোধের তারিখ",
  },
};
