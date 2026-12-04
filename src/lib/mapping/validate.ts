import { normalizeId, normalizePhone, parseTaka } from "../reconcile/normalize";
import type { Order, PayoutLine } from "../reconcile/types";
import { applyMapping } from "./apply";
import { normalizeStatus } from "./status";
import type { OrderColumnMapping, PayoutLineColumnMapping } from "./types";

/** A problem found while turning one mapped CSV row into a typed `Order` or `PayoutLine`. */
export interface RowError {
  /** 1-based position of this row among the rows passed in (not the raw CSV file's line number). */
  row: number;
  /** The target field the problem is about, e.g. "orderId" or "phone". */
  field: string;
  /** A message fit to show a shop owner, naming the value that didn't work where there is one. */
  message: string;
  /**
   * Whether this error kept the row out of `rows` entirely. A blocking error
   * is a required field that's missing or unusable (no order id, no COD
   * amount, no status); a non-blocking error is an optional field whose raw
   * value didn't parse, which is left `undefined` on the row rather than
   * losing the whole row over it.
   */
  blocking: boolean;
}

export interface ValidatedRows<T> {
  /** Rows with every required field present and parseable. */
  rows: T[];
  /** Every problem found, across both valid and dropped rows (see each error's `row` and `blocking`). */
  errors: RowError[];
}

