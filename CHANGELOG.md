# Changelog

## 2026-12-02
- CSV parsing (`src/lib/csv`): reads an orders or payout-report CSV into header-keyed rows. Auto-detects comma, semicolon, tab or pipe delimiters (courier exports vary), strips a UTF-8 BOM and cleans up messy headers (stray whitespace, wrapping quotes). Reports rows with the wrong column count instead of silently misreading them. 14 unit tests.

## 2026-11-08
- Project set up: Next.js 16, TypeScript, Tailwind CSS, Vitest.
- Reconciliation engine: matches orders to courier payout lines by order id, consignment id, or phone + amount.
- Normalisation for Bangla digits, taka amounts ("৳1,250", "১২৫০", "(80)") and Bangladeshi phone numbers.
- Statuses: paid, short paid, over paid, unpaid, returned, partial, pending; summary with the amount still owed.
- 29 unit tests.
