import type { MatchMethod, OrderResult } from "../../lib/reconcile";
import { formatTaka } from "./format-taka";
import type { Locale } from "./i18n";

const MATCH_METHOD_PROSE: Record<Locale, Record<MatchMethod, string>> = {
  en: {
    order_id: "order ID",
    consignment_id: "consignment ID",
    phone_amount: "phone number and COD amount",
    none: "nothing — no payout line matched",
  },
  bn: {
    order_id: "অর্ডার আইডি",
    consignment_id: "কনসাইনমেন্ট আইডি",
    phone_amount: "ফোন নম্বর ও COD এমাউন্ট",
    none: "কিছুই না — কোনো পেআউট লাইন মেলেনি",
  },
};

/** Smaller than a paisa — treats a difference this small as exactly zero, floating-point noise aside. */
const ZERO_TOLERANCE = 0.009;

/**
 * Plain-language lines explaining how one reconciliation result's numbers were worked out, for
 * the order-detail panel. Written for a shop owner, not a developer: no field names, just what
 * happened and why the difference (if any) came out the way it did. Follows the interface's
 * Bangla/English locale — see `src/app/upload/i18n.ts`.
 */
export function describeResult(result: OrderResult, locale: Locale): string[] {
  if (!result.line) {
    return locale === "bn"
      ? ["এই অর্ডারের সাথে এখনো কোনো পেআউট লাইন মেলেনি — তুলনা করার কিছু নেই।"]
      : ["No payout line has matched this order yet — there's nothing to compare it against."];
  }

  const matchLabel = MATCH_METHOD_PROSE[locale][result.matchedBy];
  const collected = formatTaka(result.collected);
  const fees = formatTaka(result.fees);
  const delivery = formatTaka(result.line.deliveryCharge);
  const codCharge = formatTaka(result.line.codCharge);
  const expected = formatTaka(result.expectedPayout);
  const paid = formatTaka(result.paid);

  const lines: string[] =
    locale === "bn"
      ? [
          `মিলেছে ${matchLabel} দিয়ে।`,
          `কুরিয়ার কাস্টমারের কাছ থেকে ${collected} সংগ্রহ করেছে।`,
          `কুরিয়ার ফি হয়েছে ${fees} (ডেলিভারি ${delivery} + COD চার্জ ${codCharge})।`,
          `প্রত্যাশিত পেআউট = সংগৃহীত − ফি = ${expected}।`,
          `কুরিয়ার আসলে পরিশোধ করেছে ${paid}।`,
        ]
      : [
          `Matched by ${matchLabel}.`,
          `The courier collected ${collected} from the customer.`,
          `Courier fees came to ${fees} (delivery ${delivery} + COD charge ${codCharge}).`,
          `Expected payout = collected − fees = ${expected}.`,
          `The courier actually paid out ${paid}.`,
        ];

  if (result.difference < -ZERO_TOLERANCE) {
    const shortfall = formatTaka(Math.abs(result.difference));
    lines.push(
      locale === "bn"
        ? `এটা প্রত্যাশিতের চেয়ে ${shortfall} কম — এখনো আপনার পাওনা।`
        : `That's ${shortfall} less than expected — still owed to you.`,
    );
  } else if (result.difference > ZERO_TOLERANCE) {
    const overage = formatTaka(result.difference);
    lines.push(
      locale === "bn"
        ? `এটা প্রত্যাশিতের চেয়ে ${overage} বেশি — একটা ওভারপেমেন্ট।`
        : `That's ${overage} more than expected — an overpayment.`,
    );
  } else {
    lines.push(locale === "bn" ? "পুরো টাকা পরিশোধিত, ঠিক প্রত্যাশামতো।" : "Paid in full, exactly as expected.");
  }

  return lines;
}
