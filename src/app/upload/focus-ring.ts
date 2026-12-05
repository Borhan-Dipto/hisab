/**
 * Shared Tailwind classes for a crisp, consistent keyboard-focus indicator, appended to every
 * button/input/select across the app. The browser's own default focus outline already works,
 * but its exact appearance varies by browser and element type; this makes it uniform and
 * reliably visible against both the light and dark theme. Deliberately *not* paired with
 * `outline-none`: in Tailwind v4 `outline-<n>` utilities render via `outline-style:
 * var(--tw-outline-style)`, and `outline-none` sets that shared variable to `none` on the same
 * element — since a CSS custom property isn't scoped to the `:focus-visible` selector that reads
 * it, combining the two left every outline permanently invisible regardless of focus state
 * (caught while verifying this in a real browser: `outline-width`/`outline-color` were applied
 * correctly, but `outline-style` stayed `none`). Applying `focus-visible:outline-*` on its own
 * avoids that trap, and still only shows the ring for keyboard navigation, not every mouse click,
 * matching how modern browsers treat focus rings.
 */
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400";
