"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { parseCsv, readCsvFile } from "@/lib/csv";
import type { ParsedCsv } from "@/lib/csv";
import {
  guessOrderMapping,
  guessPayoutLineMapping,
  loadRememberedMapping,
  ORDER_FIELDS,
  PAYOUT_LINE_FIELDS,
  rememberMapping,
  REQUIRED_ORDER_FIELDS,
  REQUIRED_PAYOUT_LINE_FIELDS,
  validateMapping,
} from "@/lib/mapping";
import type { OrderColumnMapping, PayoutLineColumnMapping, OrderField, PayoutLineField } from "@/lib/mapping";
import { detectPreset } from "@/lib/presets";
import type { CourierPreset } from "@/lib/presets";
import { browserStorage } from "./browser-storage";
import { downloadTextFile } from "./download-text-file";
import { FileDropzone } from "./file-dropzone";
import { STRINGS } from "./i18n";
import type { Locale } from "./i18n";
import { LandingSection } from "./landing-section";
import { MappingForm } from "./mapping-form";
import { ResultsTable } from "./results-table";
import { SAMPLE_ORDERS_CSV, SAMPLE_PAYOUT_CSV } from "./sample-data";
import { SummaryCards } from "./summary-cards";
import { ORDER_FIELD_LABELS, PAYOUT_LINE_FIELD_LABELS } from "./field-labels";
import { buildReconciliation } from "./build-reconciliation";
import { FOCUS_RING } from "./focus-ring";
import { PrintableReport } from "./printable-report";
import { useLocale } from "./use-locale";
import { useTheme } from "./use-theme";
import type { Theme } from "./theme-store";

interface SlotState {
  fileName?: string;
  parsed?: ParsedCsv;
  /** Set when the file itself couldn't be read at all (not a CSV-content problem). */
  readError?: string;
}

function summarize(slot: SlotState, t: (typeof STRINGS)[Locale]): { status?: string; hasError: boolean } {
  if (slot.readError) return { status: slot.readError, hasError: true };
  if (!slot.parsed) return { hasError: false };

  const { rows, errors } = slot.parsed;
  if (errors.length > 0) {
    return { status: t.rowsReadWithProblems(rows.length, errors.length), hasError: true };
  }
  return { status: t.rowsRead(rows.length), hasError: false };
}

/** Shared styling for a pill option inside one of the header's toggle groups (language, theme). */
function pillButtonClass(active: boolean): string {
  return `rounded px-2 py-1 text-sm font-medium ${FOCUS_RING} ${
    active
      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
  }`;
}

/**
 * The reconciliation upload screen: lets the shop owner bring in their own order list and the
 * courier's payout report, one CSV each. Reads and parses both in the browser — nothing is sent
 * anywhere — reports row counts or problems immediately, guesses how each file's columns map to
 * the fields the engine needs (letting the owner fix anything the guess got wrong), and once
 * both mappings are complete, reconciles the two files and shows the results. The whole interface
 * — including this component's own heading — switches between English and Bangla with the toggle
 * at the top right; see `src/app/upload/i18n.ts` for what that does and doesn't cover.
 */
