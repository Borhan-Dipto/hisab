import { describe, expect, it } from "vitest";
import { isTheme, loadTheme, saveTheme } from "./theme-store";
import type { ThemeStore } from "./theme-store";

function fakeStore(): ThemeStore {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("isTheme", () => {
  it("accepts the three supported choices", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("system")).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isTheme("auto")).toBe(false);
    expect(isTheme("")).toBe(false);
    expect(isTheme(null)).toBe(false);
  });
});

describe("loadTheme / saveTheme", () => {
  it("round-trips a saved theme", () => {
    const store = fakeStore();
    saveTheme(store, "dark");
    expect(loadTheme(store)).toBe("dark");
  });

  it("returns undefined when nothing has been saved", () => {
    expect(loadTheme(fakeStore())).toBeUndefined();
  });

  it("returns undefined for a corrupted or unrecognised stored value", () => {
    const store = fakeStore();
    store.setItem("hisab:theme", "blue");
    expect(loadTheme(store)).toBeUndefined();
  });

  it("survives a storage that throws by returning undefined / not throwing", () => {
    const throwingStore: ThemeStore = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => saveTheme(throwingStore, "dark")).not.toThrow();
    expect(loadTheme(throwingStore)).toBeUndefined();
  });
});
