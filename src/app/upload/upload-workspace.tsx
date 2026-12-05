"use client";

import { useMemo, useState } from "react";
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
import { browserMappingStore } from "./browser-mapping-store";
import { downloadTextFile } from "./download-text-file";
import { FileDropzone } from "./file-dropzone";
import { MappingForm } from "./mapping-form";
import { ResultsTable } from "./results-table";
import { SAMPLE_ORDERS_CSV, SAMPLE_PAYOUT_CSV } from "./sample-data";
import { SummaryCards } from "./summary-cards";
import { ORDER_FIELD_LABELS, PAYOUT_LINE_FIELD_LABELS } from "./field-labels";
import { buildReconciliation } from "./build-reconciliation";

interface SlotState {
  fileName?: string;
  parsed?: ParsedCsv;
  /** Set when the file itself couldn't be read at all (not a CSV-content problem). */
  readError?: string;
}

function summarize(slot: SlotState): { status?: string; hasError: boolean } {
  if (slot.readError) return { status: slot.readError, hasError: true };
  if (!slot.parsed) return { hasError: false };

  const { rows, errors } = slot.parsed;
  if (errors.length > 0) {
    const rowWord = rows.length === 1 ? "row" : "rows";
    const problemWord = errors.length === 1 ? "problem" : "problems";
    return { status: `${rows.length} ${rowWord} read, ${errors.length} ${problemWord} found`, hasError: true };
  }
  const rowWord = rows.length === 1 ? "row" : "rows";
  return { status: `${rows.length} ${rowWord} read`, hasError: false };
}

/**
 * The reconciliation upload screen: lets the shop owner bring in their own order list and the
 * courier's payout report, one CSV each. Reads and parses both in the browser — nothing is sent
 * anywhere — reports row counts or problems immediately, guesses how each file's columns map to
 * the fields the engine needs (letting the owner fix anything the guess got wrong), and once
 * both mappings are complete, reconciles the two files and shows the results.
 */
