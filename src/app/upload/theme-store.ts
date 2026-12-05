const STORAGE_KEY = "hisab:theme";

export type Theme = "light" | "dark" | "system";

export const DEFAULT_THEME: Theme = "system";

/** The slice of `Storage` this module needs — narrow and injectable so it can be unit-tested
 * with a plain in-memory fake instead of a real browser `Storage` object. */
export interface ThemeStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** True when `value` is one of the three choices the toggle actually offers. */
export function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

/** The previously-chosen theme, or `undefined` if none has been remembered yet (in which case
 * the caller should fall back to `DEFAULT_THEME`, i.e. follow the system preference). */
export function loadTheme(store: ThemeStore): Theme | undefined {
  let raw: string | null;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return undefined;
  }
  return isTheme(raw) ? raw : undefined;
}

/** Remembers the chosen theme for next time. */
export function saveTheme(store: ThemeStore, theme: Theme): void {
  try {
    store.setItem(STORAGE_KEY, theme);
  } catch {
    // Remembering the choice is a convenience; a blocked or full storage shouldn't break the toggle.
  }
}