export function UploadWorkspace() {
  const [locale, setLocale] = useLocale();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [orders, setOrders] = useState<SlotState>({});
  const [payouts, setPayouts] = useState<SlotState>({});
  const [ordersMapping, setOrdersMapping] = useState<OrderColumnMapping>({});
  const [payoutsMapping, setPayoutsMapping] = useState<PayoutLineColumnMapping>({});
  /** The courier preset that matched the payout file's headers, if any — see `src/lib/presets`.
   * Purely informational (which banner to show); the mapping it produced already lives in
   * `payoutsMapping` above and is just as editable as a guessed one. */
  const [payoutsPreset, setPayoutsPreset] = useState<CourierPreset | undefined>(undefined);
  const [printReportOpen, setPrintReportOpen] = useState(false);
  const printReportTriggerRef = useRef<HTMLButtonElement>(null);

  const t = STRINGS[locale];

  // Keeps `<html>`'s `dark` class (which every `dark:` utility class and the page's base colors
  // key off, via globals.css's `@custom-variant`) in sync with the resolved theme — the layout's
  // inline script only gets the very first paint right; after hydration, this is what reacts to
  // the toggle or a live system-preference change. A plain DOM mutation, not a `setState` call,
  // so it isn't the effect shape the `react-hooks/set-state-in-effect` rule flags.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  /** A previously-corrected mapping for this exact set of headers, when the shop (or one of its
   * couriers) has uploaded this file shape before — falls back to the guess otherwise. */
  function ordersMappingFor(headers: readonly string[]): OrderColumnMapping {
    return loadRememberedMapping<OrderField>(browserStorage(), "orders", headers) ?? guessOrderMapping(headers);
  }

  /** Same idea as `ordersMappingFor`, but a payout file also gets a shot at a known courier
   * preset (see `src/lib/presets`) before falling back to the generic guesser — a remembered,
   * previously-corrected mapping still wins over both, since that reflects an actual human
   * decision about this exact file shape. */
  function payoutsMappingFor(headers: readonly string[]): { mapping: PayoutLineColumnMapping; preset?: CourierPreset } {
    const remembered = loadRememberedMapping<PayoutLineField>(browserStorage(), "payouts", headers);
    if (remembered) return { mapping: remembered };

    const detected = detectPreset(headers);
    if (detected) return { mapping: detected.mapping, preset: detected.preset };

    return { mapping: guessPayoutLineMapping(headers) };
  }

  function handleOrdersMappingChange(mapping: OrderColumnMapping) {
    setOrdersMapping(mapping);
    if (orders.parsed) rememberMapping(browserStorage(), "orders", orders.parsed.cleanHeaders, mapping);
  }

  function handlePayoutsMappingChange(mapping: PayoutLineColumnMapping) {
    setPayoutsMapping(mapping);
    if (payouts.parsed) rememberMapping(browserStorage(), "payouts", payouts.parsed.cleanHeaders, mapping);
  }

  async function handleOrdersFile(file: File) {
    setOrders({ fileName: file.name });
    try {
      const parsed = await readCsvFile(file);
      setOrders({ fileName: file.name, parsed });
      setOrdersMapping(ordersMappingFor(parsed.cleanHeaders));
    } catch {
      setOrders({ fileName: file.name, readError: t.fileReadError });
    }
  }

  async function handlePayoutsFile(file: File) {
    setPayouts({ fileName: file.name });
    try {
      const parsed = await readCsvFile(file);
      setPayouts({ fileName: file.name, parsed });
      const { mapping, preset } = payoutsMappingFor(parsed.cleanHeaders);
      setPayoutsMapping(mapping);
      setPayoutsPreset(preset);
    } catch {
      setPayouts({ fileName: file.name, readError: t.fileReadError });
      setPayoutsPreset(undefined);
    }
  }

  function loadSampleData() {
    const parsedOrders = parseCsv(SAMPLE_ORDERS_CSV);
    const parsedPayouts = parseCsv(SAMPLE_PAYOUT_CSV);
    setOrders({ fileName: "sample-orders.csv", parsed: parsedOrders });
    setPayouts({ fileName: "sample-payout.csv", parsed: parsedPayouts });
    setOrdersMapping(ordersMappingFor(parsedOrders.cleanHeaders));
    const { mapping, preset } = payoutsMappingFor(parsedPayouts.cleanHeaders);
    setPayoutsMapping(mapping);
    setPayoutsPreset(preset);
  }

  const ordersSummary = summarize(orders, t);
  const payoutsSummary = summarize(payouts, t);
  const bothReady =
    !!orders.parsed && orders.parsed.rows.length > 0 && !!payouts.parsed && payouts.parsed.rows.length > 0;

  const ordersMappingProblems = orders.parsed
    ? validateMapping(ordersMapping, orders.parsed.cleanHeaders, REQUIRED_ORDER_FIELDS)
    : [];
  const payoutsMappingProblems = payouts.parsed
    ? validateMapping(payoutsMapping, payouts.parsed.cleanHeaders, REQUIRED_PAYOUT_LINE_FIELDS)
    : [];
  const mappingsReady = bothReady && ordersMappingProblems.length === 0 && payoutsMappingProblems.length === 0;

  const built = useMemo(() => {
    if (!mappingsReady || !orders.parsed || !payouts.parsed) return undefined;
    return buildReconciliation(ordersMapping, orders.parsed.rows, payoutsMapping, payouts.parsed.rows);
  }, [mappingsReady, orders.parsed, payouts.parsed, ordersMapping, payoutsMapping]);

  return (
    <>
    {/* `inert` while the print report is open removes this whole section from the tab order and
        from screen readers — without it, a keyboard or screen-reader user could still reach the
        dropzones/buttons underneath the report overlay even though they're visually hidden. */}
    <div inert={printReportOpen} className={`flex min-w-0 flex-col gap-8 ${printReportOpen ? "print:hidden" : ""}`}>
      <a
        href="#main-content"
        className={`sr-only rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 dark:bg-white dark:text-neutral-900 ${FOCUS_RING}`}
      >
        {t.skipToContent}
      </a>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-bold tracking-tight">{t.appTitle}</h1>
          <p className="text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">{t.appIntro}</p>
        </div>
        <div className="flex flex-wrap items-start justify-end gap-2">
          <div role="group" aria-label="Language / ভাষা" className="flex shrink-0 gap-1 rounded-md border border-neutral-300 p-0.5 dark:border-neutral-700">
            <button type="button" onClick={() => setLocale("en")} aria-pressed={locale === "en"} className={pillButtonClass(locale === "en")}>
              English
            </button>
            <button type="button" onClick={() => setLocale("bn")} aria-pressed={locale === "bn"} className={pillButtonClass(locale === "bn")}>
              বাংলা
            </button>
          </div>
          <div
            role="group"
            aria-label={t.themeToggleGroupLabel}
            className="flex shrink-0 gap-1 rounded-md border border-neutral-300 p-0.5 dark:border-neutral-700"
          >
            {(["light", "dark", "system"] as const satisfies readonly Theme[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTheme(option)}
                aria-pressed={theme === option}
                className={pillButtonClass(theme === option)}
              >
                {option === "light" ? t.themeLight : option === "dark" ? t.themeDark : t.themeSystem}
              </button>
            ))}
          </div>
        </div>
      </div>

      <LandingSection locale={locale} />

      <div
        id="main-content"
        className="flex flex-col gap-2 rounded-xl border border-dashed border-neutral-300 p-4 text-sm dark:border-neutral-700"
      >
        <p className="text-neutral-600 dark:text-neutral-300">{t.sampleBannerIntro}</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={loadSampleData}
            className={`rounded-md bg-neutral-900 px-3 py-1.5 font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 ${FOCUS_RING}`}
          >
            {t.trySampleButton}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(SAMPLE_ORDERS_CSV, "hisab-sample-orders.csv")}
            className={`rounded-md border border-neutral-300 px-3 py-1.5 font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800 ${FOCUS_RING}`}
          >
            {t.downloadSampleOrders}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(SAMPLE_PAYOUT_CSV, "hisab-sample-payout.csv")}
            className={`rounded-md border border-neutral-300 px-3 py-1.5 font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800 ${FOCUS_RING}`}
          >
            {t.downloadSamplePayout}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FileDropzone
          label={t.ordersDropzoneLabel}
          hint={t.ordersDropzoneHint}
          dropPrompt={t.dropzonePrompt}
          fileName={orders.fileName}
          status={ordersSummary.status}
          hasError={ordersSummary.hasError}
          onFile={handleOrdersFile}
        />
        <FileDropzone
          label={t.payoutDropzoneLabel}
          hint={t.payoutDropzoneHint}
          dropPrompt={t.dropzonePrompt}
          fileName={payouts.fileName}
          status={payoutsSummary.status}
          hasError={payoutsSummary.hasError}
          onFile={handlePayoutsFile}
        />
      </div>

      {bothReady && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-600 dark:text-neutral-300">{t.mappingIntro}</p>
          {payoutsPreset && (
            <p className="text-sm text-amber-700 dark:text-amber-400">
              {t.detectedPresetNote(payoutsPreset.courierName)}
            </p>
          )}
          <div className="grid gap-6 sm:grid-cols-2">
            <MappingForm
              title={t.ordersMappingTitle}
              headers={orders.parsed!.cleanHeaders}
              fields={ORDER_FIELDS}
              requiredFields={REQUIRED_ORDER_FIELDS}
              labels={ORDER_FIELD_LABELS[locale]}
              mapping={ordersMapping}
              onChange={handleOrdersMappingChange}
              locale={locale}
            />
            <MappingForm
              title={t.payoutMappingTitle}
              headers={payouts.parsed!.cleanHeaders}
              fields={PAYOUT_LINE_FIELDS}
              requiredFields={REQUIRED_PAYOUT_LINE_FIELDS}
              labels={PAYOUT_LINE_FIELD_LABELS[locale]}
              mapping={payoutsMapping}
              onChange={handlePayoutsMappingChange}
              locale={locale}
            />
          </div>
        </div>
      )}

      {built && (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{t.resultsHeading}</h2>
              <button
                type="button"
                ref={printReportTriggerRef}
                onClick={() => setPrintReportOpen(true)}
                className={`rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800 ${FOCUS_RING}`}
              >
                {t.printReportButton}
              </button>
            </div>
            <SummaryCards summary={built.reconciliation.summary} locale={locale} />
            {(built.orderErrors.length > 0 || built.payoutErrors.length > 0) && (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                {t.droppedRowsWarning(built.orderErrors.length + built.payoutErrors.length)}
              </p>
            )}
            {built.reconciliation.unmatchedLines.length > 0 && (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                {t.unmatchedLinesWarning(built.reconciliation.unmatchedLines.length)}
              </p>
            )}
          </div>
          <ResultsTable results={built.reconciliation.results} locale={locale} />
        </div>
      )}
    </div>
    {printReportOpen && built && (
      <PrintableReport
        results={built.reconciliation.results}
        summary={built.reconciliation.summary}
        locale={locale}
        onClose={() => {
          setPrintReportOpen(false);
          printReportTriggerRef.current?.focus();
        }}
      />
    )}
    </>
  );
}
