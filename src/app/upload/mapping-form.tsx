"use client";

import { useId } from "react";
import { validateMapping } from "@/lib/mapping";
import type { ColumnMapping } from "@/lib/mapping";
import { FOCUS_RING } from "./focus-ring";
import { STRINGS } from "./i18n";
import type { Locale } from "./i18n";

export interface MappingFormProps<Field extends string> {
  /** Heading for this file's mapping group, e.g. "Orders CSV columns". */
  title: string;
  /** The CSV's own column headers, offered as choices for every field. */
  headers: readonly string[];
  fields: readonly Field[];
  requiredFields: readonly Field[];
  labels: Record<Field, string>;
  mapping: ColumnMapping<Field>;
  onChange: (mapping: ColumnMapping<Field>) => void;
  locale: Locale;
}

/**
 * Lets a shop owner review (and fix) which of their CSV's columns supplies each field the
 * reconciliation engine needs — pre-filled with a best guess, but every field is a plain
 * `<select>` so it's fully keyboard- and screen-reader-operable without any custom widget.
 */
export function MappingForm<Field extends string>({
  title,
  headers,
  fields,
  requiredFields,
  labels,
  mapping,
  onChange,
  locale,
}: MappingFormProps<Field>) {
  const groupId = useId();
  const t = STRINGS[locale];
  const problems = validateMapping(mapping, headers, requiredFields);
  const problemsByField = new Map(problems.map((p) => [p.field, p.message]));
  const unmappedRequiredCount = requiredFields.filter((field) => mapping[field] === undefined).length;

  function setField(field: Field, header: string) {
    const next = { ...mapping };
    if (header === "") delete next[field];
    else next[field] = header;
    onChange(next);
  }

  return (
    <fieldset className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <legend className="px-1 text-sm font-medium">{title}</legend>

      {unmappedRequiredCount === 0 ? (
        <p className="text-sm text-green-700 dark:text-green-400">{t.mappingAllMatched}</p>
      ) : (
        <p className="text-sm text-amber-700 dark:text-amber-400">{t.mappingNeedsMatch(unmappedRequiredCount)}</p>
      )}

      <div className="flex flex-col gap-2">
        {fields.map((field) => {
          const fieldId = `${groupId}-${field}`;
          const isRequired = requiredFields.includes(field);
          const problem = problemsByField.get(field);
          return (
            <div key={field} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <label htmlFor={fieldId} className="text-sm sm:w-40 sm:shrink-0">
                {labels[field]}
                {isRequired && (
                  <>
                    <span aria-hidden="true" className="text-red-500">
                      {" "}
                      *
                    </span>
                    <span className="sr-only"> {t.requiredSr}</span>
                  </>
                )}
              </label>
              <select
                id={fieldId}
                value={mapping[field] ?? ""}
                onChange={(e) => setField(field, e.target.value)}
                aria-invalid={problem ? true : undefined}
                className={`w-full rounded-md border bg-white px-2 py-1.5 text-sm dark:bg-neutral-900 ${FOCUS_RING} ${
                  problem ? "border-red-400" : "border-neutral-300 dark:border-neutral-700"
                }`}
              >
                <option value="">{t.notMapped}</option>
                {headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      {problems.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm text-red-600 dark:text-red-400">
          {problems.map((problem) => (
            <li key={`${problem.field}-${problem.message}`}>{problem.message}</li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
