import { describe, expect, it } from "vitest";
import { validateOrderRows, validatePayoutLineRows } from "./validate";

const orderMapping = {
  orderId: "Order Id",
  codAmount: "COD Amount",
  phone: "Phone",
  customerName: "Customer Name",
  consignmentId: "Consignment Id",
  date: "Date",
};

describe("validateOrderRows", () => {
  it("builds a valid Order from a clean row", () => {
    const rows = [
      {
        "Order Id": "VST-1",
        "COD Amount": "৳1,250",
        Phone: "01712345678",
        "Customer Name": "Rahim",
        "Consignment Id": "CN-9",
        Date: "2026-12-01",
      },
    ];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([
      {
        orderId: "VST-1",
        codAmount: 1250,
        phone: "01712345678",
        customerName: "Rahim",
        consignmentId: "CN-9",
        date: "2026-12-01",
      },
    ]);
  });

  it("drops a row with no order id and reports a blocking error", () => {
    const rows = [{ "Order Id": "", "COD Amount": "1250" }];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([{ row: 1, field: "orderId", message: "Missing order id", blocking: true }]);
  });

  it("drops a row with an unusable COD amount and reports a blocking error", () => {
    const rows = [{ "Order Id": "VST-1", "COD Amount": "not a number" }];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      { row: 1, field: "codAmount", message: '"not a number" is not a usable amount', blocking: true },
    ]);
  });

  it("drops a row with a missing COD amount", () => {
    const rows = [{ "Order Id": "VST-1", "COD Amount": "" }];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([{ row: 1, field: "codAmount", message: "Missing COD amount", blocking: true }]);
  });

  it("keeps a row with a bad phone number, flagging it as non-blocking", () => {
    const rows = [{ "Order Id": "VST-1", "COD Amount": "1250", Phone: "12345" }];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.rows).toEqual([{ orderId: "VST-1", codAmount: 1250, phone: undefined }]);
    expect(result.errors).toEqual([
      { row: 1, field: "phone", message: '"12345" is not a valid Bangladeshi phone number', blocking: false },
    ]);
  });

  it("does not report a phone error when phone is simply blank", () => {
    const rows = [{ "Order Id": "VST-1", "COD Amount": "1250", Phone: "" }];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.errors).toEqual([]);
    expect(result.rows[0].phone).toBeUndefined();
  });

  it("numbers rows 1-based and reports every row's errors independently", () => {
    const rows = [
      { "Order Id": "VST-1", "COD Amount": "1250" },
      { "Order Id": "", "COD Amount": "900" },
      { "Order Id": "VST-3", "COD Amount": "500" },
    ];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.rows).toHaveLength(2);
    expect(result.rows.map((r) => r.orderId)).toEqual(["VST-1", "VST-3"]);
    expect(result.errors).toEqual([{ row: 2, field: "orderId", message: "Missing order id", blocking: true }]);
  });

  it("collects more than one error for the same row", () => {
    const rows = [{ "Order Id": "", "COD Amount": "bad", Phone: "123" }];
    const result = validateOrderRows(orderMapping, rows);
    expect(result.rows).toEqual([]);
    expect(result.errors).toHaveLength(3);
    expect(result.errors.every((e) => e.row === 1)).toBe(true);
  });
});

const payoutMapping = {
  orderId: "Order Id",
  consignmentId: "Consignment Id",
  phone: "Phone",
  status: "Status",
  collected: "Collected",
  deliveryCharge: "Delivery Charge",
  codCharge: "COD Charge",
  paid: "Paid",
  paidOn: "Paid On",
};

describe("validatePayoutLineRows", () => {
  it("builds a valid PayoutLine from a clean row", () => {
    const rows = [
      {
        "Order Id": "VST-1",
        "Consignment Id": "CN-9",
        Phone: "01712345678",
        Status: "Delivered",
        Collected: "1250",
        "Delivery Charge": "60",
        "COD Charge": "15",
        Paid: "1175",
        "Paid On": "2026-12-02",
      },
    ];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([
      {
        orderId: "VST-1",
        consignmentId: "CN-9",
        phone: "01712345678",
        status: "delivered",
        collected: 1250,
        deliveryCharge: 60,
        codCharge: 15,
        paid: 1175,
        paidOn: "2026-12-02",
      },
    ]);
  });

  it("defaults deliveryCharge and codCharge to 0 when the courier doesn't break them out", () => {
    const rows = [{ Status: "Delivered", Collected: "1250", Paid: "1175" }];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.errors).toEqual([]);
    expect(result.rows[0].deliveryCharge).toBe(0);
    expect(result.rows[0].codCharge).toBe(0);
  });

  it("drops a row with an unrecognised status", () => {
    const rows = [{ Status: "Out for delivery", Collected: "1250", Paid: "1175" }];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      { row: 1, field: "status", message: '"Out for delivery" is not a recognised delivery status', blocking: true },
    ]);
  });

  it("drops a row missing status, collected or paid, reporting each", () => {
    const rows = [{ Status: "", Collected: "", Paid: "" }];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      { row: 1, field: "status", message: "Missing delivery status", blocking: true },
      { row: 1, field: "collected", message: "Missing collected amount", blocking: true },
      { row: 1, field: "paid", message: "Missing paid amount", blocking: true },
    ]);
  });

  it("flags a bad deliveryCharge/codCharge without dropping the row", () => {
    const rows = [
      {
        Status: "Delivered",
        Collected: "1250",
        Paid: "1175",
        "Delivery Charge": "garbage",
        "COD Charge": "also garbage",
      },
    ];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].deliveryCharge).toBe(0);
    expect(result.rows[0].codCharge).toBe(0);
    expect(result.errors).toEqual([
      { row: 1, field: "deliveryCharge", message: '"garbage" is not a usable amount', blocking: false },
      { row: 1, field: "codCharge", message: '"also garbage" is not a usable amount', blocking: false },
    ]);
  });

  it("keeps a row with a bad phone number, flagging it as non-blocking", () => {
    const rows = [{ Status: "Delivered", Collected: "1250", Paid: "1175", Phone: "12345" }];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].phone).toBeUndefined();
    expect(result.errors).toEqual([
      { row: 1, field: "phone", message: '"12345" is not a valid Bangladeshi phone number', blocking: false },
    ]);
  });

  it("recognises Bangla status text in a real-looking row", () => {
    const rows = [{ Status: "ডেলিভারড", Collected: "৳৫০০", Paid: "৳৪৫০" }];
    const result = validatePayoutLineRows(payoutMapping, rows);
    expect(result.errors).toEqual([]);
    expect(result.rows[0]).toMatchObject({ status: "delivered", collected: 500, paid: 450 });
  });
});