export function UploadWorkspace() {
  const [orders, setOrders] = useState<SlotState>({});
  const [payouts, setPayouts] = useState<SlotState>({});
  const [ordersMapping, setOrdersMapping] = useState<OrderColumnMapping>({});
  const [payoutsMapping, setPayoutsMapping] = useState<PayoutLineColumnMapping>({});

  /** A previously-corrected mapping for this exact set of headers, when the shop (or one of its
   * couriers) has uploaded this file shape before — falls back to the guess otherwise. */
  function ordersMappingFor(headers: readonly string[]): OrderColumnMapping {
    return loadRememberedMapping<OrderField>(browserMappingStore(), "orders", headers) ?? guessOrderMapping(headers);
  }

  function payoutsMappingFor(headers: readonly string[]): PayoutLineColumnMapping {
    return (
      loadRememberedMapping<PayoutLineField>(browserMappingStore(), "payouts", headers) ??
      guessPayoutLineMapping(headers)
    );
  }

  function handleOrdersMappingChange(mapping: OrderColumnMapping) {
    setOrdersMapping(mapping);
    if (orders.parsed) rememberMapping(browserMappingStore(), "orders", orders.parsed.cleanHeaders, mapping);
  }

  function handlePayoutsMappingChange(mapping: PayoutLineColumnMapping) {
    setPayoutsMapping(mapping);
    if (payouts.parsed) rememberMapping(browserMappingStore(), "payouts", payouts.parsed.cleanHeaders, mapping);
  }

  async function handleOrdersFile(file: File) {
    setOrders({ fileName: file.name });
    try {
      const parsed = await readCsvFile(file);
      setOrders({ fileName: file.name, parsed });
      setOrdersMapping(ordersMappingFor(parsed.cleanHeaders));
    } catch {
      setOrders({ fileName: file.name, readError: "Could not read this file. Try exporting it again." });
    }
  }

  async function handlePayoutsFile(file: File) {
    setPayouts({ fileName: file.name });
    try {
      const parsed = await readCsvFile(file);
      setPayouts({ fileName: file.name, parsed });
      setPayoutsMapping(payoutsMappingFor(parsed.cleanHeaders));
    } catch {
      setPayouts({ fileName: file.name, readError: "Could not read this file. Try exporting it again." });
    }
  }

  function loadSampleData() {
    const parsedOrders = parseCsv(SAMPLE_ORDERS_CSV);
    const parsedPayouts = parseCsv(SAMPLE_PAYOUT_CSV);
    setOrders({ fileName: "sample-orders.csv", parsed: parsedOrders });
    setPayouts({ fileName: "sample-payout.csv", parsed: parsedPayouts });
    setOrdersMapping(ordersMappingFor(parsedOrders.cleanHeaders));
    setPayoutsMapping(payoutsMappingFor(parsedPayouts.cleanHeaders));
  }

  const ordersSummary = summarize(orders);
  const payoutsSummary = summarize(payouts);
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
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex flex-col gap-2 rounded-xl border border-dashed border-neutral-300 p-4 text-sm dark:border-neutral-700">
        <p className="text-neutral-600 dark:text-neutral-300">
          New here? Load a made-up shop&apos;s orders and payout report to see how reconciliation works, or download
          the two files to see the format hisab expects.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={loadSampleData}
            className="rounded-md bg-neutral-900 px-3 py-1.5 font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Try with sample data
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(SAMPLE_ORDERS_CSV, "hisab-sample-orders.csv")}
            className="rounded-md border border-neutral-300 px-3 py-1.5 font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Download sample orders.csv
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(SAMPLE_PAYOUT_CSV, "hisab-sample-payout.csv")}
            className="rounded-md border border-neutral-300 px-3 py-1.5 font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Download sample payout.csv
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FileDropzone
          label="Orders CSV"
          hint="The order list you export from your own shop or sales channel."
          fileName={orders.fileName}
          status={ordersSummary.status}
          hasError={ordersSummary.hasError}
          onFile={handleOrdersFile}
        />
        <FileDropzone
          label="Payout CSV"
          hint="The settlement or payout report your courier sent you."
          fileName={payouts.fileName}
          status={payoutsSummary.status}
          hasError={payoutsSummary.hasError}
          onFile={handlePayoutsFile}
        />
      </div>

      {bothReady && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-600 dark:text-neutral-300">
            We&apos;ve guessed which column is which below — check them and fix anything that&apos;s wrong before
            continuing.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            <MappingForm
              title="Orders CSV columns"
              headers={orders.parsed!.cleanHeaders}
              fields={ORDER_FIELDS}
              requiredFields={REQUIRED_ORDER_FIELDS}
              labels={ORDER_FIELD_LABELS}
              mapping={ordersMapping}
              onChange={handleOrdersMappingChange}
            />
            <MappingForm
              title="Payout CSV columns"
              headers={payouts.parsed!.cleanHeaders}
              fields={PAYOUT_LINE_FIELDS}
              requiredFields={REQUIRED_PAYOUT_LINE_FIELDS}
              labels={PAYOUT_LINE_FIELD_LABELS}
              mapping={payoutsMapping}
              onChange={handlePayoutsMappingChange}
            />
          </div>
        </div>
      )}

      {built && (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Results</h2>
            <SummaryCards summary={built.reconciliation.summary} />
            {(built.orderErrors.length > 0 || built.payoutErrors.length > 0) && (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                {built.orderErrors.length + built.payoutErrors.length} row
                {built.orderErrors.length + built.payoutErrors.length === 1 ? "" : "s"} had a problem and
                {built.orderErrors.length + built.payoutErrors.length === 1 ? " was" : " were"} left out — fix the
                file and upload it again to include them.
              </p>
            )}
            {built.reconciliation.unmatchedLines.length > 0 && (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                {built.reconciliation.unmatchedLines.length} payout line
                {built.reconciliation.unmatchedLines.length === 1 ? "" : "s"} didn&apos;t match any order — worth
                checking with the courier.
              </p>
            )}
          </div>
          <ResultsTable results={built.reconciliation.results} />
        </div>
      )}
    </div>
  );
}
