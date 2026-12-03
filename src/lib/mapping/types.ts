/** Fields on `Order` that a CSV column can be mapped to. */
export type OrderField = "orderId" | "codAmount" | "phone" | "customerName" | "consignmentId" | "date";

export const ORDER_FIELDS: readonly OrderField[] = [
  "orderId",
  "codAmount",
  "phone",
  "customerName",
  "consignmentId",
  "date",
];

/** `Order` fields a mapping must supply before the file can be reconciled. */
export const REQUIRED_ORDER_FIELDS: readonly OrderField[] = ["orderId", "codAmount"];

/** Fields on `PayoutLine` that a CSV column can be mapped to. */
export type PayoutLineField =
  | "orderId"
  | "consignmentId"
  | "phone"
  | "status"
  | "collected"
  | "deliveryCharge"
  | "codCharge"
  | "paid"
  | "paidOn";

export const PAYOUT_LINE_FIELDS: readonly PayoutLineField[] = [
  "orderId",
  "consignmentId",
  "phone",
  "status",
  "collected",
  "deliveryCharge",
  "codCharge",
  "paid",
  "paidOn",
];

/** `PayoutLine` fields a mapping must supply before the file can be reconciled. */
export const REQUIRED_PAYOUT_LINE_FIELDS: readonly PayoutLineField[] = ["status", "collected", "paid"];

/**
 * Which CSV header (by its cleaned name, see `src/lib/csv`) supplies each target
 * field. A field that is absent from the map, or mapped to `undefined`, is
 * unmapped — the UI or caller decides what that means (skip it, block
 * reconciling, etc). Mapping values only; turning the mapped strings into
 * numbers, dates or Bangladeshi phone numbers happens in the row-validation
 * step, not here.
 */
export type ColumnMapping<Field extends string> = Partial<Record<Field, string>>;

export type OrderColumnMapping = ColumnMapping<OrderField>;
export type PayoutLineColumnMapping = ColumnMapping<PayoutLineField>;
