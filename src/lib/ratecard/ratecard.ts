import { roundTaka } from "../reconcile/normalize";
import type { ExpectedCharges, RateCard, WeightTier } from "./types";

/**
 * Works out the delivery charge for a parcel under one zone's weight tier: the base charge for
 * up to `baseWeightKg`, plus `extraPerKg` for each whole kg (or part of one, rounded up) beyond
 * that. A weight at or under `baseWeightKg` — including zero or a negative input — costs just
 * the base charge; couriers don't refund for being under the first weight slice.
 */
export function deliveryChargeFor(tier: WeightTier, weightKg: number): number {
  const extraKg = Math.max(0, Math.ceil(weightKg - tier.baseWeightKg));
  return roundTaka(tier.baseCharge + extraKg * tier.extraPerKg);
}

/**
 * Works out the COD collection charge for a given COD amount: `codChargePercent` of the amount,
 * raised to `codChargeMin` when the courier enforces a floor. A negative or zero COD amount
 * charges nothing, floor included — there's no cash to collect.
 */
export function codChargeFor(card: RateCard, codAmount: number): number {
  if (codAmount <= 0) return 0;
  const pct = roundTaka((card.codChargePercent / 100) * codAmount);
  return card.codChargeMin !== undefined ? Math.max(pct, card.codChargeMin) : pct;
}

/** Finds a rate card's rates for a zone by exact name match, or `undefined` if the card has none. */
export function rateCardZone(card: RateCard, zone: string) {
  return card.zones.find((z) => z.zone === zone);
}

/**
 * Works out what a courier should charge to return a parcel in the given zone at the given
 * weight — `returnTier` when the zone sets one, otherwise the same as a forward delivery.
 * Returns `undefined` when the card has no rates for the zone at all.
 */
export function expectedReturnCharge(card: RateCard, zone: string, weightKg: number): number | undefined {
  const zoneRates = rateCardZone(card, zone);
  if (!zoneRates) return undefined;
  return deliveryChargeFor(zoneRates.returnTier ?? zoneRates.tier, weightKg);
}

/**
 * Works out what a courier should charge in total for one parcel: delivery charge by zone and
 * weight, plus the COD charge on the amount collected. Returns `undefined` when the card has no
 * rates for the given zone, rather than guessing at a default.
 */
export function expectedCharges(
  card: RateCard,
  zone: string,
  weightKg: number,
  codAmount: number,
): ExpectedCharges | undefined {
  const zoneRates = rateCardZone(card, zone);
  if (!zoneRates) return undefined;

  const deliveryCharge = deliveryChargeFor(zoneRates.tier, weightKg);
  const codCharge = codChargeFor(card, codAmount);
  return { deliveryCharge, codCharge, total: roundTaka(deliveryCharge + codCharge) };
}