function trimmedOrUndefined(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

/**
 * Applies an `Order` column mapping to each row and validates the result:
 * normalises the order id and phone, parses the COD amount, and collects a
 * readable error for anything that doesn't check out. A row missing its
 * order id or COD amount (or whose COD amount can't be parsed as an amount)
 * is left out of `rows`; a row with a phone number that doesn't look like a
 * Bangladeshi mobile number keeps the row (phone is optional on `Order`) but
 * still reports the problem.
 */
export function validateOrderRows(mapping: OrderColumnMapping, rows: Record<string, string>[]): ValidatedRows<Order> {
  const validRows: Order[] = [];
  const errors: RowError[] = [];

  rows.forEach((rawRow, index) => {
    const row = index + 1;
    const mapped = applyMapping(mapping, rawRow);
    const rowErrors: RowError[] = [];

    const orderId = normalizeId(mapped.orderId);
    if (!orderId) {
      rowErrors.push({
        row,
        field: "orderId",
        message:
          mapped.orderId && mapped.orderId.trim() !== ""
            ? `Order id "${mapped.orderId}" is not usable`
            : "Missing order id",
        blocking: true,
      });
    }

    const codAmountRaw = trimmedOrUndefined(mapped.codAmount);
    const codAmount = parseTaka(mapped.codAmount);
    if (codAmountRaw === undefined) {
      rowErrors.push({ row, field: "codAmount", message: "Missing COD amount", blocking: true });
    } else if (Number.isNaN(codAmount)) {
      rowErrors.push({
        row,
        field: "codAmount",
        message: `"${codAmountRaw}" is not a usable amount`,
        blocking: true,
      });
    }

    let phone: string | undefined;
    const phoneRaw = trimmedOrUndefined(mapped.phone);
    if (phoneRaw !== undefined) {
      phone = normalizePhone(phoneRaw);
      if (!phone) {
        rowErrors.push({
          row,
          field: "phone",
          message: `"${phoneRaw}" is not a valid Bangladeshi phone number`,
          blocking: false,
        });
      }
    }

    errors.push(...rowErrors);
    if (rowErrors.some((e) => e.blocking)) return;

    validRows.push({
      orderId: orderId!,
      codAmount,
      phone,
      customerName: trimmedOrUndefined(mapped.customerName),
      consignmentId: normalizeId(mapped.consignmentId),
      date: trimmedOrUndefined(mapped.date),
    });
  });

  return { rows: validRows, errors };
}

/**
 * Applies a `PayoutLine` column mapping to each row and validates the
 * result: normalises ids and phone, converts the status text, and parses
 * every amount column that's mapped. A row missing (or with an unparseable)
 * status, collected amount or paid amount is left out of `rows` — those are
 * the fields the reconciliation engine can't work without. `deliveryCharge`
 * and `codCharge` default to 0 when the file doesn't break them out
 * separately (common for couriers that only report a net paid amount), but
 * still report an error if a mapped value for either is present and isn't
 * a usable amount.
 */
export function validatePayoutLineRows(
  mapping: PayoutLineColumnMapping,
  rows: Record<string, string>[],
): ValidatedRows<PayoutLine> {
  const validRows: PayoutLine[] = [];
  const errors: RowError[] = [];

  rows.forEach((rawRow, index) => {
    const row = index + 1;
    const mapped = applyMapping(mapping, rawRow);
    const rowErrors: RowError[] = [];

    const statusRaw = trimmedOrUndefined(mapped.status);
    const status = normalizeStatus(statusRaw);
    if (!status) {
      rowErrors.push({
        row,
        field: "status",
        message: statusRaw ? `"${statusRaw}" is not a recognised delivery status` : "Missing delivery status",
        blocking: true,
      });
    }

    const collectedRaw = trimmedOrUndefined(mapped.collected);
    const collected = parseTaka(mapped.collected);
    if (collectedRaw === undefined) {
      rowErrors.push({ row, field: "collected", message: "Missing collected amount", blocking: true });
    } else if (Number.isNaN(collected)) {
      rowErrors.push({
        row,
        field: "collected",
        message: `"${collectedRaw}" is not a usable amount`,
        blocking: true,
      });
    }

    const paidRaw = trimmedOrUndefined(mapped.paid);
    const paid = parseTaka(mapped.paid);
    if (paidRaw === undefined) {
      rowErrors.push({ row, field: "paid", message: "Missing paid amount", blocking: true });
    } else if (Number.isNaN(paid)) {
      rowErrors.push({ row, field: "paid", message: `"${paidRaw}" is not a usable amount`, blocking: true });
    }

    const deliveryChargeRaw = trimmedOrUndefined(mapped.deliveryCharge);
    const deliveryCharge = deliveryChargeRaw === undefined ? 0 : parseTaka(deliveryChargeRaw);
    if (deliveryChargeRaw !== undefined && Number.isNaN(deliveryCharge)) {
      rowErrors.push({
        row,
        field: "deliveryCharge",
        message: `"${deliveryChargeRaw}" is not a usable amount`,
        blocking: false,
      });
    }

    const codChargeRaw = trimmedOrUndefined(mapped.codCharge);
    const codCharge = codChargeRaw === undefined ? 0 : parseTaka(codChargeRaw);
    if (codChargeRaw !== undefined && Number.isNaN(codCharge)) {
      rowErrors.push({
        row,
        field: "codCharge",
        message: `"${codChargeRaw}" is not a usable amount`,
        blocking: false,
      });
    }

    let phone: string | undefined;
    const phoneRaw = trimmedOrUndefined(mapped.phone);
    if (phoneRaw !== undefined) {
      phone = normalizePhone(phoneRaw);
      if (!phone) {
        rowErrors.push({
          row,
          field: "phone",
          message: `"${phoneRaw}" is not a valid Bangladeshi phone number`,
          blocking: false,
        });
      }
    }

    errors.push(...rowErrors);
    if (rowErrors.some((e) => e.blocking)) return;

    validRows.push({
      orderId: normalizeId(mapped.orderId),
      consignmentId: normalizeId(mapped.consignmentId),
      phone,
      status: status!,
      collected: Number.isNaN(collected) ? 0 : collected,
      deliveryCharge: Number.isNaN(deliveryCharge) ? 0 : deliveryCharge,
      codCharge: Number.isNaN(codCharge) ? 0 : codCharge,
      paid: Number.isNaN(paid) ? 0 : paid,
      paidOn: trimmedOrUndefined(mapped.paidOn),
    });
  });

  return { rows: validRows, errors };
}
