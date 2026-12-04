import type { DeliveryStatus } from "../reconcile/types";

/**
 * Courier payout reports describe delivery outcomes in their own words
 * ("Complete", "RTS", "ডেলিভারড"...). Maps the common English and Bangla
 * spellings to the four-and-pending `DeliveryStatus` the engine expects.
 * Matching is trimmed and case-insensitive (case-folding is a no-op on
 * Bangla text, which has none).
 */
const STATUS_ALIASES: Record<string, DeliveryStatus> = {
  delivered: "delivered",
  delivery: "delivered",
  complete: "delivered",
  completed: "delivered",
  "partial delivery": "partial",
  "partially delivered": "partial",
  partial: "partial",
  returned: "returned",
  return: "returned",
  "return to shipper": "returned",
  rts: "returned",
  cancelled: "cancelled",
  canceled: "cancelled",
  cancel: "cancelled",
  pending: "pending",
  "in transit": "pending",
  processing: "pending",
  hold: "pending",
  "ডেলিভারি সম্পন্ন": "delivered",
  "ডেলিভারড": "delivered",
  "আংশিক ডেলিভারি": "partial",
  "আংশিক": "partial",
  "ফেরত": "returned",
  "প্রত্যাখ্যাত": "returned",
  "বাতিল": "cancelled",
  "অপেক্ষমাণ": "pending",
  "প্রসেসিং": "pending",
};

/** Normalises a courier's status text to a `DeliveryStatus`, or `undefined` if it isn't one we recognise. */
export function normalizeStatus(value: unknown): DeliveryStatus | undefined {
  if (value === null || value === undefined) return undefined;
  const key = String(value).trim().toLowerCase();
  if (key === "") return undefined;
  return STATUS_ALIASES[key];
}
