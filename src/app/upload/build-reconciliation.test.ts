import { describe, expect, it } from "vitest";
import { buildReconciliation } from "./build-reconciliation";

const orderMapping = { orderId: "Invoice", codAmount: "COD Amount", phone: "Phone" };
const payoutMapping = {
  orderId: "Invoice",
  status: "Status",
  collected: "Collected Amount",
  deliveryCharge: "Delivery Charge",
  codCharge: "COD Charge",
  paid: "Paid Amount",
};

describe("buildReconciliation", () => {
  it("validates both files and reconciles the results", () => {
    const orderRows = [
      { Invoice: "VST-1", "COD Amount": "1250", Phone: "01712345678" },
      { Invoice: "VST-2", "COD Amount": "900", Phone: "01812345678" },
    ];
    const payoutRows = [
      { Invoice: "VST-1", Status: "Delivered", "Collected Amount": "1250", "Delivery Charge": "60", "COD Charge": "12", "Paid Amount": "1178" },
      { Invoice: "VST-2", Status: "Returned", "Collected Amount": "0", "Delivery Charge": "60", "COD Charge": "0", "Paid Amount": "-60" },
    ];

    const { reconciliation, orderErrors, payoutErrors } = buildReconciliation(
      orderMapping,
      orderRows,
      payoutMapping,
      payoutRows,
    );

    expect(orderErrors).toEqual([]);
    expect(payoutErrors).toEqual([]);
    expect(reconciliation.results).toHaveLength(2);
    expect(reconciliation.results.map((r) => r.status).sort()).toEqual(["paid", "returned"]);
    expect(reconciliation.summary.orders).toBe(2);
  });

  it("drops a row that fails validation and reports why, without failing the whole run", () => {
    const orderRows = [
      { Invoice: "VST-1", "COD Amount": "1250", Phone: "01712345678" },
      { Invoice: "", "COD Amount": "900", Phone: "01812345678" }, // missing order id
    ];
    const payoutRows = [
      { Invoice: "VST-1", Status: "Delivered", "Collected Amount": "1250", "Delivery Charge": "60", "COD Charge": "12", "Paid Amount": "1178" },
    ];

    const { reconciliation, orderErrors } = buildReconciliation(orderMapping, orderRows, payoutMapping, payoutRows);

    expect(orderErrors).toHaveLength(1);
    expect(orderErrors[0].field).toBe("orderId");
    expect(reconciliation.results).toHaveLength(1);
    expect(reconciliation.results[0].order.orderId).toBe("VST-1");
  });

  it("reports unmatched payout lines", () => {
    const orderRows = [{ Invoice: "VST-1", "COD Amount": "1250", Phone: "01712345678" }];
    const payoutRows = [
      { Invoice: "VST-1", Status: "Delivered", "Collected Amount": "1250", "Delivery Charge": "60", "COD Charge": "12", "Paid Amount": "1178" },
      { Invoice: "VST-404", Status: "Delivered", "Collected Amount": "500", "Delivery Charge": "60", "COD Charge": "5", "Paid Amount": "435" },
    ];

    const { reconciliation } = buildReconciliation(orderMapping, orderRows, payoutMapping, payoutRows);
    expect(reconciliation.unmatchedLines).toHaveLength(1);
    expect(reconciliation.unmatchedLines[0].orderId).toBe("VST-404");
  });
});
