"use client";

import { useCallback, useSyncExternalStore } from "react";
import { browserStorage } from "./browser-storage";
import { DEFAULT_LOCALE } from "./i18n";
import type { Locale } from "./i18n";
import { loadLocale, saveLocale } from "./locale-store";

/** Fired on `window` whenever this tab changes the remembered locale, so every component using
 * `useLocale()` re-reads it immediately — the native `storage` event only fires in *other* tabs. */
const LOCALE_CHANGED_EVENT = "hisab:locale-changed";

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(LOCALE_CHANGED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCALE_CHANGED_EVENT, callback);
  };
}

function getSnapshot(): Locale {
  return loadLocale(browserStorage()) ?? DEFAULT_LOCALE;
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

/**
 * The chosen interface language, read from `localStorage` via React's `useSyncExternalStore` —
 * the correct tool for a value that lives outside React and isn't available during server-side
 * rendering (there, `getServerSnapshot` reports the default so the server-rendered HTML always
 * matches what the client renders before hydration finishes reading the real value). The setter
 * both persists the choice and notifies every other component using this hook in the same tab,
 * since only *other* tabs get the browser's native `storage` event.
 */
export function useLocale(): [Locale, (next: Locale) => void] {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLocale = useCallback((next: Locale) => {
    saveLocale(browserStorage(), next);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(LOCALE_CHANGED_EVENT));
  }, []);

  return [locale, setLocale];
}
