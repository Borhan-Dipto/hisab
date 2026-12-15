# Changelog

## 2026-12-15
- Pricing page (`/pricing`), linked from the footer: a Free plan describing exactly what Hisab
  already does today (one shop, unlimited uploads, the full reconciliation engine, all four
  courier presets, CSV export, printable reports, Bangla/English and dark mode — no account
  needed), and a "Shop" plan marked **coming soon** for signed-in accounts with saved mappings,
  multi-courier/multi-period history, and re-exportable past reports. The proposed ৳499/month
  price and the plan's features come from `portfolio-strategy.md`'s Phase 5 checklist and are
  flagged on the page itself as a proposed starting price, not one Borhan has confirmed. No
  sign-up form or payment link is shown, since accounts and billing don't exist yet — the page
  points to the GitHub issues page for real interest instead of implying a feature that isn't
  there. No `src/lib` change, so no new unit tests; checked with a real headless-browser run
  against the production build: no horizontal scroll at 375px in light or dark theme, zero
  console errors, the new footer link is reachable by keyboard (Tab) from the home page, and
  clicking it navigates to `/pricing` correctly. Lint, typecheck, test (251/251) and build all
  passed.

## 2026-12-14
- Terms of Service and Privacy Policy pages (`/terms`, `/privacy`), linked from a new footer on
  every page: plain-language terms covering what Hisab is, the "no warranty — check the numbers
  yourself" disclaimer for the still-unverified courier presets, acceptable use, and liability;
  and a privacy policy stating plainly that order and payout data never leaves your browser (no
  server to send it to), what the app does keep in `localStorage` (remembered column mappings,
  language/theme choice), and that there are no accounts, tracking scripts or cookies yet. Both
  pages flag themselves as plain-language text that hasn't been reviewed by a lawyer and should
  be before Hisab starts handling accounts or payments. No `src/lib` change, so no new unit
  tests; checked with a real headless-browser run against the production build: both pages and
  the updated home page have no horizontal scroll at 375px in light or dark theme, no console
  errors, the footer's Privacy/Terms links are reachable by keyboard (Tab) from the home page,
  and clicking through home → Privacy → home → Terms → Privacy all navigated correctly. Lint,
  typecheck, test (251/251) and build all passed.

## 2026-12-12
- End-to-end test of the full upload → results flow: a real Playwright suite (`e2e/`) now runs
  the thing every previous changelog entry's "checked with a real headless-browser run" note was
  doing by hand — against an actual production build (`next build && next start`), not dev mode.
  Covers: loading the "Try with sample data" button and confirming both mapping panels auto-match
  every required column, the results table rendering one row per sample order (8/8) with a real
  "Returned" status on the one sample order whose payout line says so, the "Still owed" summary
  card showing a real ৳ amount, the free-text search narrowing and clearing correctly, the "Export
  CSV" button producing a real downloaded file containing the expected order IDs, the "Print
  report" dialog opening and closing, the Bangla/English toggle switching the whole interface
  (header and "Results"/"ফলাফল" heading both) without losing the loaded data, and no horizontal
  scroll at a 375px mobile width. `@playwright/test` is pinned to 1.63.0 to match the Chromium
  build already available in this environment rather than the latest release, which expects a
  newer browser build not present here. New `playwright.config.ts` builds and starts the app on
  port 4173 for the test run (reusing an existing build when `CI` is set, so the GitHub Actions
  job's own `npm run build` step isn't redone); new `vitest.config.ts` excludes `e2e/` from
  Vitest's own run, since its default include pattern otherwise picks up Playwright's `*.spec.ts`
  files and tries to run them as Vitest tests. CI now installs Chromium
  (`playwright install --with-deps chromium`) and runs `npm run test:e2e` as its last step. No
  `src/lib` change, so no new unit tests; the engine's own 251 unit tests, lint, typecheck and
  `next build` all still pass, and the full Playwright suite (5 tests) passes against the real
  production build.

## 2026-12-11
- Screenshots and a short demo GIF in the README: four screenshots (the landing page; the
  reconciliation results with summary cards and the status-filterable table, in light mode, dark
  mode, and with the Bangla interface toggle on) plus a short animated GIF of the actual flow —
  landing page, clicking "Try with sample data", scrolling through the auto-filled column mapping,
  and the results table populating with all eight possible statuses. Captured against the real
  production build (`next build && next start`) with Playwright at a real 1280×900 (screenshots,
  2x scale) and 1100×720 (recording) viewport — no mockups or hand-edited images — and saved to
  `public/screenshots/`. No `src/lib` or app code changed, so no new unit tests; verified by
  re-reading the generated images and sample GIF frames to confirm they show the real app, not a
  placeholder.

