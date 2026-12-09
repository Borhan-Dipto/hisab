import type { CourierPreset } from "./types";

/**
 * Paperfly's payout report, by field.
 *
 * **Unverified** (see `ROADMAP.md`) — nobody has checked this against a real Paperfly export yet.
 * Paperfly has no public API reference the way Steadfast/Pathao/RedX do, so this preset is built
 * from third-party integration packages that wrap Paperfly's actual order API and show its real
 * request/response field names in code (`wddyousuf/paperfly` and `codeboxr/paperfly-courier` on
 * GitHub/Packagist). That confirms three of these as Paperfly's own field names: `custPhone`
 * (documented in both packages as "customer phone number", alongside `custname` for "customer
 * name" — the same `cust`-abbreviation pattern), and `tracking_number`, which is the literal key
 * Paperfly's own order-creation response returns (`response->success->tracking_number` in
 * `wddyousuf/paperfly`'s client) — the one identifier Paperfly itself assigns a parcel, so it
 * fills the `consignmentId` role here the way RedX's `tracking_id` does. The merchant's own order
 * reference is a confirmed Paperfly request field too, but only as the abbreviated `merOrderRef`
 * (both packages' own comments gloss it as "merchant invoice id"); there's no confirmation that a
 * payout *report* spells it out as "Merchant Invoice ID" rather than some other expansion, so this
 * preset guesses the fuller, more report-like "Merchant Order Reference" instead of copying RedX's
 * header text outright. The remaining fields — order/delivery status, the cash actually collected,
 * the delivery charge, the COD collection charge, and the amount payable to the shop — aren't
 * documented anywhere public for Paperfly specifically; those header guesses follow the wording
 * other Bangladeshi courier reports commonly use for the same figures, same unconfirmed-field
 * approach `steadfast.ts`, `pathao.ts` and `redx.ts` already take.
 *
 * If a shop's real export uses different header text, this preset simply won't be detected (see
 * `detectPreset`) and the generic guesser (`guessPayoutLineMapping`) takes over instead, same as
 * for any other file — a wrong guess here never blocks reconciling, it just means one more column
 * the shop owner has to map by hand.
 */
export const PAPERFLY_PRESET: CourierPreset = {
  id: "paperfly",
  courierName: "Paperfly",
  verified: false,
  fieldHeaders: {
    orderId: "Merchant Order Reference",
    consignmentId: "Tracking Number",
    phone: "Customer Phone",
    status: "Status",
    collected: "Cash Collected",
    deliveryCharge: "Delivery Charge",
    codCharge: "COD Charge",
    paid: "Payable",
  },
};
