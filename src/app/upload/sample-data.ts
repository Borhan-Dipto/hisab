/**
 * A small synthetic dataset for the "try with sample data" button and the sample-file downloads —
 * one shop's orders and the matching courier payout report. Deliberately covers all seven result
 * statuses the engine can produce (paid, short paid, over paid, unpaid, returned, partial,
 * pending) and two of the three match methods (order id and consignment id), so a first-time
 * visitor sees the whole app working without bringing their own CSVs. No real shop or customer
 * data — every name, phone number and amount here is made up.
 */
export const SAMPLE_ORDERS_CSV = `Invoice,COD Amount,Customer Name,Phone,Consignment No,Order Date
VST-101,1200,Rafiq Islam,01711000001,,2026-11-28
VST-102,950,Sharmin Akter,01812000002,,2026-11-29
VST-103,500,Jahangir Alam,01911000003,,2026-11-30
VST-104,1500,Nusrat Jahan,01611000004,,2026-12-01
VST-105,800,Kamal Hossain,01511000005,,2026-12-01
VST-106,1000,তাসলিমা বেগম,01711000006,,2026-12-02
VST-107,650,Mizanur Rahman,01812000007,,2026-12-03
VST-108,1100,Farzana Yasmin,,CN-108,2026-12-02
`;

export const SAMPLE_PAYOUT_CSV = `Invoice,Status,Collected Amount,Delivery Charge,COD Charge,Paid Amount,Consignment No
VST-101,Delivered,1200,70,12,1118,
VST-102,Delivered,950,60,10,700,
VST-103,Delivered,500,60,5,500,
VST-104,Delivered,1500,80,15,0,
VST-105,Returned,0,50,0,-50,
VST-106,Partial,400,60,4,336,
,Delivered,1100,70,11,1019,CN-108
`;
