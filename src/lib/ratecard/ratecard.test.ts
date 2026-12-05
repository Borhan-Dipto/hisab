import { describe, expect, it } from "vitest";
import { codChargeFor, deliveryChargeFor, expectedCharges, expectedReturnCharge, rateCardZone } from "./ratecard";
import type { RateCard, WeightTier } from "./types";

const insideDhaka: WeightTier = { baseWeightKg: 1, baseCharge: 60, extraPerKg: 15 };

const card: RateCard = {
  courier: "Test Courier",
  zones: [
    { zone: "inside_dhaka", tier: insideDhaka },
    { zone: "outside_dhaka", tier: { baseWeightKg: 1, baseCharge: 110, extraPerKg: 15 } },
    {
      zone: "with_return_fee",
      tier: { baseWeightKg: 1, baseCharge: 60, extraPerKg: 15 },
      returnTier: { baseWeightKg: 1, baseCharge: 30, extraPerKg: 15 },
    },
  ],
  codChargePercent: 1,
  codChargeMin: 10,
};

describe("deliveryChargeFor", () => {
  it("charges just the base rate at or under the base weight", () => {
    expect(deliveryChargeFor(insideDhaka, 1)).toBe(60);
    expect(deliveryChargeFor(insideDhaka, 0.5)).toBe(60);
  });

  it("charges nothing extra for a zero or negative weight", () => {
    expect(deliveryChargeFor(insideDhaka, 0)).toBe(60);
    expect(deliveryChargeFor(insideDhaka, -2)).toBe(60);
  });

  it("charges per whole kg beyond the base weight", () => {
    expect(deliveryChargeFor(insideDhaka, 2)).toBe(75); // 60 + 1*15
    expect(deliveryChargeFor(insideDhaka, 3)).toBe(90); // 60 + 2*15
  });

  it("rounds a part-kg over the base weight up to the next whole kg", () => {
    expect(deliveryChargeFor(insideDhaka, 1.2)).toBe(75); // ceil(0.2) = 1 extra kg
    expect(deliveryChargeFor(insideDhaka, 2.01)).toBe(90); // ceil(1.01) = 2 extra kg
  });

  it("supports a tier with no extra-kg charge", () => {
    const flat: WeightTier = { baseWeightKg: 5, baseCharge: 100, extraPerKg: 0 };
    expect(deliveryChargeFor(flat, 20)).toBe(100);
  });
});

describe("codChargeFor", () => {
  it("charges the percentage of the COD amount", () => {
    expect(codChargeFor({ ...card, codChargeMin: undefined }, 2000)).toBe(20);
  });

  it("raises the charge to the floor when the percentage falls under it", () => {
    expect(codChargeFor(card, 500)).toBe(10); // 1% of 500 = 5, floored to 10
  });

  it("doesn't apply the floor when the percentage already clears it", () => {
    expect(codChargeFor(card, 2000)).toBe(20);
  });

  it("charges nothing, floor included, for a zero or negative COD amount", () => {
    expect(codChargeFor(card, 0)).toBe(0);
    expect(codChargeFor(card, -500)).toBe(0);
  });
});

describe("rateCardZone", () => {
  it("finds a zone by exact name", () => {
    expect(rateCardZone(card, "outside_dhaka")?.tier.baseCharge).toBe(110);
  });

  it("returns undefined for a zone the card doesn't have", () => {
    expect(rateCardZone(card, "chittagong")).toBeUndefined();
  });
});

describe("expectedCharges", () => {
  it("combines the delivery charge and the COD charge", () => {
    expect(expectedCharges(card, "inside_dhaka", 2, 2000)).toEqual({
      deliveryCharge: 75,
      codCharge: 20,
      total: 95,
    });
  });

  it("returns undefined for a zone the card has no rates for", () => {
    expect(expectedCharges(card, "sylhet", 1, 1000)).toBeUndefined();
  });
});

describe("expectedReturnCharge", () => {
  it("falls back to the forward delivery tier when the zone sets no return tier", () => {
    expect(expectedReturnCharge(card, "inside_dhaka", 2)).toBe(75); // same as deliveryChargeFor
  });

  it("uses the zone's own return tier when it has one", () => {
    expect(expectedReturnCharge(card, "with_return_fee", 1)).toBe(30);
    expect(expectedReturnCharge(card, "with_return_fee", 2)).toBe(45); // 30 + 1*15
  });

  it("returns undefined for a zone the card has no rates for", () => {
    expect(expectedReturnCharge(card, "sylhet", 1)).toBeUndefined();
  });
});
