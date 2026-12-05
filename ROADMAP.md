# Roadmap

Hisab is built in small, shippable steps — one item per working day. Each item must
leave the app building, linted and fully tested. Tick an item (`- [x]`) in the same
commit that completes it, and add a line to `CHANGELOG.md`.

Rules for every step:
- Real behaviour only: no filler commits, no placeholder features.
- Every change to `src/lib` comes with tests.
- Courier presets are marked **unverified** until checked against a real export.
- "Done" means launched and able to make money, not just feature-complete — see
  Phase 5 below, and the owner's project doc `portfolio-strategy.md` for why.

## Phase 1 — Reconciliation engine
- [x] Core types for orders and courier payout lines
- [x] Bangla digit, taka amount and BD phone normalisation
- [x] `reconcile()` — match by order id, consignment id, then phone + amount
- [x] Summary totals and outstanding amount
- [x] CSV parsing with header auto-detection (`src/lib/csv`)
- [x] Column mapping model: map any CSV header to an `Order` / `PayoutLine` field
- [x] Header guessing for English and Bangla column names (e.g. "Invoice", "ইনভয়েস", "COD Amount")
- [x] Row-level validation with readable errors (bad amount, bad phone, missing id)
- [x] Duplicate detection: same order id twice in orders, or paid twice in payouts
- [x] Overdue detection: delivered but unpaid for more than N days
- [x] Courier rate card model (delivery charge by zone and weight, COD % charge)
- [x] Overcharge detection against the rate card
- [x] Return-charge checks for returned parcels

## Phase 2 — The app
- [x] Upload screen: drop orders CSV and payout CSV
- [x] Column mapping screen with guessed mappings the user can correct
- [x] Results table with status filters and search
- [x] Summary cards: billed, collected, fees, paid, still owed
- [x] Order detail drawer explaining each number
- [x] Export results to CSV
- [x] Download a sample dataset and a "try with sample data" button
- [x] Remember column mappings per courier in the browser
- [x] Bangla / English interface toggle
- [x] Printable report for a payout period
- [x] Dark mode
- [ ] Accessibility pass (keyboard, focus, contrast, screen-reader labels)
- [ ] Handle 20,000+ rows smoothly (parse in a web worker)

## Phase 3 — Courier presets
- [ ] Steadfast payout report preset (**unverified**)
- [ ] Pathao payout report preset (**unverified**)
- [ ] RedX payout report preset (**unverified**)
- [ ] Paperfly payout report preset (**unverified**)
- [ ] Verify each preset against a real export and remove the flag

## Phase 4 — Polish and release
- [ ] Landing section explaining the problem and the three-step flow
- [ ] Screenshots and a short demo GIF in the README
- [ ] End-to-end test of the full upload → results flow
- [ ] Deploy to Vercel and add the live link
- [ ] v1.0.0 release notes

## Phase 5 — Launch: accounts, billing and go-live

A finished engine and a polished UI are not "done" — hisab is meant to be a real
product a shop owner can sign up for and pay for, not a portfolio demo. See the
project's business-strategy doc for the full reasoning; this phase is its
checklist for hisab specifically.

- [ ] User accounts (email magic link or Google sign-in) — saved mappings and
      run history per shop, instead of re-mapping columns on every visit
- [ ] Keep history across multiple couriers and payout periods, not just the
      latest upload
- [ ] Pricing page: a free tier (one shop, manual upload, no saved history) and
      a paid tier (saved presets, multi-courier, full history, PDF/CSV export)
- [ ] Billing: manual bKash/Nagad payment + manual activation to start; move to
      SSLCommerz (bKash/Nagad/Rocket/cards) once there's real paying demand
- [ ] Usage limits enforced per plan (e.g. a free-tier monthly order cap)
- [ ] Terms of Service and Privacy Policy — the app handles real customer order
      data, so this is explicit, not boilerplate
- [ ] Production deploy on a real custom domain
- [ ] Launch bar met: a stranger lands on the page, understands the problem in
      one scroll, can try it free with their own CSV, and can subscribe without
      emailing Borhan to ask how
