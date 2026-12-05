import { normalizeId, roundTaka } from "../reconcile/normalize";
import type { OrderResult } from "../reconcile/types";
import { expectedCharges } from "../ratecard/ratecard";
import type { ExpectedCharges, RateCard } from "../ratecard/types";

/** The zone and weight a parcel travelled under — whatever the rate card needs to price it. */
export interface ParcelInfo {
  zone: string;
  weightKg: number;
}

export interface OverchargeOptions {
  /** Differences smaller than this (in taka) don't count as an overcharge. Default 1. */
  tolerance?: number;
}

export interface OverchargeResult {
  result: OrderResult;
  /** What the rate card says this parcel should have cost. */
  expected: ExpectedCharges;
  /** What the courier actually charged: the payout line's delivery charge plus its COD charge. */
  actualCharge: number;
  /** `actualCharge - expected.total`. Always positive — this is only ever an overcharge. */
  overcharge: number;
}

/**
 * Flags reconciliation results where the courier charged more than the rate card says it should
 * have — delivery charge plus COD charge, together. A result is skipped, not flagged, when there's
 * nothing to compare: no payout line yet (`pending`), no known zone/weight for that order id, or a
 * zone the rate card has no rates for. Sorted worst overcharge first.
 *
 * `parcelInfo` is keyed by normalised order id (see `normalizeId`), since the zone and weight a
 * parcel travelled under usually live in the shop's own order records, not the courier's payout
 * report.
 */
export function findOvercharges(
  results: OrderResult[],
  card: RateCard,
  parcelInfo: Map<string, ParcelInfo>,
  options: OverchargeOptions = {},
): OverchargeResult[] {
  const tolerance = options.tolerance ?? 1;
  const flagged: OverchargeResult[] = [];

  for (const result of results) {
    if (!result.line) continue;

    const id = normalizeId(result.order.orderId);
    const info = id ? parcelInfo.get(id) : undefined;
    if (!info) continue;

    const expected = expectedCharges(card, info.zone, info.weightKg, result.order.codAmount);
    if (!expected) continue;

    const actualCharge = roundTaka(result.line.deliveryCharge + result.line.codCharge);
    const overcharge = roundTaka(actualCharge - expected.total);
    if (overcharge > tolerance) {
      flagged.push({ result, expected, actualCharge, overcharge });
    }
  }

  return flagged.sort((a, b) => b.overcharge - a.overcharge);
}
