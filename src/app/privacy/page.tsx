import type { Metadata } from "next";
import Link from "next/link";
import { FOCUS_RING } from "../upload/focus-ring";

export const metadata: Metadata = {
  title: "Privacy Policy — Hisab",
  description: "What Hisab does and doesn't do with your order and payout data.",
};

const LAST_UPDATED = "14 December 2026";

// Deliberately English-only, like the Terms of Service page — see footer.tsx's comment for why
// the legal pages don't go through the upload screen's Bangla/English toggle.
export default function PrivacyPage() {
  const backLinkClass = `rounded text-sm text-neutral-500 hover:underline dark:text-neutral-400 ${FOCUS_RING}`;
  const headingClass = "text-lg font-semibold text-neutral-900 dark:text-neutral-100";

  return (
    <main className="mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <Link href="/" className={backLinkClass}>
          ← Back to Hisab
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="flex flex-col gap-5 text-neutral-700 dark:text-neutral-300">
        <p>
          Hisab helps Bangladeshi online shops reconcile courier cash-on-delivery (COD) payouts
          against their own order records. This page explains what happens to your data when you
          use it.
        </p>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Your order and payout data never leaves your browser</h2>
          <p>
            The two CSV files you upload — your order list and a courier&apos;s payout report — are
            read and processed entirely on your own device, using your browser&apos;s built-in
            JavaScript. Hisab has no server component to send that data to: there is nothing on
            Borhan Dipto&apos;s side that receives, stores, logs, or gets a copy of your orders,
            your customers&apos; names, phone numbers, addresses, or any amount of money. Closing the
            tab clears it from memory.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>What is stored, and where</h2>
          <p>
            Hisab uses your browser&apos;s own local storage (<code>localStorage</code>), never a
            server, for a small amount of convenience data:
          </p>
          <ul className="list-disc pl-6">
            <li>column mappings you&apos;ve corrected, so a courier&apos;s export doesn&apos;t need re-mapping every time;</li>
            <li>your chosen interface language (English/Bangla) and light/dark theme.</li>
          </ul>
          <p>
            This stays on your device, under your browser&apos;s own control — clearing your browser
            data removes it. It is never transmitted anywhere, including to Borhan Dipto.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>No accounts, no tracking, no cookies</h2>
          <p>
            Hisab does not currently ask you to sign up, log in, or give an email address, and it
            does not use analytics, advertising or tracking scripts, or cookies. If Hisab
            introduces accounts later (to save mapping and run history across visits, as the{" "}
            <a href="https://github.com/Borhan-Dipto/hisab/blob/main/ROADMAP.md" className="underline">
              roadmap
            </a>{" "}
            describes), this policy will be updated first to explain exactly what that involves
            and what data it would then hold.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Changes to this policy</h2>
          <p>
            As Hisab changes — particularly when accounts, saved history, or billing are added —
            this policy will be updated to match, and the &quot;Last updated&quot; date above will
            change with it.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Contact</h2>
          <p>
            Questions about this policy? Open an issue on the{" "}
            <a href="https://github.com/Borhan-Dipto/hisab" className="underline">
              GitHub repository
            </a>
            .
          </p>
        </section>

        <p className="rounded-lg border border-dashed border-neutral-300 p-3 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
          This is a plain-language policy written for Hisab in its current, free, no-signup form.
          It has not been reviewed by a lawyer, and it should be before Hisab starts collecting
          personal data through accounts or handling payments.
        </p>
      </div>
    </main>
  );
}
