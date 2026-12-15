import Link from "next/link";
import { FOCUS_RING } from "./upload/focus-ring";

/**
 * Site-wide footer linking to the pages a real product needs before launch (Pricing, Terms of
 * Service, Privacy Policy) and to the source repository. Rendered once from the root layout so
 * it appears under every page, including those pages themselves. Deliberately kept in English
 * regardless of the upload screen's Bangla/English toggle — same reasoning as the untranslated
 * pieces documented in `upload/i18n.ts`: this is read once, not the day-to-day interface chrome
 * the toggle exists for, and legal/pricing text shouldn't be machine-paraphrased into a second
 * language here.
 */
export function Footer() {
  const linkClass = `rounded underline-offset-2 hover:underline ${FOCUS_RING}`;

  return (
    <footer className="mx-auto mt-auto w-full max-w-2xl px-6 py-8">
      <nav
        aria-label="Legal and pricing"
        className="flex flex-wrap gap-x-4 gap-y-2 border-t border-neutral-200 pt-6 text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400"
      >
        <Link href="/pricing" className={linkClass}>
          Pricing
        </Link>
        <Link href="/privacy" className={linkClass}>
          Privacy Policy
        </Link>
        <Link href="/terms" className={linkClass}>
          Terms of Service
        </Link>
        <a href="https://github.com/Borhan-Dipto/hisab" className={linkClass}>
          Source on GitHub
        </a>
      </nav>
    </footer>
  );
}
