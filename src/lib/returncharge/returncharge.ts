import { normalizeId, roundTaka } from "../reconcile/normalize";
import type { OrderResult } from "../reconcile/types";
import { expectedReturnCharge } from "../ratecard/ratecard";
import type { RateCard } from "../ratecard/types";
import type { ParcelInfo } from "../overcharge/overcharge";

export type ReturnChargeIssueKind =
  /** The courier's return fee was more than the rate card says a return in this zone should cost. */
  | "overcharged"
  /** A COD charge was billed on a returned parcel, even though nothing was collected from the customer. */
  | "cod_charge_on_return";

export interface ReturnChargeIssue {
  result: OrderResult;
  kind: ReturnChargeIssueKind;
  /** What the card says this should have cost — 0 for a COD charge, since none should apply. */
  expectedCharge: number;
  /** What the courier actually charged. */
  actualCharge: number;
  /** `actualCharge - expectedCharge`. Always positive. */
  difference: number;
}

export interface ReturnChargeOptions {
  /** Differences smaller than this (in taka) don't count as an issue. Default 1. */
  tolerance?: number;
}

/**
 * Checks returned parcels specifically: a return should never carry a COD charge (nothing was
 * collected to charge a percentage of), and its return fee shouldn't exceed what the rate card
 * says a return in that zone and weight should cost. Only payout lines with status `"returned"`
 * are checked — `cancelled` orders never shipped, so a courier's usual return fee doesn't apply
 * to them. A return fee is only checked when `parcelInfo` has that order's zone and weight and
 * the rate card covers that zone; a missing COD-charge-on-return check needs neither, since it
 * only looks at the payout line itself. Sorted worst difference first.
 */
export function findReturnChargeIssues(
  results: OrderResult[],
  card: RateCard,
  parcelInfo: Map<string, ParcelInfo>,
  options: ReturnChargeOptions = {},
): ReturnChargeIssue[] {
  const tolerance = options.tolerance ?? 1;
  const issues: ReturnChargeIssue[] = [];

  for (const result of results) {
    const line = result.line;
    if (!line || line.status !== "returned") continue;

    if (line.codCharge > tolerance) {
      issues.push({
        result,
        kind: "cod_charge_on_return",
        expectedCharge: 0,
        actualCharge: roundTaka(line.codCharge),
        difference: roundTaka(line.codCharge),
      });
    }

    const id = normalizeId(result.order.orderId);
    const info = id ? parcelInfo.get(id) : undefined;
    if (!info) continue;

    const expectedCharge = expectedReturnCharge(card, info.zone, info.weightKg);
    if (expectedCharge === undefined) continue;

    const actualCharge = roundTaka(line.deliveryCharge);
    const difference = roundTaka(actualCharge - expectedCharge);
    if (difference > tolerance) {
      issues.push({ result, kind: "overcharged", expectedCharge, actualCharge, difference });
    }
  }

  return issues.sort((a, b) => b.difference - a.difference);
}
