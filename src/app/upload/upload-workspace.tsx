"use client";

import { useState } from "react";
import { readCsvFile } from "@/lib/csv";
import type { ParsedCsv } from "@/lib/csv";
import { FileDropzone } from "./file-dropzone";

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
 * anywhere — and reports row counts or problems immediately so a bad export is caught before it
 * reaches the (not yet built) column-mapping step.
 */
export function UploadWorkspace() {
  const [orders, setOrders] = useState<SlotState>({});
  const [payouts, setPayouts] = useState<SlotState>({});

  async function handleFile(setSlot: (slot: SlotState) => void, file: File) {
    setSlot({ fileName: file.name });
    try {
      const parsed = await readCsvFile(file);
      setSlot({ fileName: file.name, parsed });
    } catch {
      setSlot({ fileName: file.name, readError: "Could not read this file. Try exporting it again." });
    }
  }

  const ordersSummary = summarize(orders);
  const payoutsSummary = summarize(payouts);
  const bothReady =
    !!orders.parsed && orders.parsed.rows.length > 0 && !!payouts.parsed && payouts.parsed.rows.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <FileDropzone
          label="Orders CSV"
          hint="The order list you export from your own shop or sales channel."
          fileName={orders.fileName}
          status={ordersSummary.status}
          hasError={ordersSummary.hasError}
          onFile={(file) => handleFile(setOrders, file)}
        />
        <FileDropzone
          label="Payout CSV"
          hint="The settlement or payout report your courier sent you."
          fileName={payouts.fileName}
          status={payoutsSummary.status}
          hasError={payoutsSummary.hasError}
          onFile={(file) => handleFile(setPayouts, file)}
        />
      </div>

      {bothReady && (
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          Both files are in. Matching columns to the right fields is next — that screen is coming soon.
        </p>
      )}
    </div>
  );
}
