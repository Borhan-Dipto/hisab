"use client";

import { Fragment, useId, useMemo, useState } from "react";
import type { OrderResult, ResultStatus } from "@/lib/reconcile";
import { describeResult } from "./describe-result";
import { downloadTextFile } from "./download-text-file";
import { buildResultsCsv } from "./export-csv";
import { FOCUS_RING } from "./focus-ring";
import { formatTaka } from "./format-taka";
import { STRINGS } from "./i18n";
import type { Locale } from "./i18n";
import { STATUS_LABELS_BY_LOCALE, STATUS_ORDER } from "./status-labels";

const STATUS_BADGE_STYLES: Record<ResultStatus, string> = {
  unpaid: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  short_paid: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  over_paid: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  partial: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  pending: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  returned: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  paid: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
};

function matchesSearch(result: OrderResult, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  const { order } = result;
  return (
    order.orderId.toLowerCase().includes(q) ||
    order.customerName?.toLowerCase().includes(q) === true ||
    order.phone?.toLowerCase().includes(q) === true ||
    order.consignmentId?.toLowerCase().includes(q) === true
  );
}

export interface ResultsTableProps {
  results: OrderResult[];
  locale: Locale;
}

/**
 * Shows every reconciled order as a row, with a status badge and the numbers behind it
 * (collected, fees, expected vs. actual payout). A status filter and a free-text search (order
 * ID, phone, consignment ID or customer name) narrow a long list down to what the owner actually
 * came to check — typically "what's still unpaid or short-paid".
 */
export function ResultsTable({ results, locale }: ResultsTableProps) {
  const [statusFilter, setStatusFilter] = useState<ResultStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const idPrefix = useId();
  const t = STRINGS[locale];
  const statusLabels = STATUS_LABELS_BY_LOCALE[locale];

  const counts = useMemo(() => {
    const byStatus: Partial<Record<ResultStatus, number>> = {};
    for (const result of results) byStatus[result.status] = (byStatus[result.status] ?? 0) + 1;
    return byStatus;
  }, [results]);

  const filtered = useMemo(
    () => results.filter((r) => (statusFilter === "all" || r.status === statusFilter) && matchesSearch(r, search)),
    [results, statusFilter, search],
  );

  function handleExport() {
    // Prepend a UTF-8 BOM so spreadsheet software (Excel in particular) renders Bangla
    // customer names correctly instead of guessing the wrong encoding.
    const csv = "﻿" + buildResultsCsv(filtered);
    const today = new Date().toISOString().slice(0, 10);
    const suffix = statusFilter === "all" ? "all" : statusFilter;
    downloadTextFile(csv, `hisab-results-${suffix}-${today}.csv`);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <label htmlFor="result-status-filter" className="text-sm font-medium">
            {t.statusFilterLabel}
          </label>
          <select
            id="result-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ResultStatus | "all")}
            className={`rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900 ${FOCUS_RING}`}
          >
            <option value="all">{t.allStatusesOption(results.length)}</option>
            {STATUS_ORDER.filter((status) => counts[status]).map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]} ({counts[status]})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="result-search" className="text-sm font-medium">
            {t.searchLabel}
          </label>
          <input
            id="result-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900 sm:w-64 ${FOCUS_RING}`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-500 dark:text-neutral-400" aria-live="polite">
          {t.showingOfOrders(filtered.length, results.length)}
        </p>
        <button
          type="button"
          onClick={handleExport}
          disabled={filtered.length === 0}
          className={`rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-800 ${FOCUS_RING}`}
        >
          {filtered.length === results.length ? t.exportAll : t.exportRows(filtered.length)}
        </button>
      </div>

      <div className="relative min-w-0 overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {t.columnOrder}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                {t.columnStatus}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t.columnCollected}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t.columnFees}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t.columnExpected}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t.columnPaid}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {t.columnDifference}
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                <span className="sr-only">{t.detailsColumnSr}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((result) => {
              const key = `${result.order.orderId}-${result.order.consignmentId ?? ""}`;
              const detailId = `${idPrefix}-${key}`;
              const isExpanded = expandedKey === key;
              return (
                <Fragment key={key}>
                  <tr className="border-b border-neutral-100 last:border-0 dark:border-neutral-900">
                    <td className="px-3 py-2">
                      <div className="font-medium">{result.order.orderId}</div>
                      {result.order.customerName && (
                        <div className="text-neutral-500 dark:text-neutral-400">{result.order.customerName}</div>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE_STYLES[result.status]}`}
                      >
                        {statusLabels[result.status]}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatTaka(result.collected)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatTaka(result.fees)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatTaka(result.expectedPayout)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatTaka(result.paid)}</td>
                    <td
                      className={`px-3 py-2 text-right tabular-nums ${
                        result.difference < 0 ? "text-red-600 dark:text-red-400" : ""
                      }`}
                    >
                      {formatTaka(result.difference)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={detailId}
                        onClick={() => setExpandedKey(isExpanded ? null : key)}
                        className={`rounded-md px-2 py-1 text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 ${FOCUS_RING}`}
                      >
                        <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span>
                        <span className="sr-only">
                          {isExpanded ? t.hideDetailsFor(result.order.orderId) : t.showDetailsFor(result.order.orderId)}
                        </span>
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr id={detailId} className="border-b border-neutral-100 bg-neutral-50 dark:border-neutral-900 dark:bg-neutral-900/50">
                      <td colSpan={8} className="px-3 py-3">
                        <ul className="flex flex-col gap-1 text-sm text-neutral-700 dark:text-neutral-300">
                          {describeResult(result, locale).map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-6 text-center text-neutral-500 dark:text-neutral-400">
                  {t.noResultsMatch}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
