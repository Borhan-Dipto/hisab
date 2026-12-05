"use client";

import { useCallback, useSyncExternalStore } from "react";
import { browserStorage } from "./browser-storage";
import { DEFAULT_THEME, loadTheme, saveTheme } from "./theme-store";
import type { Theme } from "./theme-store";

const THEME_CHANGED_EVENT = "hisab:theme-changed";
const SYSTEM_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/** Fired on `window` whenever this tab changes the remembered theme, so every component using
 * `useTheme()` re-reads it immediately — the native `storage` event only fires in *other* tabs. */
function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGED_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGED_EVENT, callback);
  };
}

function getThemeSnapshot(): Theme {
  return loadTheme(browserStorage()) ?? DEFAULT_THEME;
}

function getThemeServerSnapshot(): Theme {
  return DEFAULT_THEME;
}

/** Tracked separately from the stored theme choice itself, so "System" mode can react live to
 * the OS/browser preference changing without needing the stored value to change too. */
function subscribeSystemScheme(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const mql = window.matchMedia(SYSTEM_SCHEME_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSystemSchemeSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(SYSTEM_SCHEME_QUERY).matches;
}

function getSystemSchemeServerSnapshot(): boolean {
  return false;
}

export interface UseThemeResult {
  /** The user's stored choice — what the Light/Dark/System toggle should show as selected. */
  theme: Theme;
  setTheme: (next: Theme) => void;
  /** What should actually be applied: `theme` itself, or the live system preference when
   * `theme` is "system". Always one of the two real appearances, never "system". */
  resolvedTheme: "light" | "dark";
}

/**
 * The chosen appearance (light, dark, or "follow the system"), read via `useSyncExternalStore` —
 * the correct tool for a value that lives outside React and isn't available during server-side
 * rendering. Two independent external sources are tracked: the stored choice itself, and (since
 * "system" mode needs to react to the OS preference changing while the page is open, not just at
 * load) the live `prefers-color-scheme` media query. `getServerSnapshot`s report the defaults so
 * server-rendered HTML always matches what the client renders before hydration finishes reading
 * the real values — the inline script in `layout.tsx` is what avoids a flash of the wrong theme
 * in between, since this hook alone can't run until React has hydrated.
 */
export function useTheme(): UseThemeResult {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
  const systemPrefersDark = useSyncExternalStore(
    subscribeSystemScheme,
    getSystemSchemeSnapshot,
    getSystemSchemeServerSnapshot,
  );

  const setTheme = useCallback((next: Theme) => {
    saveTheme(browserStorage(), next);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(THEME_CHANGED_EVENT));
  }, []);

  const resolvedTheme: "light" | "dark" = theme === "system" ? (systemPrefersDark ? "dark" : "light") : theme;

  return { theme, setTheme, resolvedTheme };
}
