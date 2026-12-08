import type { CourierPreset } from "./types";

/**
 * RedX's payout report, by field.
 *
 * **Unverified** (see `ROADMAP.md`) — nobody has checked this against a real RedX export yet.
 * Built from RedX's own published parcel-creation/tracking API (researched via web search, as
 * reflected in third-party integration packages that quote RedX's own field names), which does
 * confirm RedX's own terms for four of these: `merchant_invoice_id` (the merchant's own order id,
 * returned back as `invoice_number`), `customer_phone` (recipient phone — notably RedX's own word
 * is "customer", not "recipient" the way Steadfast/Pathao phrase it, so this preset deliberately
 * doesn't copy their wording here), `tracking_id` (RedX has no separately-documented consignment
 * id; `tracking_id` is the one parcel identifier its API exposes, so that's what `consignmentId`
 * below expects), and `status`. The remaining fields — the cash actually collected, the delivery
 * charge, the COD collection charge, and the amount payable to the shop — aren't documented
 * anywhere public for a payout *report* specifically (RedX's `cash_collection_amount` is
 * documented only as a parcel-creation input, i.e. the amount to collect, not a payout-report
 * column confirming what was collected); those three charge/payable header guesses follow the
 * wording other Bangladeshi courier reports commonly use for the same figures, same as the
 * already-unverified fields in `steadfast.ts` and `pathao.ts`.
 *
 * If a shop's real export uses different header text, this preset simply won't be detected (see
 * `detectPreset`) and the generic guesser (`guessPayoutLineMapping`) takes over instead, same as
 * for any other file — a wrong guess here never blocks reconciling, it just means one more column
 * the shop owner has to map by hand.
 */
export const REDX_PRESET: CourierPreset = {
  id: "redx",
  courierName: "RedX",
  verified: false,
  fieldHeaders: {
    orderId: "Merchant Invoice ID",
    consignmentId: "Tracking ID",
    phone: "Customer Phone",
    status: "Status",
    collected: "Cash Collection Amount",
    deliveryCharge: "Delivery Charge",
    codCharge: "COD Charge",
    paid: "Payable",
  },
};
