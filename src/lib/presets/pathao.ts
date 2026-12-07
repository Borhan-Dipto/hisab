import type { CourierPreset } from "./types";

/**
 * Pathao Courier's payout report, by field.
 *
 * **Unverified** (see `ROADMAP.md`) — nobody has checked this against a real Pathao export yet.
 * Built from Pathao's own published merchant/order API (researched via web search), which does
 * confirm four of these header names as the courier's own field names for these fields:
 * `merchant_order_id`, `consignment_id`, `recipient_phone` and `delivery_fee`. The order-status
 * field appears in Pathao's API as `order_status` / `order_status_slug` — "Order Status" below
 * follows that, not a guess. The remaining fields — how much was actually collected, the COD
 * collection charge, and the amount payable to the shop — aren't documented anywhere public;
 * those header guesses follow the wording other Bangladeshi courier reports commonly use for the
 * same figures (same approach `steadfast.ts` takes for its own unconfirmed fields), not anything
 * Pathao-specific confirmed so far.
 *
 * If a shop's real export uses different header text, this preset simply won't be detected (see
 * `detectPreset`) and the generic guesser (`guessPayoutLineMapping`) takes over instead, same as
 * for any other file — a wrong guess here never blocks reconciling, it just means one more column
 * the shop owner has to map by hand.
 */
export const PATHAO_PRESET: CourierPreset = {
  id: "pathao",
  courierName: "Pathao",
  verified: false,
  fieldHeaders: {
    orderId: "Merchant Order ID",
    consignmentId: "Consignment ID",
    phone: "Recipient Phone",
    status: "Order Status",
    collected: "Amount Collected",
    deliveryCharge: "Delivery Fee",
    codCharge: "COD Charge",
    paid: "Payable",
  },
};
