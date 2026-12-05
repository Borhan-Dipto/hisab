import type { OrderField, PayoutLineField } from "@/lib/mapping";

/** Plain-English labels for each `Order` field, for the column-mapping screen. */
export const ORDER_FIELD_LABELS: Record<OrderField, string> = {
  orderId: "Order ID",
  codAmount: "COD amount",
  phone: "Phone",
  customerName: "Customer name",
  consignmentId: "Consignment ID",
  date: "Order date",
};

/** Plain-English labels for each `PayoutLine` field, for the column-mapping screen. */
export const PAYOUT_LINE_FIELD_LABELS: Record<PayoutLineField, string> = {
  orderId: "Order ID",
  consignmentId: "Consignment ID",
  phone: "Phone",
  status: "Delivery status",
  collected: "Collected amount",
  deliveryCharge: "Delivery charge",
  codCharge: "COD charge",
  paid: "Paid amount",
  paidOn: "Paid-on date",
};
