import type { CourierPreset } from "./types";

/**
 * Steadfast Courier's payout report, by field.
 *
 * **Unverified** (see `ROADMAP.md`) — nobody has checked this against a real Steadfast export
 * yet. Built from Steadfast's own published order API, which does confirm four of these header
 * names as the courier's own terms for these fields: `invoice`, `consignment_id`,
 * `recipient_phone` and `status`. The remaining fields — the delivery charge, the COD collection
 * charge, and the amount actually payable to the shop — aren't documented anywhere public; those
 * four header guesses follow the wording other Bangladeshi courier reports commonly use for the
 * same figures, not anything Steadfast-specific confirmed so far.
 *
 * If a shop's real export uses different header text, this preset simply won't be detected (see
 * `detectPreset`) and the generic guesser (`guessPayoutLineMapping`) takes over instead, same as
 * for any other file — a wrong guess here never blocks reconciling, it just means one more column
 * the shop owner has to map by hand.
 */
export const STEADFAST_PRESET: CourierPreset = {
  id: "steadfast",
  courierName: "Steadfast",
  verified: false,
  fieldHeaders: {
    orderId: "Invoice",
    consignmentId: "Consignment ID",
    phone: "Recipient Phone",
    status: "Status",
    collected: "COD Amount",
    deliveryCharge: "Delivery Charge",
    codCharge: "COD Charge",
    paid: "Payable",
  },
};

/** Every courier preset `detectPreset` checks a payout CSV's headers against, in this order. */
export const COURIER_PRESETS: readonly CourierPreset[] = [STEADFAST_PRESET];
