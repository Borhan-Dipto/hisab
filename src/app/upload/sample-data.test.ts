import { describe, expect, it } from "vitest";
import { parseCsv } from "../../lib/csv";
import { guessOrderMapping, guessPayoutLineMapping } from "../../lib/mapping";
import { buildReconciliation } from "./build-reconciliation";
import { SAMPLE_ORDERS_CSV, SAMPLE_PAYOUT_CSV } from "./sample-data";

/** Runs the sample CSVs through the exact pipeline the upload screen uses: parse, guess, build. */
function reconcileSample() {
  const orders = parseCsv(SAMPLE_ORDERS_CSV);
  const payouts = parseCsv(SAMPLE_PAYOUT_CSV);
  expect(orders.errors).toEqual([]);
  expect(payouts.errors).toEqual([]);

  const orderMapping = guessOrderMapping(orders.cleanHeaders);
  const payoutMapping = guessPayoutLineMapping(payouts.cleanHeaders);

  return buildReconciliation(orderMapping, orders.rows, payoutMapping, payouts.rows);
}

describe("sample dataset", () => {
  it("parses and maps cleanly, with every row valid", () => {
    const built = reconcileSample();
    expect(built.orderErrors).toEqual([]);
    expect(built.payoutErrors).toEqual([]);
    expect(built.reconciliation.results).toHaveLength(8);
    expect(built.reconciliation.unmatchedLines).toEqual([]);
  });

  it("demonstrates every result status the engine can produce", () => {
    const built = reconcileSample();
    const statuses = built.reconciliation.results.map((r) => r.status).sort();
    expect(statuses).toEqual(
      ["over_paid", "paid", "paid", "partial", "pending", "returned", "short_paid", "unpaid"].sort(),
    );
  });

  it("matches one order by consignment id and the rest by order id", () => {
    const built = reconcileSample();
    const byInvoice = Object.fromEntries(built.reconciliation.results.map((r) => [r.order.orderId, r]));
    expect(byInvoice["VST-108"].matchedBy).toBe("consignment_id");
    expect(byInvoice["VST-101"].matchedBy).toBe("order_id");
    expect(byInvoice["VST-107"].matchedBy).toBe("none");
  });

  it("works out a sensible outstanding total", () => {
    const built = reconcileSample();
    // Owed: 180 short on VST-102, plus the full 1405 unpaid on VST-104.
    expect(built.reconciliation.summary.outstanding).toBe(1585);
  });
});
