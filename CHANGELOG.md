# Changelog

## 2026-12-05
- Overdue detection (`src/lib/overdue`): flags reconciliation results that are still owed money and have been sitting that way too long — a result with nothing paid out (`unpaid`) or less than expected (`short_paid`), where more than a configurable number of days (default 7) have passed since the order's own date. Sorts the most overdue first, so a shop owner can see what to chase first. A result with no usable order date, or a date in the future, is left out rather than guessed at. 15 new unit tests.

## 2026-12-04
- Duplicate detection (`src/lib/dedupe`): flags order ids that show up more than once in the shop's own order list (usually a copy-paste or export mistake), and separately flags order ids that a courier's payout report actually paid out more than once — a real money risk, since the engine would otherwise only match the first payout line and leave the rest sitting in "unmatched lines" without calling out that they're suspicious duplicates. A repeated order id with only one real payment (e.g. a pending row followed by the real payout, or a zeroed-out correction) is not flagged — the risk is two payments, not two mentions. 10 new unit tests.
- Row-level validation (`src/lib/mapping/validate`): turns a mapped CSV row into a real `Order` or `PayoutLine`, with a readable error for anything that doesn't check out — a missing or unusable order id, a COD/collected/paid amount that isn't a number, or a payout status word the engine doesn't recognise (now covers common English and Bangla courier status text: "Complete", "RTS", "ডেলিভারড", etc). A row missing one of those is left out, with the reason reported; a bad phone number, or a missing delivery/COD charge column, doesn't lose the whole row — reconciling can still proceed without them. 20 new unit tests.
- Header guessing (`src/lib/mapping/guess`): auto-fills the column mapping by recognising common English and Bangla header text — "Invoice"/"ইনভয়েস" for order id, "COD Amount"/"টাকা" for the COD amount, courier terms like "Consignment No"/"AWB" for the tracking id, and the payout-report equivalents ("Collected Amount", "Paid Amount", "সংগৃহীত টাকা", etc). Matches case- and punctuation-insensitively, and never assigns one column to two fields, so a shop with a differently-worded export still gets a sensible starting mapping instead of an empty one. 11 new unit tests.

## 2026-12-03
- Column mapping model (`src/lib/mapping`): lets a shop tell Hisab which CSV column supplies each `Order` field (order id, COD amount, phone, customer name, consignment id, date) or `PayoutLine` field (order id, status, collected, delivery charge, COD charge, paid, paid-on date). Applies a mapping to every row, and flags a mapping that leaves a required field unmapped or points at a column that isn't actually in the file. Doesn't yet guess the mapping automatically or parse the mapped values into numbers/dates — that's the next two roadmap steps. 13 unit tests.

## 2026-12-02
- CSV parsing (`src/lib/csv`): reads an orders or payout-report CSV into header-keyed rows. Auto-detects comma, semicolon, tab or pipe delimiters (courier exports vary), strips a UTF-8 BOM and cleans up messy headers (stray whitespace, wrapping quotes). Reports rows with the wrong column count instead of silently misreading them. 14 unit tests.

## 2026-11-08
- Project set up: Next.js 16, TypeScript, Tailwind CSS, Vitest.
- Reconciliation engine: matches orders to courier payout lines by order id, consignment id, or phone + amount.
- Normalisation for Bangla digits, taka amounts ("৳1,250", "১২৫০", "(80)") and Bangladeshi phone numbers.
- Statuses: paid, short paid, over paid, unpaid, returned, partial, pending; summary with the amount still owed.
- 29 unit tests.
