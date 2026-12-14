# Hisab · হিসাব

**Reconcile courier cash-on-delivery payouts against your orders — built for Bangladeshi online sellers.**

> 🚧 In active development. Follow progress in [ROADMAP.md](./ROADMAP.md) and [CHANGELOG.md](./CHANGELOG.md).

![Hisab demo: loading sample data and reviewing the reconciliation results](./public/screenshots/demo.gif)

## The problem

Most online shops in Bangladesh sell on cash on delivery through couriers such as Steadfast, Pathao and RedX.
The courier collects the cash, deducts delivery and COD charges, and pays the shop days later in bulk.

Checking those payouts is done by hand in spreadsheets: which orders were paid, which are still owed,
which were returned, and whether the charges were right. It takes hours every week, and money slips through.

## What Hisab does

Upload your order list and the courier's payout report. Hisab matches them and tells you:

| Status | Meaning |
| --- | --- |
| **Paid** | Collected in full and paid out correctly |
| **Short paid** | Paid less than collected minus charges — the gap is shown |
| **Unpaid** | Delivered, but no money paid out yet |
| **Partial** | The customer paid only part of the COD amount |
| **Returned** | Not delivered; only the return charge applies |
| **Pending** | No payout line yet |
| **Over paid** | Paid more than expected |

…plus the total still owed to you, and payout lines that match none of your orders.

Matching is forgiving of real-world data: order ids in any case, Bangla digits (`১২৫০`),
amounts like `৳1,250` or `Tk. 1250.50`, and phone numbers in any format (`+880 1712-345678`, `01712345678`).

## Screenshots

| Landing page | Results, with dark mode |
| --- | --- |
| ![Landing page explaining the problem and the three-step flow](./public/screenshots/01-landing.png) | ![Reconciliation results in dark mode: summary cards and a status-filterable table](./public/screenshots/03-dark-results.png) |

| Results (light mode) | বাংলা ইন্টারফেস |
| --- | --- |
| ![Reconciliation results in light mode](./public/screenshots/02-results.png) | ![Same results screen with the Bangla interface toggle on](./public/screenshots/04-bangla-results.png) |

## Privacy

Hisab runs entirely in your browser. Your order and customer data is never uploaded to a server.
The running app serves a full Privacy Policy and Terms of Service at `/privacy` and `/terms`
(linked from the footer on every page).

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · Vitest · PapaParse

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
npm run lint
npm run build
```

The reconciliation engine lives in [`src/lib/reconcile`](./src/lib/reconcile) and has no UI dependencies.

## License

MIT
