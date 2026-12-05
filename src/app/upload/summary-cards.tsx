import type { Summary } from "@/lib/reconcile";
import { formatTaka } from "./format-taka";

type SummaryAmountField = "codBilled" | "collected" | "fees" | "paid" | "outstanding";

const CARDS: { field: SummaryAmountField; label: string; emphasize?: boolean }[] = [
  { field: "codBilled", label: "Billed (COD)" },
  { field: "collected", label: "Collected" },
  { field: "fees", label: "Courier fees" },
  { field: "paid", label: "Paid out" },
  { field: "outstanding", label: "Still owed", emphasize: true },
];

export interface SummaryCardsProps {
  summary: Summary;
}

/** The five headline numbers from a reconciliation run, at a glance before the full table. */
export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {CARDS.map((card) => (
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
