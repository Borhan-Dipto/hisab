/** The minimal `Storage`-shaped interface this module hands out — matches both
 * `@/lib/mapping`'s `MappingStore` and `./locale-store`'s `LocaleStore`. */
interface SimpleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const noopStore: SimpleStorage = {
  getItem: () => null,
  setItem: () => {},
};

/**
 * A `Storage` backed by the browser's `localStorage`, falling back to a silent no-op when it
 * isn't available — during server-side rendering (no `window` yet), or in a browser mode that
 * blocks storage (some private-browsing modes expose `localStorage` but throw the moment it's
 * used). Used for remembering column mappings and the chosen interface language, neither of
 * which should ever be the reason an upload or a language switch fails.
 */
export function browserStorage(): SimpleStorage {
  if (typeof window === "undefined" || !window.localStorage) return noopStore;
  try {
    const probeKey = "hisab:__probe__";
    window.localStorage.setItem(probeKey, "1");
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return noopStore;
  }
}
