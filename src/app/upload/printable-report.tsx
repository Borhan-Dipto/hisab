"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { OrderResult, Summary } from "@/lib/reconcile";
import { FOCUS_RING } from "./focus-ring";
import { formatTaka } from "./format-taka";
import { STRINGS } from "./i18n";
import type { Locale } from "./i18n";
import { formatPayoutPeriod, inferPayoutPeriod } from "./payout-period";
import { STATUS_LABELS_BY_LOCALE } from "./status-labels";

export interface PrintableReportProps {
  /** Every order from the run, unfiltered — a report for the courier or the owner's own records
   * should cover the whole payout period, not whatever the on-screen status filter happens to be
   * set to. */
  results: OrderResult[];
  summary: Summary;
  locale: Locale;
  onClose: () => void;
}

/**
 * A print-friendly, full-page view of a reconciliation run: the summary totals, an editable
 * payout-period label (pre-filled from the order/payout dates in the data when any are present),
 * and every order in a plain table. Opens over the whole screen; everything in it outside the
 * `print:hidden` controls is meant to end up on paper (or a "Save as PDF" print destination), so
 * it's deliberately styled in a fixed light theme rather than following the system dark-mode
 * preference the rest of the app follows — a printed page ignoring "dark mode" is the right
 * default, not a bug.
 */
export function PrintableReport({ results, summary, locale, onClose }: PrintableReportProps) {
  const t = STRINGS[locale];
  const statusLabels = STATUS_LABELS_BY_LOCALE[locale];
  const period = inferPayoutPeriod(results);
  const periodInputId = useId();
  const titleId = useId();
  const periodInputRef = useRef<HTMLInputElement>(null);
  const [periodLabel, setPeriodLabel] = useState(period ? formatPayoutPeriod(period) : "");
  const generatedOn = new Date().toISOString().slice(0, 10);

  // This is the only focusable content once the rest of the app is made `inert` behind it (see
  // upload-workspace.tsx), so move keyboard focus here on open — otherwise it would stay wherever
  // it was (the "Print report" button, now inert) and a screen-reader/keyboard user would have no
  // way back into the page. `onClose` itself already returns focus to that button.
  useEffect(() => {
    periodInputRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 overflow-y-auto bg-white text-neutral-900 print:static print:overflow-visible"
    >
      <div className="mx-auto flex max-w-3xl min-w-0 flex-col gap-6 p-6 print:max-w-none print:p-0">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-4 print:hidden">
          <label htmlFor={periodInputId} className="flex flex-col gap-1 text-sm font-medium">
            {t.printPeriodLabel}
            <input
              id={periodInputId}
              ref={periodInputRef}
              type="text"
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              placeholder={t.printPeriodPlaceholder}
              className={`w-64 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm ${FOCUS_RING}`}
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className={`rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-700 ${FOCUS_RING}`}
            >
              {t.printNow}
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 ${FOCUS_RING}`}
            >
              {t.printClose}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h1 id={titleId} className="text-2xl font-bold">
            {t.printReportTitle}
          </h1>
          {periodLabel && <p className="text-lg text-neutral-700">{periodLabel}</p>}
          <p className="text-sm text-neutral-500">
            {t.printGeneratedOn(generatedOn)} · {t.printOrderCount(results.length)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 print:gap-2">
          {(
            [
              { label: t.cardBilled, value: summary.codBilled, emphasize: false },
              { label: t.cardCollected, value: summary.collected, emphasize: false },
              { label: t.cardFees, value: summary.fees, emphasize: false },
              { label: t.cardPaid, value: summary.paid, emphasize: false },
              { label: t.cardOutstanding, value: summary.outstanding, emphasize: true },
            ] satisfies { label: string; value: number; emphasize: boolean }[]
          ).map((card) => (
            <div
              key={card.label}
              className={`rounded-xl border p-3 print:rounded-none ${
                card.emphasize ? "border-amber-300 bg-amber-50" : "border-neutral-200"
              }`}
            >
              <div className="text-xs text-neutral-500">{card.label}</div>
              <div className={`mt-1 text-lg font-semibold tabular-nums ${card.emphasize ? "text-amber-800" : ""}`}>
                {formatTaka(card.value)}
              </div>
            </div>
          ))}
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-300">
            <tr>
              <th scope="col" className="px-2 py-2 font-medium">
                {t.columnOrder}
              </th>
              <th scope="col" className="px-2 py-2 font-medium">
                {t.columnStatus}
              </th>
              <th scope="col" className="px-2 py-2 text-right font-medium">
                {t.columnCollected}
              </th>
              <th scope="col" className="px-2 py-2 text-right font-medium">
                {t.columnFees}
              </th>
              <th scope="col" className="px-2 py-2 text-right font-medium">
                {t.columnExpected}
              </th>
              <th scope="col" className="px-2 py-2 text-right font-medium">
                {t.columnPaid}
              </th>
              <th scope="col" className="px-2 py-2 text-right font-medium">
                {t.columnDifference}
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => {
              const key = `${result.order.orderId}-${result.order.consignmentId ?? ""}`;
              return (
                <tr key={key} className="border-b border-neutral-100 last:border-0">
                  <td className="px-2 py-1.5">
                    <div className="font-medium">{result.order.orderId}</div>
                    {result.order.customerName && (
                      <div className="text-neutral-500">{result.order.customerName}</div>
                    )}
                  </td>
                  <td className="px-2 py-1.5">{statusLabels[result.status]}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatTaka(result.collected)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatTaka(result.fees)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatTaka(result.expectedPayout)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatTaka(result.paid)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatTaka(result.difference)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
