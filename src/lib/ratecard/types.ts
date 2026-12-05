/** How a courier charges for delivery weight in one zone: a base charge for the first slice of weight, then a per-kg charge for the rest. */
export interface WeightTier {
  /** Weight in kg covered by `baseCharge` before any extra kg charge applies. Must be greater than 0. */
  baseWeightKg: number;
  /** Delivery charge in taka for a parcel at or under `baseWeightKg`. */
  baseCharge: number;
  /** Charge in taka for each kg (or part of a kg, rounded up) beyond `baseWeightKg`. 0 if the courier doesn't charge extra. */
  extraPerKg: number;
}

/** One zone's weight-based delivery rates, e.g. "inside Dhaka" vs "outside Dhaka". */
export interface ZoneRates {
  /** The zone's name as the shop would recognise it, e.g. "inside_dhaka". Matched exactly. */
  zone: string;
  tier: WeightTier;
  /**
   * What this zone charges when a parcel is returned instead of delivered. Many couriers charge
   * the same as a forward delivery, so this defaults to `tier` when omitted; set it only when the
   * courier's return fee genuinely differs (a flat fee, a discount, etc).
   */
  returnTier?: WeightTier;
}

/** A courier's delivery and COD charge structure, used to work out what a payout line should have cost. */
export interface RateCard {
  /** The courier's name, e.g. "Steadfast". Informational only — not matched against anything yet. */
  courier: string;
  zones: ZoneRates[];
  /** COD collection charge as a percentage of the COD amount, e.g. 1 for 1%. */
  codChargePercent: number;
  /** A floor on the COD charge in taka, if the courier enforces one regardless of the percentage. */
  codChargeMin?: number;
}

export interface ExpectedCharges {
  deliveryCharge: number;
  codCharge: number;
  /** `deliveryCharge + codCharge`. */
  total: number;
}
