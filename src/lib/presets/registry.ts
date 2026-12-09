import type { CourierPreset } from "./types";
import { STEADFAST_PRESET } from "./steadfast";
import { PATHAO_PRESET } from "./pathao";
import { REDX_PRESET } from "./redx";
import { PAPERFLY_PRESET } from "./paperfly";

/** Every courier preset `detectPreset` checks a payout CSV's headers against, in this order. */
export const COURIER_PRESETS: readonly CourierPreset[] = [
  STEADFAST_PRESET,
  PATHAO_PRESET,
  REDX_PRESET,
  PAPERFLY_PRESET,
];
