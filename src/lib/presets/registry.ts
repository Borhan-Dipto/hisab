import type { CourierPreset } from "./types";
import { STEADFAST_PRESET } from "./steadfast";
import { PATHAO_PRESET } from "./pathao";

/** Every courier preset `detectPreset` checks a payout CSV's headers against, in this order. */
export const COURIER_PRESETS: readonly CourierPreset[] = [STEADFAST_PRESET, PATHAO_PRESET];
