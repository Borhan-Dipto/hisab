import type { Metadata } from "next";
import Link from "next/link";
import { FOCUS_RING } from "../upload/focus-ring";

export const metadata: Metadata = {
  title: "Pricing — Hisab",
  description: "What Hisab costs today, and what the paid plan is expected to include once accounts and saved history arrive.",
};

const LAST_UPDATED = "15 December 2026";

// English-only, like the Terms of Service and Privacy Policy pages — see footer.tsx's comment
// for why the legal/business pages don't go through the upload screen's Bangla/English toggle.
export default function PricingPage() {
  const backLinkClass = `rounded text-sm text-neutral-500 hover:underline dark:text-neutral-400 ${FOCUS_RING}`;
  const headingClass = "text-lg font-semibold text-neutral-900 dark:text-neutral-100";
  const cardClass = "flex flex-col gap-3 rounded-xl border border-neutral-200 p-5 dark:border-neutral-800";
  const linkClass = `underline ${FOCUS_RING}`;

  return (
    <main className="mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <Link href="/" className={backLinkClass}>
          ← Back to Hisab
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Pricing</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="flex flex-col gap-5 text-neutral-700 dark:text-neutral-300">
        <p>
          Hisab is free to use today, with no sign-up. The table below also shows the paid plan
          we&apos;re building towards once accounts and saved history land — see the{" "}
          <a href="https://github.com/Borhan-Dipto/hisab/blob/main/ROADMAP.md" className={linkClass}>
            roadmap
          </a>{" "}
          for progress. Nothing on this page changes what you can do with Hisab right now.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className={cardClass} aria-labelledby="plan-free-heading">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="plan-free-heading" className={headingClass}>
                Free
              </h2>
              <span className="text-sm text-neutral-500 dark:text-neutral-400">৳0</span>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              Available today — no account, no waiting.
            </p>
            <ul className="flex flex-col gap-2 text-sm">
              <li>✓ One shop, upload as many times as you like</li>
              <li>✓ Full reconciliation engine — duplicate, overdue, overcharge and return-charge checks</li>
              <li>✓ Steadfast, Pathao, RedX and Paperfly presets (unverified)</li>
              <li>✓ CSV export and printable reports</li>
              <li>✓ Bangla/English interface, light/dark theme</li>
              <li className="text-neutral-500 dark:text-neutral-400">
                Column mappings are remembered on this device only — nothing is saved to an account
                yet.
              </li>
            </ul>
          </section>

          <section className={cardClass} aria-labelledby="plan-shop-heading">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="plan-shop-heading" className={headingClass}>
                Shop <span className="font-normal text-neutral-500 dark:text-neutral-400">(coming soon)</span>
              </h2>
              <span className="text-sm text-neutral-500 dark:text-neutral-400">৳499/mo</span>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              For a shop that reconciles more than one courier, or wants its history kept between
              visits.
            </p>
            <ul className="flex flex-col gap-2 text-sm">
              <li>✓ Everything in Free</li>
              <li>✓ Sign in and keep your mappings and run history in your account, not just one browser</li>
              <li>✓ Multiple couriers and payout periods kept as searchable history</li>
              <li>✓ Export any past period&apos;s results again, any time</li>
            </ul>
          </section>
        </div>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>This isn&apos;t live yet</h2>
          <p>
            Accounts, saved history and billing don&apos;t exist in Hisab yet — they&apos;re the next
            items on the{" "}
            <a href="https://github.com/Borhan-Dipto/hisab/blob/main/ROADMAP.md" className={linkClass}>
              roadmap
            </a>
            . Once they do, the plan is to start with manual bKash/Nagad payment and manual
            activation — no card required — and move to an automated gateway later if there&apos;s
            real demand for it. If you&apos;d use the Shop plan, say so on the{" "}
            <a href="https://github.com/Borhan-Dipto/hisab/issues" className={linkClass}>
              GitHub issues
            </a>{" "}
            page — real interest is what decides what gets built next.
          </p>
        </section>

        <p className="rounded-lg border border-dashed border-neutral-300 p-3 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
          The ৳499/month figure above is a proposed starting price, not a figure Borhan has
          confirmed — it may change before the Shop plan actually launches. See the{" "}
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>{" "}
          for how Hisab handles your data today.
        </p>
      </div>
    </main>
  );
}
