"use client";

import { useId, useRef, useState } from "react";

export interface FileDropzoneProps {
  /** What this drop zone is for, e.g. "Orders CSV". Shown as the field's label. */
  label: string;
  /** A short explanation of what file goes here, e.g. "The order list you export from your shop." */
  hint: string;
  /** Called with the chosen file, however it was chosen (drop, click, or keyboard). */
  onFile: (file: File) => void;
  /** The name of the file currently selected for this field, if any. */
  fileName?: string;
  /** A short status line shown under the file name once it's been read, e.g. "128 rows". */
  status?: string;
  /** True when the file was read but had problems worth flagging. */
  hasError?: boolean;
  /** The prompt shown before a file is chosen, e.g. "Drop a CSV file here, or click to choose one". */
  dropPrompt: string;
}

/**
 * A single drag-and-drop-or-click file picker. Keyboard and screen-reader users get a normal
 * file input wrapped in its label, so Tab, Enter/Space and a screen reader's "browse" all work
 * without any extra handling; drag-and-drop is layered on top for mouse and touch users.
 */
export function FileDropzone({ label, hint, onFile, fileName, status, hasError, dropPrompt }: FileDropzoneProps) {
  const inputId = useId();
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragDepth = useRef(0);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) onFile(file);
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current += 1;
          setIsDraggingOver(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setIsDraggingOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setIsDraggingOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-600 dark:focus-within:ring-blue-400 ${
          isDraggingOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
            : hasError
              ? "border-red-400 bg-red-50 dark:bg-red-950/20"
              : "border-neutral-300 hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-500"
        }`}
      >
        <input
          id={inputId}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            // Allow re-selecting the same file name (e.g. after fixing it) without a page reload.
            e.target.value = "";
          }}
        />
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm text-neutral-500 dark:text-neutral-400">{hint}</span>
        {fileName ? (
          <span className="mt-2 max-w-full truncate rounded-md bg-neutral-100 px-3 py-1 text-sm font-medium dark:bg-neutral-800">
            {fileName}
          </span>
        ) : (
          <span className="mt-2 text-sm text-neutral-500 underline underline-offset-2 dark:text-neutral-400">
            {dropPrompt}
          </span>
        )}
        {status && (
          <span className={`text-sm ${hasError ? "text-red-600 dark:text-red-400" : "text-neutral-500 dark:text-neutral-400"}`}>
            {status}
          </span>
        )}
      </label>
    </div>
  );
}
