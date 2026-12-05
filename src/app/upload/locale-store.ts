import type { Locale } from "./i18n";

const STORAGE_KEY = "hisab:locale";

/** The slice of `Storage` this module needs — narrow and injectable so it can be unit-tested
 * with a plain in-memory fake instead of a real browser `Storage` object. */
export interface LocaleStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** True when `value` is one of the locales the interface actually supports. */
export function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "bn";
}

/** The previously-chosen interface language, or `undefined` if none has been remembered yet. */
export function loadLocale(store: LocaleStore): Locale | undefined {
  let raw: string | null;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return undefined;
  }
  return isLocale(raw) ? raw : undefined;
}

/** Remembers the chosen interface language for next time. */
export function saveLocale(store: LocaleStore, locale: Locale): void {
  try {
    store.setItem(STORAGE_KEY, locale);
  } catch {
    // Remembering the choice is a convenience; a blocked or full storage shouldn't break the toggle.
  }
}
