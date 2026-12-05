import type { MappingStore } from "@/lib/mapping";

const noopStore: MappingStore = {
  getItem: () => null,
  setItem: () => {},
};

/**
 * A `MappingStore` backed by the browser's `localStorage`, falling back to a silent no-op when
 * it isn't available — during server-side rendering (no `window` yet), or in a browser mode that
 * blocks storage (some private-browsing modes expose `localStorage` but throw the moment it's
 * used). Remembering a column mapping is a convenience; it should never be the reason an upload
 * fails.
 */
export function browserMappingStore(): MappingStore {
  if (typeof window === "undefined" || !window.localStorage) return noopStore;
  try {
    const probeKey = "hisab:mapping:__probe__";
    window.localStorage.setItem(probeKey, "1");
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return noopStore;
  }
}
