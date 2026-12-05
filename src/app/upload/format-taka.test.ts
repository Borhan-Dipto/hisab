import { describe, expect, it } from "vitest";
import { formatTaka } from "./format-taka";

describe("formatTaka", () => {
  it("formats a positive amount with the taka symbol and thousands separators", () => {
    expect(formatTaka(1250)).toBe("৳1,250");
    expect(formatTaka(1234567)).toBe("৳1,234,567");
  });

  it("formats zero without a sign", () => {
    expect(formatTaka(0)).toBe("৳0");
  });

  it("puts the minus sign before the symbol for a negative amount", () => {
    expect(formatTaka(-60)).toBe("−৳60");
  });

  it("rounds to the nearest paisa", () => {
    expect(formatTaka(60.005)).toBe("৳60.01");
    expect(formatTaka(59.999999)).toBe("৳60");
  });
});
