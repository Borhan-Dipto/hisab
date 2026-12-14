import type { Metadata } from "next";
import Link from "next/link";
import { FOCUS_RING } from "../upload/focus-ring";

export const metadata: Metadata = {
  title: "Terms of Service — Hisab",
  description: "The terms for using Hisab, the free browser-based COD payout reconciliation tool.",
};

const LAST_UPDATED = "14 December 2026";

// Deliberately English-only, like the Privacy Policy page — see footer.tsx's comment for why the
// legal pages don't go through the upload screen's Bangla/English toggle.
export default function TermsPage() {
  const backLinkClass = `rounded text-sm text-neutral-500 hover:underline dark:text-neutral-400 ${FOCUS_RING}`;
  const headingClass = "text-lg font-semibold text-neutral-900 dark:text-neutral-100";

  return (
    <main className="mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <Link href="/" className={backLinkClass}>
          ← Back to Hisab
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="flex flex-col gap-5 text-neutral-700 dark:text-neutral-300">
        <p>
          Hisab is a free tool built by Borhan Dipto to help Bangladeshi online shops reconcile
          courier cash-on-delivery (COD) payouts against their own order records. By using Hisab,
          you agree to these terms.
        </p>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>What Hisab is</h2>
          <p>
            Hisab reads two CSV files you give it — your order list and a courier&apos;s payout
            report — and works out which orders were paid, short paid, unpaid, returned, or
            overpaid. Everything runs in your browser; see the{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>{" "}
            for what that means for your data. Hisab does not currently require an account, and
            there is no paid plan yet.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>No warranty — check the numbers yourself</h2>
          <p>
            Hisab is provided &quot;as is&quot;, with no warranty of any kind. It is a calculation aid,
            not a system of record, and it can be wrong — a mis-mapped column, an unusual export,
            or a courier changing their report layout can all produce an incorrect result.
            Courier-specific presets (Steadfast, Pathao, RedX, Paperfly) are marked{" "}
            <strong>unverified</strong> until checked against a real export, and some of their
            fields are best guesses at common report wording rather than confirmed from the
            courier. Always cross-check Hisab&apos;s output against your own records and the
            courier&apos;s statement before relying on it for a financial decision or a dispute with
            a courier.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Acceptable use</h2>
          <p>
            Use Hisab only with your own shop&apos;s order and payout data, or data you&apos;re
            authorised to process. Don&apos;t try to break the site, scrape it at scale, or interfere
            with how other people use it.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Changes</h2>
          <p>
            Hisab is actively being developed — see the{" "}
            <a href="https://github.com/Borhan-Dipto/hisab/blob/main/ROADMAP.md" className="underline">
              roadmap
            </a>{" "}
            for what&apos;s planned, including accounts and paid plans. These terms will be updated
            as the product changes, and the &quot;Last updated&quot; date above will change with them.
            Continuing to use Hisab after an update means you accept the new terms.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Limitation of liability</h2>
          <p>
            To the fullest extent the law allows, Borhan Dipto is not liable for any loss arising
            from your use of Hisab, including losses arising from an incorrect reconciliation
            result.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>Contact</h2>
          <p>
            Questions about these terms? Open an issue on the{" "}
            <a href="https://github.com/Borhan-Dipto/hisab" className="underline">
              GitHub repository
            </a>
            .
          </p>
        </section>

        <p className="rounded-lg border border-dashed border-neutral-300 p-3 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
          This is a plain-language policy written for Hisab in its current, free, no-signup form.
          It has not been reviewed by a lawyer, and it should be before Hisab starts charging for
          subscriptions or collecting personal data through accounts.
        </p>
      </div>
    </main>
  );
}
