import { describe, expect, it } from "vitest";
import { headerSignature, loadRememberedMapping, rememberMapping } from "./storage";
import type { MappingStore } from "./storage";

/** A plain in-memory fake of the `Storage` methods this module needs. */
function fakeStore(): MappingStore {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("headerSignature", () => {
  it("is the same regardless of header order", () => {
    expect(headerSignature(["Invoice", "COD Amount", "Phone"])).toBe(
      headerSignature(["Phone", "Invoice", "COD Amount"]),
    );
  });

  it("is the same regardless of case or stray whitespace", () => {
    expect(headerSignature(["invoice", "cod amount"])).toBe(headerSignature(["  Invoice  ", "COD Amount"]));
  });

  it("differs for a different set of headers", () => {
    expect(headerSignature(["Invoice", "COD Amount"])).not.toBe(headerSignature(["Invoice", "Collected Amount"]));
  });
});

describe("rememberMapping / loadRememberedMapping", () => {
  const headers = ["Invoice", "COD Amount", "Phone"];
  const mapping = { orderId: "Invoice", codAmount: "COD Amount", phone: "Phone" };

  it("round-trips a mapping for the exact same headers", () => {
    const store = fakeStore();
    rememberMapping(store, "orders", headers, mapping);
    expect(loadRememberedMapping(store, "orders", headers)).toEqual(mapping);
  });

  it("finds the remembered mapping even if the headers are reordered", () => {
    const store = fakeStore();
    rememberMapping(store, "orders", headers, mapping);
    expect(loadRememberedMapping(store, "orders", ["Phone", "COD Amount", "Invoice"])).toEqual(mapping);
  });

  it("keeps orders and payouts mappings separate even with identical headers", () => {
    const store = fakeStore();
    rememberMapping(store, "orders", headers, mapping);
    expect(loadRememberedMapping(store, "payouts", headers)).toBeUndefined();
  });

  it("returns undefined when nothing has been remembered yet", () => {
    const store = fakeStore();
    expect(loadRememberedMapping(store, "orders", headers)).toBeUndefined();
  });

  it("returns undefined for a different courier's header set", () => {
    const store = fakeStore();
    rememberMapping(store, "orders", headers, mapping);
    expect(loadRememberedMapping(store, "orders", ["Order ID", "Amount"])).toBeUndefined();
  });

  it("drops a remembered column that no longer exists in the file, keeping the rest", () => {
    const store = fakeStore();
    store.setItem(
      `hisab:mapping:orders:${headerSignature(headers)}`,
      JSON.stringify({ orderId: "Invoice", phone: "Mobile" }),
    );
    expect(loadRememberedMapping(store, "orders", headers)).toEqual({ orderId: "Invoice" });
  });

  it("ignores a corrupted (non-JSON) stored value instead of throwing", () => {
    const store = fakeStore();
    store.setItem(`hisab:mapping:orders:${headerSignature(headers)}`, "not json");
    expect(loadRememberedMapping(store, "orders", headers)).toBeUndefined();
  });

  it("survives a storage that throws (private-browsing style) by returning undefined", () => {
    const throwingStore: MappingStore = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => rememberMapping(throwingStore, "orders", headers, mapping)).not.toThrow();
    expect(loadRememberedMapping(throwingStore, "orders", headers)).toBeUndefined();
  });
});
