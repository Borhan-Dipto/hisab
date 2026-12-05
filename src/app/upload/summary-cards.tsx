import type { Summary } from "@/lib/reconcile";
import { formatTaka } from "./format-taka";
import { STRINGS } from "./i18n";
import type { Locale } from "./i18n";

type SummaryAmountField = "codBilled" | "collected" | "fees" | "paid" | "outstanding";

export interface SummaryCardsProps {
  summary: Summary;
  locale: Locale;
}

/** The five headline numbers from a reconciliation run, at a glance before the full table. */
export function SummaryCards({ summary, locale }: SummaryCardsProps) {
  const t = STRINGS[locale];
  const cards: { field: SummaryAmountField; label: string; emphasize?: boolean }[] = [
    { field: "codBilled", label: t.cardBilled },
    { field: "collected", label: t.cardCollected },
    { field: "fees", label: t.cardFees },
    { field: "paid", label: t.cardPaid },
    { field: "outstanding", label: t.cardOutstanding, emphasize: true },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.field}
          className={`rounded-xl border p-4 ${
            card.emphasize
              ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
              : "border-neutral-200 dark:border-neutral-800"
          }`}
        >
          <div className="text-xs text-neutral-500 dark:text-neutral-400">{card.label}</div>
          <div
            className={`mt-1 text-lg font-semibold tabular-nums ${
              card.emphasize ? "text-amber-800 dark:text-amber-300" : ""
            }`}
          >
            {formatTaka(summary[card.field])}
          </div>
        </div>
      ))}
    </div>
  );
}
