import { describe, expect, it } from "vitest";
import { isLocale, loadLocale, saveLocale } from "./locale-store";
import type { LocaleStore } from "./locale-store";

function fakeStore(): LocaleStore {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("isLocale", () => {
  it("accepts the supported locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("bn")).toBe(true);
  });

  it("rejects anything else, including a browser's full language tag", () => {
    expect(isLocale("en-US")).toBe(false);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale("")).toBe(false);
    expect(isLocale(null)).toBe(false);
  });
});

describe("loadLocale / saveLocale", () => {
  it("round-trips a saved locale", () => {
    const store = fakeStore();
    saveLocale(store, "bn");
    expect(loadLocale(store)).toBe("bn");
  });

  it("returns undefined when nothing has been saved", () => {
    expect(loadLocale(fakeStore())).toBeUndefined();
  });

  it("returns undefined for a corrupted or unrecognised stored value", () => {
    const store = fakeStore();
    store.setItem("hisab:locale", "fr");
    expect(loadLocale(store)).toBeUndefined();
  });

  it("survives a storage that throws by returning undefined / not throwing", () => {
    const throwingStore: LocaleStore = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => saveLocale(throwingStore, "bn")).not.toThrow();
    expect(loadLocale(throwingStore)).toBeUndefined();
  });
});
