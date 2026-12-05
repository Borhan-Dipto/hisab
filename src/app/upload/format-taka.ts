/** Formats a taka amount for display: thousands separators, a leading ৳, and a minus sign before the symbol for a negative amount (−৳60, not ৳-60). */
export function formatTaka(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const abs = Math.abs(rounded).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return rounded < 0 ? `−৳${abs}` : `৳${abs}`;
}
