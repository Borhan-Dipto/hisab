import type { OrderResult } from "../../lib/reconcile";
import { MATCH_METHOD_LABELS, STATUS_LABELS } from "./status-labels";

const HEADER_ROW = [
  "Order ID",
  "Customer name",
  "Phone",
  "Consignment ID",
  "Status",
  "Matched by",
  "Collected",
  "Fees",
  "Expected payout",
  "Paid",
  "Difference",
];

/** Quotes a CSV field only when it needs it (contains a comma, quote, or newline). */
function csvField(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Keeps exactly the digits after the decimal point that are present, trimming trailing zeros. */
function csvAmount(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/**
 * Renders a list of reconciled orders as a CSV string — one row per order, raw numbers (not
 * taka-formatted) so the file can be re-opened in a spreadsheet and summed or filtered further.
 * Uses CRLF line endings for the widest spreadsheet-software compatibility.
 */
export function buildResultsCsv(results: OrderResult[]): string {
  const lines = [HEADER_ROW.join(",")];
  for (const result of results) {
    const row = [
      result.order.orderId,
      result.order.customerName ?? "",
      result.order.phone ?? "",
      result.order.consignmentId ?? "",
      STATUS_LABELS[result.status],
      MATCH_METHOD_LABELS[result.matchedBy],
      csvAmount(result.collected),
      csvAmount(result.fees),
      csvAmount(result.expectedPayout),
      csvAmount(result.paid),
      csvAmount(result.difference),
    ];
    lines.push(row.map(csvField).join(","));
  }
  return lines.join("\r\n");
}