## 2026-12-10
- Landing section explaining the problem and the three-step flow: the homepage now opens with a
  short "The problem" explainer (couriers settle COD payouts in their own format, and shops rarely
  have time to check it against their own order book by hand, so shortfalls and return-charge
  disputes go unnoticed) followed by a three-step "How it works" card row — upload two CSVs, check
  the column mapping, see what's still owed — and a one-line privacy note that nothing leaves the
  browser, before the existing sample-data banner and upload dropzones. New `landing-section.tsx`
  takes `locale` as a prop (matching the pattern already used by `SummaryCards`/`MappingForm`) and
  reuses the same `STRINGS` dictionary, so it switches between English and Bangla with the existing
  toggle; plain semantic markup only (headings, paragraphs, an ordered list for the steps), so it
  needs no extra keyboard handling. No `src/lib` change, so no new unit tests this time — checked
  instead with a real headless-browser run against the production build in both English and Bangla
  and in both light and dark theme: the problem heading and all three steps render with correct
  text in each language, no console errors, and `document.documentElement.scrollWidth` stays at
  375px (no horizontal scroll) in every combination. Lint, typecheck, test (251/251) and build all
  passed.

## 2026-12-09
- Paperfly payout report preset (**unverified**): a payout CSV whose columns match Paperfly's
  guessed header text — "Merchant Order Reference", "Tracking Number", "Customer Phone", "Status",
  "Cash Collected", "Delivery Charge", "COD Charge", "Payable" — is now auto-recognised and mapped
  the same way the Steadfast, Pathao and RedX presets work, with the same "unverified, please
  confirm against a real export" banner. Paperfly has no public API reference, so this preset is
  built instead from two third-party integration packages that wrap Paperfly's actual order API in
  code: `custPhone` (documented there as "customer phone number") and `tracking_number` (the
  literal key Paperfly's own order-creation response returns, so it fills the consignment-id role
  the way RedX's `tracking_id` does) are confirmed Paperfly field names; the merchant's own order
  reference is a confirmed field too, but only as the abbreviated `merOrderRef`, so "Merchant Order
  Reference" is a guess at the fuller report-style spelling rather than a confirmed header; the
  remaining fields (status, collected, delivery/COD charge, payable) follow common Bangladeshi
  courier-report wording, same unconfirmed-field approach the other three presets already take.
  Registered in `src/lib/presets/registry.ts` (now four couriers, tried in order) and exported from
  `index.ts`. Added tests: Paperfly's own exact-header match, case/punctuation-insensitivity, no
  substring matching, refusing a RedX-worded file, refusing on too-thin a match, and specifically
  that a genuinely Paperfly-shaped file still resolves to "paperfly" rather than being shadowed by
  the header text it shares with the other three presets. 15 new unit tests; full suite 251/251.
  Lint, typecheck, test and build all passed. Checked with a real headless-browser run against the
  production build: a synthetic Paperfly-shaped orders+payout CSV pair showed the "Detected:
  Paperfly" banner and auto-filled all 8 mapping fields correctly; a Steadfast-shaped payout file
  still showed the Steadfast banner (no false-positive Paperfly match); no console errors; no
  horizontal scroll at 375px. Phase 3 now has one item left unchecked: verifying all four presets
  against real exports and removing the "unverified" flag.

## 2026-12-08
- RedX payout report preset (**unverified**): a payout CSV whose columns match RedX's known
  header text — "Merchant Invoice ID", "Tracking ID", "Customer Phone", "Status", "Cash Collection
  Amount", "Delivery Charge", "COD Charge", "Payable" — is now auto-recognised and mapped the same
  way the Steadfast and Pathao presets work, with the same "unverified, please confirm against a
  real export" banner. Four of these header names are confirmed from RedX's own published
  parcel-creation/tracking API (`merchant_invoice_id` / `invoice_number`, `customer_phone`,
  `tracking_id`, and `status`) — note RedX's own wording is "customer", not "recipient" the way
  Steadfast/Pathao phrase it, and RedX has no separately-documented consignment id, so `tracking_id`
  fills that role here instead; the collected/charge/payable header text follows common Bangladeshi
  courier-report wording, same as the already-unverified fields on the other two presets. The
  shared preset list (`src/lib/presets/registry.ts`) now holds all three couriers, tried in order,
  with tests confirming RedX detects on its own header text, is case/punctuation-insensitive,
  never matches by substring, and that a genuinely RedX-shaped file still resolves to RedX rather
  than being shadowed by the header text it shares with Steadfast/Pathao (and vice versa). Checked
  with a real headless-browser run against the production build: a synthetic RedX-shaped orders +
  payout CSV pair showed the "Detected: RedX" banner and auto-filled all 8 mapping fields
  correctly; an unrelated courier-shaped payout file showed no false-positive banner; no console
  errors; no horizontal scroll at 375px.

## 2026-12-07
- Pathao payout report preset (**unverified**): a payout CSV whose columns match Pathao's known
  header text — "Merchant Order ID", "Consignment ID", "Recipient Phone", "Order Status", "Amount
  Collected", "Delivery Fee", "COD Charge", "Payable" — is now auto-recognised and mapped the same
  way Steadfast's preset works, with the same "unverified, please confirm against a real export"
  banner. Four of these header names are confirmed from Pathao's own published order API
  (`merchant_order_id`, `consignment_id`, `recipient_phone`, and the order-status field); the
  collected/charge/payable header text follows common Bangladeshi courier-report wording, same as
  Steadfast's unconfirmed fields — flagged as such in the code, not presented as verified. The
  shared preset list (`src/lib/presets/registry.ts`) now holds both couriers, tried in order, with
  tests confirming Pathao detects on its own header text, is case/punctuation-insensitive, never
  matches by substring, and that a Steadfast-shaped file still resolves to Steadfast rather than
  being shadowed by the fields the two presets happen to share. Checked with a real headless-browser
  run against the production build: a synthetic Pathao-shaped payout CSV showed the detection
  banner, filled in all 8 columns correctly, and reconciled to the right "still owed" figure; the
  built-in sample data (which isn't shaped like any preset) still shows no detection banner; no
  console errors; no horizontal scroll at 375px.

## 2026-12-06
- Steadfast payout report preset (**unverified**): when a payout CSV's columns match Steadfast's
  known header text — "Invoice", "Consignment ID", "Recipient Phone", "Status", "COD Amount",
  "Delivery Charge", "COD Charge", "Payable" — hisab now recognises it as a Steadfast export and
  fills in the whole column mapping automatically, instead of relying on the generic guesser, with
  a banner saying it's unverified and to double-check the mapping against a real export. New
  `src/lib/presets` holds the preset data and the matching logic: a preset only "detects" when all
  three fields the engine actually requires (status, collected amount, paid amount) are found *and*
  at least five of its eight known fields match, exactly (not a loose substring match like the
  generic guesser's fallback pass) — a deliberately higher bar than guessing, so a coincidental
  overlap with some other courier's file can't masquerade as "this is Steadfast". A previously
  corrected mapping for this exact file shape (see "remember column mappings" below) still takes
  priority over a preset, and a file that doesn't match any preset falls back to the existing
  guesser exactly as before. Four of the eight header guesses (Invoice, Consignment ID, Recipient
  Phone, Status) come from Steadfast's own published order API field names; the remaining four
  (the two charge columns and "Payable") are common courier-report wording, not anything
  Steadfast-specific confirmed yet — flagged unverified in both the code and the on-screen banner
  until checked against a real export, per `ROADMAP.md`'s rule for this phase. 10 new unit tests.
  Checked with a real headless-browser run: uploading a Steadfast-shaped payout CSV showed the
  detection banner and auto-filled all eight mapped columns correctly; uploading a differently-worded
  courier file showed no banner and fell back to the normal guess/manual-mapping flow as before; no
  console errors; re-confirmed no horizontal scroll at 375px. Lint/typecheck/test (231/231)/build
  passed.

## 2026-12-05
- Handle large files smoothly: parsing an uploaded CSV (the order list or the courier's payout
  report) now runs in a Web Worker instead of on the main thread, so a big export no longer
  freezes the page while it's being read. Falls back to parsing directly if Workers aren't
  available. Checked with a real headless-browser run: uploaded a synthetic 50,000-row CSV and
  confirmed the browser kept rendering frames throughout (max gap between animation frames ~40ms,
  nowhere near a freeze) while the file still read correctly ("50,000 rows"); also confirmed via
  an instrumented `Worker` constructor that the real browser path genuinely uses a worker, not
  just the fallback. 6 new/updated unit tests, including a 20,000-row parse and both the
  worker-success and worker-error-falls-back-to-direct-parse paths. Lint/typecheck/test
  (221/221)/build passed.
- Accessibility pass (keyboard, focus, contrast, screen-reader labels): a "Skip to upload" link appears on the very first Tab press and jumps past the header's two toggle groups straight to the sample-data/upload section, now that the header has grown to five buttons. Every button, `<select>` and text input across the app gets a consistent, clearly-visible keyboard-focus outline (`focus-ring.ts`'s shared `FOCUS_RING` classes) instead of relying on whatever the browser's own default happened to render — caught and fixed a real Tailwind v4 trap while building this: pairing `outline-none` with `focus-visible:outline-*` looks like the standard pattern, but `outline-none` sets a *shared* `--tw-outline-style` CSS variable to `none` on the element, which isn't scoped to the focus state, so the "visible" classes' width and color applied while `outline-style` silently stayed `none` — nothing ever actually rendered. Dropped `outline-none` from the shared classes (confirmed via a real browser's computed styles, both before and after the fix, screenshotted in both light and dark theme) rather than papering over it. The printable report is now a proper modal dialog for assistive tech (`role="dialog"`, `aria-modal`, `aria-labelledby` pointing at its own heading): the rest of the app is marked `inert` while it's open (so a keyboard or screen-reader user can no longer tab into the dropzones/buttons hidden behind it — a real, demonstrated gap: a background button could still be focused before this), focus moves into the report automatically on open and back to the "Print report" button on close, and Escape now closes it too. Also ran a WCAG contrast audit (proper relative-luminance math, not eyeballing) across every secondary-text/background pairing used in both themes — all already passed AA (4.5:1+ for normal text), so no color changes were needed; the numbers are in this commit's description for the record. Checked with a real headless-browser run: the skip link's reveal-on-focus, the dialog's ARIA attributes and heading association, automatic focus-on-open and focus-on-close, `inert` actually blocking focus on a background button, 15 Tabs in a row never escaping the dialog, Escape closing it; re-confirmed the focus ring is genuinely visible (computed `outline-style: solid`, not `none`) in both light and dark theme via screenshots; re-confirmed no horizontal-scroll or dark-mode regressions. Lint/typecheck/test (218/218)/build passed.
- Dark mode: a Light/Dark/System toggle next to the language switch now lets the owner pick the app's appearance explicitly, instead of it only ever following the OS/browser's `prefers-color-scheme`. Tailwind's `dark:` variant is switched from its media-query default to a class strategy (`@custom-variant dark (&:where(.dark, .dark *));` in `globals.css`), driven by a `dark` class on `<html>` that `use-theme.ts` keeps in sync with the resolved choice — "System" still tracks the live OS preference (reacting immediately if it changes while the page is open), but "Light" or "Dark" now genuinely overrides it either way. The choice persists in `localStorage` (`theme-store.ts`, 6 new unit tests mirroring the existing locale-store pattern) and a small inline script in `layout.tsx`'s `<head>` applies it before React hydrates, so there's no flash of the wrong theme on load. The printable report (added earlier today) deliberately keeps its fixed light theme regardless of this toggle, since a printed page shouldn't follow "dark mode" either way. Checked with a real headless-browser run across four separate browser contexts: a light-OS context (toggling Dark applied it immediately, including the base page background; it survived a reload; switching back to Light, then System, resolved correctly) and a dark-OS context (defaulted to dark automatically with nothing stored yet, and explicitly picking Light correctly overrode the OS preference); re-checked the toggle and labels in Bangla; re-confirmed the printable report stays white even with the app in dark mode; re-confirmed no horizontal scroll at 375px with both toggle groups in the header. Lint/typecheck/test (218/218)/build passed.
- Printable report for a payout period: a new "Print report" button next to the results opens a dedicated full-page report — the summary totals, an editable payout-period label, and every order from the run (not just whatever the on-screen status filter happens to show), laid out for printing or "Save as PDF". The period label is pre-filled automatically from whatever order/payout dates the data actually carries (`src/app/upload/payout-period.ts`'s `inferPayoutPeriod`, 7 new unit tests covering no dates, a single date, and a range spanning both `order.date` and `line.paidOn`), but stays a plain text input so the owner can retype it to whatever they'd actually hand a courier or keeper of records ("1–15 December 2026", say). The report (`printable-report.tsx`) is deliberately a fixed light theme regardless of the system's dark-mode preference — a printed page ignoring "dark mode" is correct, not a bug — and its on-screen-only controls (the period input, Print/Close buttons) are marked `print:hidden` while the rest of the app is marked `print:hidden` for as long as the report is open, so only the report itself ends up on paper. Checked with a real headless-browser run: opened the report against the sample data and confirmed the period pre-filled to the correct inferred range, all 8 sample orders appeared (not a filtered subset), the label could be edited by hand, emulating print media hid the controls while keeping the report content visible and hid the normal results table behind it, and closing returned to the normal view; re-checked in Bangla (title, "generated on" line, a status cell, the close button all switched language); re-confirmed no horizontal scroll at 375px with the report open. Lint/typecheck/test (212/212)/build passed.
- Bangla / English interface toggle: a pill switch at the top of the page (persisted in `localStorage`, so it's remembered across visits) now switches the whole app — the heading and intro, the sample-data banner, both dropzones, the column-mapping screen (including every field label), the results table (status filter, search, column headers, status badges, export button, "showing X of Y"), the summary cards, and the order-detail panel's full plain-language explanation — between English and Bangla. New `src/app/upload/i18n.ts` holds the dictionary as a `Record<Locale, UiStrings>` against one shared TypeScript interface, so a locale missing a key is a compile error rather than a silent blank in the UI — no separate "do the two locales match" test can fall out of sync with the real dictionary that way. `field-labels.ts` and `status-labels.ts` gained locale-keyed versions of their label maps (keeping the old English-only exports too, since the exported CSV's column headers and the `export-csv.ts` tests deliberately stay English — the CSV is a data-interchange format, not "the interface"). `describe-result.ts` now takes a `locale` parameter alongside the result it explains. Two things are deliberately out of scope for this pass, called out in `i18n.ts`'s own comment: the browser tab's `<title>`, and the handful of narrow technical column-mapping error messages from `src/lib/mapping/apply.ts` ("X is mapped to a column that doesn't exist") — edge-case troubleshooting text a shop owner rarely sees, left in English rather than threading a locale through an already-tested pure `src/lib` function. Numbers stay in standard digits in both locales (not converted to Bangla numerals), matching common practice in Bangladeshi software. The locale itself is read via `useSyncExternalStore` (`use-locale.ts`) rather than `useState` + `useEffect`, both to satisfy the stricter `react-hooks/set-state-in-effect` lint rule that flagged the more obvious approach and because it's the textbook-correct tool for a value that lives outside React and isn't available during server-side rendering. 25 new unit tests (the i18n dictionary's own sanity/pluralisation checks, the locale-storage round-trip, and Bangla-language assertions added to `describe-result.test.ts`). Checked with a real headless-browser run: toggled to Bangla and confirmed the heading, sample-data button, mapping screen, results heading, summary card labels, a status badge and the full order-detail explanation all switched language with figures matching the hand-calculated sample-data example; confirmed the choice survives a full page reload and switching back to English works; re-confirmed no horizontal scroll at 375px with the new header row. Lint/typecheck/test (202/202)/build passed.
- Remember column mappings per courier: once a shop owner has corrected the guessed mapping for a file, hisab now remembers it in the browser (`localStorage`) and restores it automatically the next time a file with the exact same set of column headers is uploaded — so re-mapping the same courier's export every single day is no longer necessary, only the first time. Keyed by a signature of the header set (cleaned, lower-cased, order-independent, so a courier reordering their export's columns doesn't lose the match) rather than any "courier name" field, since the engine has no such concept; orders and payout mappings are remembered separately, and a remembered column that's disappeared from a later file is dropped rather than left dangling. New `src/lib/mapping/storage.ts` (11 unit tests, using a plain in-memory fake of the two `Storage` methods it needs so the logic is tested without a real browser) holds the pure signature/remember/recall logic; a thin `browser-mapping-store.ts` wraps real `localStorage`, falling back to a silent no-op when it's unavailable (server-side rendering, a private-browsing mode that throws on use) since remembering a mapping is a convenience, never something that should break an upload. Checked with a real headless-browser run: left a field deliberately unmapped by the guesser, corrected it by hand, uploaded a brand-new file with the identical header shape, and watched the correction come back automatically (not re-guessed as blank) — and confirmed a different header shape in a fresh browser context is unaffected, so one courier's remembered mapping can't leak into another's. Lint/typecheck/test (184/184)/build passed.
- Sample dataset + "try with sample data": a dashed-border panel above the upload dropzones now offers a "Try with sample data" button (loads a made-up shop's orders and payout report straight into the app, same code path as a real upload, so the column-mapping guesses and the results table populate immediately) plus two "Download sample ...csv" buttons so a visitor can see hisab's expected file format before preparing their own export. The sample data (`sample-data.ts`) is a hand-built 8-order set deliberately covering all seven result statuses the engine can produce (paid — twice, once matched by order id and once by consignment id — short paid, over paid, unpaid, returned, partial, pending) plus a Bangla customer name, so the demo actually shows the whole app working rather than one trivial row. 4 new unit tests run the sample CSVs through the real parse-guess-reconcile pipeline and check the hand-calculated statuses and outstanding total. While checking this at 375px width, found and fixed a pre-existing bug (not introduced today, reproduced with a plain file upload too): the results table's screen-reader-only "Show details" label inside each row, combined with the table's deliberate `min-w-[640px]` scroll-within-its-own-box sizing, was escaping its container's clipping and pushing the whole *page* into a horizontal scroll on narrow screens, even though the table itself appeared to behave — `document.documentElement.scrollWidth` (the actual page-scroll check, not just the table's own box) is now 375px as it should be. Fixed with `min-w-0` down the flex-column chain (the table's wrapping `overflow-x-auto` div wasn't shrinking because of the classic flexbox min-width:auto gotcha) and `position: relative` on that same div so an absolutely-positioned screen-reader label's containing block stays inside the scroll box instead of the whole document. Checked with a real headless-browser run: sample data loads all 8 rows with the mapping screen and results table both appearing, both sample-file downloads match the dataset exactly, the keyboard-only detail-toggle and the CSV export from earlier today still work unchanged, and `document.documentElement.scrollWidth` now equals the viewport width at 375px with real uploaded data (previously 645px).
- Export results to CSV: the results screen now has an "Export CSV" button next to the row count, downloading the orders currently shown (respecting the active status filter and search, not just the unfiltered full set) as a CSV file — order ID, customer, phone, consignment ID, status, match method, and the five money columns, raw numbers rather than taka-formatted so the file can be summed or filtered further in a spreadsheet. A UTF-8 BOM is prepended so Excel renders Bangla customer names correctly instead of guessing the wrong encoding, and the filename encodes the active filter and date (e.g. `hisab-results-short_paid-2026-12-05.csv`) so a shop owner chasing unpaid orders gets a file that says what it is. New `export-csv.ts` (6 unit tests) builds the CSV; the status and match-method label maps that `results-table.tsx` already had were pulled into a shared `status-labels.ts` so the on-screen labels and the exported ones can't drift apart. Checked with a real headless-browser run: exporting with no filter produced both orders with hand-verified numbers and intact Bangla text, and filtering to "Short paid" first and exporting again produced a one-row file containing only that order, named accordingly.
- Order detail panel: each row in the results table now has a toggle that expands a plain-English breakdown of its numbers — how the order was matched (order ID, consignment ID, or phone+amount), what was collected, how the fees split between delivery and COD charge, how the expected payout was worked out, what was actually paid, and whether that's a shortfall, an overpayment, or paid in full. Built as a native button with `aria-expanded`/`aria-controls` rather than a modal, so it's operable with Enter or Space from the keyboard with no focus-trap to get wrong — checked with a real headless-browser run doing exactly that (keyboard-only open and close) and confirming the explanation text matched a hand-calculated example. New `describe-result.ts` (7 unit tests) builds the explanation from a reconciliation result.
- Summary cards: the results section now opens with five headline numbers — billed (COD), collected, courier fees, paid out, and still owed (highlighted) — before the full table, so a shop owner sees the bottom line without reading every row. Extracted the taka-formatting helper the results table already had into its own `format-taka.ts` so both share it, with 4 new unit tests. Checked with a real headless-browser run: the five numbers matched a hand-calculated example exactly, and the cards reflow to two columns with no horizontal scroll at 375px.
- Results table: once both mappings are complete, the upload screen now actually reconciles the two files and shows the outcome — a one-line "you are still owed ৳X across N orders" summary, a warning when rows were dropped for a data problem or a payout line matched no order, and a full results table with a status badge (Paid, Short paid, Unpaid, Returned, etc), the collected/fee/expected/paid amounts and the difference, negative ones in red. A status dropdown (with a live count per status) and a free-text search across order ID, phone, consignment ID and customer name narrow a long list down to what actually needs attention. New `src/app/upload/build-reconciliation.ts` wires the existing (already-tested) validation and reconciliation logic together for the UI — 3 new unit tests. Checked with a real headless-browser run on 20 synthetic orders: status filter and search both narrowed the table correctly (including a no-results state), the computed amounts matched hand-calculated figures, and the table scrolls within its own box on a 375px-wide screen instead of pushing the whole page sideways.
- Column mapping screen: once both CSVs are in, the upload screen now guesses how each file's own columns map to the fields the engine needs (reusing the English/Bangla header guessing from Phase 1) and shows it as a plain, editable form — one `<select>` per field, pre-filled with the guess, so a shop owner just has to check and fix anything that's wrong instead of mapping everything by hand. Required fields are marked, and a field that's still unmapped (or mapped to a column that no longer exists) shows a plain-English reason right there. Checked with a real headless-browser run: the guesses came out correct for differently-worded headers ("Invoice" → Order ID, "Collected Amount" → Collected amount, etc), unmapping a required field immediately showed the validation message, and the two-column layout stacks cleanly with no horizontal scroll at 375px wide. Built entirely from native `<select>` elements, so it's keyboard- and screen-reader-operable with no custom widget code. No new `src/lib` changes, so no new unit tests this time — the mapping logic itself (guessing, validating) already has coverage from Phase 1; the results table is next.
- Upload screen: the homepage now has a real upload step instead of a placeholder — two drop zones, one for the shop's own orders CSV and one for the courier's payout CSV. Drag-and-drop or click to choose a file; everything is read and parsed in the browser, nothing is sent anywhere. Each file reports its row count immediately, and a malformed file (bad delimiter, wrong column count, etc) is flagged right there instead of failing silently later. Built as a plain file input wrapped in its label (`src/app/upload/file-dropzone.tsx`), so Tab, Enter/Space and screen readers all work without extra handling; drag-and-drop is layered on top for mouse/touch. Checked with a real headless-browser run: no horizontal scroll at 375px wide, the two file inputs are reachable by Tab in document order, and both a clean and a malformed CSV produce the right on-screen feedback. The CSV-reading step itself (`readCsvFile`, `src/lib/csv`) has 3 new unit tests; the screen's own column-mapping step is next.
- Return-charge checks (`src/lib/returncharge`): two checks specific to returned parcels — a returned line shouldn't carry a COD charge at all (nothing was collected from the customer to take a percentage of), and its return fee shouldn't exceed what the rate card says a return in that zone and weight should cost (ratecard's `ZoneRates` can now set a `returnTier` separate from the forward delivery tier, since some couriers charge a different fee for returns; it falls back to the normal delivery tier when a zone doesn't set one). Cancelled orders are left out — they never shipped, so a return fee doesn't apply. 9 new unit tests, plus 3 more for the rate card's new `expectedReturnCharge`. This completes Phase 1 of the roadmap — the reconciliation engine itself is now feature-complete; Phase 2 (the actual app) is next.
- Overcharge detection (`src/lib/overcharge`): compares what a courier actually charged a payout line (delivery charge plus COD charge) against what the rate card says it should have cost for that parcel's zone and weight, and flags the ones charged more than a small tolerance over. Looks up each order's zone and weight by normalised order id — that data usually lives in the shop's own order records, not the courier's report — and skips anything still pending or with no known zone the rate card covers, rather than guessing. Sorted worst overcharge first. 9 new unit tests.
- Courier rate card model (`src/lib/ratecard`): a reusable model of how a courier charges for delivery — a base charge for the first slice of weight (e.g. the first 1kg) plus a per-kg charge for the rest, rounded up to the next whole kg, kept separately per zone (e.g. inside vs. outside Dhaka) — and a COD collection charge as a percentage of the amount collected, with an optional floor. `expectedCharges()` works out what a parcel should have cost in total for a given zone, weight and COD amount, returning nothing when the card has no rates for that zone rather than guessing. This is groundwork for the next two roadmap items (overcharge and return-charge detection); no specific courier's real numbers are wired in yet — that's Phase 3, and those presets stay flagged **unverified** until checked against a real export. 13 new unit tests.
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
