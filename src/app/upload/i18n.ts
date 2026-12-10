/**
 * The Bangla/English interface toggle's string table. Every piece of on-screen chrome a shop
 * owner reads day to day — headings, buttons, dropzone and table labels, the detail-panel
 * explanation, status words — switches language here. Two things deliberately stay in English
 * regardless of locale: the exported CSV's own column headers (a data-interchange format, not
 * "the interface"), and the handful of narrow technical column-mapping error messages from
 * `src/lib/mapping/apply.ts` (e.g. "X is mapped to a column that doesn't exist") — those are
 * edge-case troubleshooting text a shop owner rarely sees in normal use; translating them means
 * threading a locale through an already-tested pure `src/lib` function, left for later.
 *
 * `UiStrings` is a plain TypeScript interface rather than a runtime schema on purpose: because
 * `STRINGS` below is typed as `Record<Locale, UiStrings>`, the compiler itself refuses a locale
 * that's missing an entry or has the wrong shape — no separate "do both locales have the same
 * keys" test can get out of sync with the real dictionary the way a hand-maintained one could.
 */
export type Locale = "en" | "bn";

export const DEFAULT_LOCALE: Locale = "en";

export interface UiStrings {
  appTitle: string;
  appIntro: string;
  landingProblemHeading: string;
  landingProblemBody: string;
  landingStepsHeading: string;
  landingStep1Title: string;
  landingStep1Body: string;
  landingStep2Title: string;
  landingStep2Body: string;
  landingStep3Title: string;
  landingStep3Body: string;
  landingPrivacyNote: string;
  sampleBannerIntro: string;
  trySampleButton: string;
  downloadSampleOrders: string;
  downloadSamplePayout: string;
  ordersDropzoneLabel: string;
  ordersDropzoneHint: string;
  payoutDropzoneLabel: string;
  payoutDropzoneHint: string;
  dropzonePrompt: string;
  fileReadError: string;
  rowsRead: (n: number) => string;
  rowsReadWithProblems: (rows: number, problems: number) => string;
  mappingIntro: string;
  detectedPresetNote: (courierName: string) => string;
  ordersMappingTitle: string;
  payoutMappingTitle: string;
  mappingAllMatched: string;
  mappingNeedsMatch: (n: number) => string;
  requiredSr: string;
  notMapped: string;
  resultsHeading: string;
  droppedRowsWarning: (n: number) => string;
  unmatchedLinesWarning: (n: number) => string;
  statusFilterLabel: string;
  allStatusesOption: (n: number) => string;
  searchLabel: string;
  searchPlaceholder: string;
  showingOfOrders: (shown: number, total: number) => string;
  exportAll: string;
  exportRows: (n: number) => string;
  noResultsMatch: string;
  columnOrder: string;
  columnStatus: string;
  columnCollected: string;
  columnFees: string;
  columnExpected: string;
  columnPaid: string;
  columnDifference: string;
  detailsColumnSr: string;
  showDetailsFor: (orderId: string) => string;
  hideDetailsFor: (orderId: string) => string;
  cardBilled: string;
  cardCollected: string;
  cardFees: string;
  cardPaid: string;
  cardOutstanding: string;
  printReportButton: string;
  printReportTitle: string;
  printPeriodLabel: string;
  printPeriodPlaceholder: string;
  printGeneratedOn: (date: string) => string;
  printOrderCount: (n: number) => string;
  printNow: string;
  printClose: string;
  themeToggleGroupLabel: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  skipToContent: string;
}

export const STRINGS: Record<Locale, UiStrings> = {
  en: {
    appTitle: "Hisab",
    appIntro: "Match your courier's cash-on-delivery payouts against your orders and see what you are still owed.",
    landingProblemHeading: "The problem",
    landingProblemBody:
      "Couriers settle cash-on-delivery payouts in their own CSV, in their own format — and shops rarely have time to check it against their own order book by hand. Shortfalls, missed payouts and return-charge disputes go unnoticed for weeks.",
    landingStepsHeading: "How it works",
    landingStep1Title: "1. Upload two CSVs",
    landingStep1Body: "Your own order list, and the payout report your courier sent you.",
    landingStep2Title: "2. Check the column mapping",
    landingStep2Body: "Hisab guesses which column is which — fix anything it got wrong.",
    landingStep3Title: "3. See what you're still owed",
    landingStep3Body: "A full breakdown per order, plus the total still outstanding.",
    landingPrivacyNote: "Everything runs in your browser — your order and customer data is never uploaded anywhere.",
    sampleBannerIntro:
      "New here? Load a made-up shop's orders and payout report to see how reconciliation works, or download the two files to see the format hisab expects.",
    trySampleButton: "Try with sample data",
    downloadSampleOrders: "Download sample orders.csv",
    downloadSamplePayout: "Download sample payout.csv",
    ordersDropzoneLabel: "Orders CSV",
    ordersDropzoneHint: "The order list you export from your own shop or sales channel.",
    payoutDropzoneLabel: "Payout CSV",
    payoutDropzoneHint: "The settlement or payout report your courier sent you.",
    dropzonePrompt: "Drop a CSV file here, or click to choose one",
    fileReadError: "Could not read this file. Try exporting it again.",
    rowsRead: (n) => `${n} row${n === 1 ? "" : "s"} read`,
    rowsReadWithProblems: (rows, problems) =>
      `${rows} row${rows === 1 ? "" : "s"} read, ${problems} problem${problems === 1 ? "" : "s"} found`,
    mappingIntro:
      "We've guessed which column is which below — check them and fix anything that's wrong before continuing.",
    detectedPresetNote: (courierName) =>
      `Detected: ${courierName} payout report format — unverified, please confirm the mapping below against a real export.`,
    ordersMappingTitle: "Orders CSV columns",
    payoutMappingTitle: "Payout CSV columns",
    mappingAllMatched: "All required columns are matched.",
    mappingNeedsMatch: (n) => `${n} required column${n === 1 ? " needs" : "s need"} a match.`,
    requiredSr: "(required)",
    notMapped: "Not mapped",
    resultsHeading: "Results",
    droppedRowsWarning: (n) =>
      `${n} row${n === 1 ? "" : "s"} had a problem and ${n === 1 ? "was" : "were"} left out — fix the file and upload it again to include them.`,
    unmatchedLinesWarning: (n) =>
      `${n} payout line${n === 1 ? "" : "s"} didn't match any order — worth checking with the courier.`,
    statusFilterLabel: "Status",
    allStatusesOption: (n) => `All statuses (${n})`,
    searchLabel: "Search",
    searchPlaceholder: "Order ID, phone or name",
    showingOfOrders: (shown, total) => `Showing ${shown} of ${total} order${total === 1 ? "" : "s"}`,
    exportAll: "Export CSV",
    exportRows: (n) => `Export ${n} rows`,
    noResultsMatch: "No orders match this filter.",
    columnOrder: "Order",
    columnStatus: "Status",
    columnCollected: "Collected",
    columnFees: "Fees",
    columnExpected: "Expected",
    columnPaid: "Paid",
    columnDifference: "Difference",
    detailsColumnSr: "Details",
    showDetailsFor: (orderId) => `Show details for order ${orderId}`,
    hideDetailsFor: (orderId) => `Hide details for order ${orderId}`,
    cardBilled: "Billed (COD)",
    cardCollected: "Collected",
    cardFees: "Courier fees",
    cardPaid: "Paid out",
    cardOutstanding: "Still owed",
    printReportButton: "Print report",
    printReportTitle: "Payout reconciliation report",
    printPeriodLabel: "Payout period",
    printPeriodPlaceholder: "e.g. 1–15 December 2026",
    printGeneratedOn: (date) => `Generated on ${date}`,
    printOrderCount: (n) => `${n} order${n === 1 ? "" : "s"}`,
    printNow: "Print",
    printClose: "Close",
    themeToggleGroupLabel: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    skipToContent: "Skip to upload",
  },
  bn: {
    appTitle: "হিসাব",
    appIntro: "আপনার কুরিয়ারের ক্যাশ-অন-ডেলিভারি পেআউট আপনার অর্ডারের সাথে মিলিয়ে দেখুন আপনি এখনো কত টাকা পাবেন।",
    landingProblemHeading: "সমস্যাটা কী",
    landingProblemBody:
      "কুরিয়ার তাদের নিজস্ব ফরম্যাটে পেআউট হিসাব পাঠায়, আর শপগুলোর হাতে সময় থাকে না সেটা নিজেদের অর্ডারের সাথে মিলিয়ে দেখার। এর ফলে কম টাকা পাওয়া, বাদ পড়া পেআউট বা রিটার্ন চার্জের গরমিল সপ্তাহের পর সপ্তাহ ধরা পড়ে না।",
    landingStepsHeading: "যেভাবে কাজ করে",
    landingStep1Title: "১. দুটো CSV আপলোড করুন",
    landingStep1Body: "আপনার নিজের অর্ডার লিস্ট, আর আপনার কুরিয়ারের পাঠানো পেআউট রিপোর্ট।",
    landingStep2Title: "২. কলাম ম্যাপিং যাচাই করুন",
    landingStep2Body: "hisab অনুমান করে কোন কলাম কোনটা — ভুল থাকলে ঠিক করে নিন।",
    landingStep3Title: "৩. দেখুন কত টাকা এখনো বকেয়া",
    landingStep3Body: "প্রতিটা অর্ডারের পূর্ণ হিসাব, আর মোট কত টাকা বাকি আছে তার যোগফল।",
    landingPrivacyNote: "সবকিছু আপনার ব্রাউজারেই চলে — আপনার অর্ডার বা কাস্টমারের তথ্য কখনো কোনো সার্ভারে পাঠানো হয় না।",
    sampleBannerIntro:
      "নতুন? একটা বানানো শপের অর্ডার আর পেআউট রিপোর্ট লোড করে দেখে নিন রিকনসিলিয়েশন কীভাবে কাজ করে, অথবা ফাইল দুটো ডাউনলোড করে hisab-এর প্রত্যাশিত ফরম্যাট দেখুন।",
    trySampleButton: "নমুনা ডেটা দিয়ে দেখুন",
    downloadSampleOrders: "নমুনা orders.csv ডাউনলোড করুন",
    downloadSamplePayout: "নমুনা payout.csv ডাউনলোড করুন",
    ordersDropzoneLabel: "অর্ডার CSV",
    ordersDropzoneHint: "আপনার নিজের শপ বা সেলস চ্যানেল থেকে এক্সপোর্ট করা অর্ডার লিস্ট।",
    payoutDropzoneLabel: "পেআউট CSV",
    payoutDropzoneHint: "আপনার কুরিয়ার পাঠানো সেটেলমেন্ট বা পেআউট রিপোর্ট।",
    dropzonePrompt: "এখানে একটা CSV ফাইল ড্রপ করুন, অথবা ক্লিক করে বেছে নিন",
    fileReadError: "এই ফাইলটা পড়া যায়নি। আবার এক্সপোর্ট করে চেষ্টা করুন।",
    rowsRead: (n) => `${n}টা রো পড়া হয়েছে`,
    rowsReadWithProblems: (rows, problems) => `${rows}টা রো পড়া হয়েছে, ${problems}টা সমস্যা পাওয়া গেছে`,
    mappingIntro: "নিচে কোন কলাম কোনটা তা অনুমান করা হয়েছে — এগিয়ে যাওয়ার আগে যাচাই করে ভুল থাকলে ঠিক করে নিন।",
    detectedPresetNote: (courierName) =>
      `সনাক্ত হয়েছে: ${courierName}-এর পেআউট রিপোর্ট ফরম্যাট — যাচাই করা হয়নি, নিচের ম্যাপিং একটা বাস্তব এক্সপোর্টের সাথে মিলিয়ে নিশ্চিত করুন।`,
    ordersMappingTitle: "অর্ডার CSV-এর কলাম",
    payoutMappingTitle: "পেআউট CSV-এর কলাম",
    mappingAllMatched: "প্রয়োজনীয় সব কলাম মিলে গেছে।",
    mappingNeedsMatch: (n) => `${n}টা প্রয়োজনীয় কলাম এখনো মেলানো বাকি।`,
    requiredSr: "(আবশ্যক)",
    notMapped: "মেলানো হয়নি",
    resultsHeading: "ফলাফল",
    droppedRowsWarning: (n) =>
      `${n}টা রো-তে সমস্যা থাকায় বাদ দেওয়া হয়েছে — ফাইল ঠিক করে আবার আপলোড করলে সেগুলো যোগ হবে।`,
    unmatchedLinesWarning: (n) => `${n}টা পেআউট লাইন কোনো অর্ডারের সাথে মেলেনি — কুরিয়ারের সাথে যাচাই করে দেখা ভালো।`,
    statusFilterLabel: "স্ট্যাটাস",
    allStatusesOption: (n) => `সব স্ট্যাটাস (${n})`,
    searchLabel: "খুঁজুন",
    searchPlaceholder: "অর্ডার আইডি, ফোন বা নাম",
    showingOfOrders: (shown, total) => `${total}টার মধ্যে ${shown}টা অর্ডার দেখানো হচ্ছে`,
    exportAll: "CSV এক্সপোর্ট করুন",
    exportRows: (n) => `${n}টা রো এক্সপোর্ট করুন`,
    noResultsMatch: "এই ফিল্টারে কোনো অর্ডার নেই।",
    columnOrder: "অর্ডার",
    columnStatus: "স্ট্যাটাস",
    columnCollected: "সংগৃহীত",
    columnFees: "ফি",
    columnExpected: "প্রত্যাশিত",
    columnPaid: "পরিশোধিত",
    columnDifference: "পার্থক্য",
    detailsColumnSr: "বিস্তারিত",
    showDetailsFor: (orderId) => `অর্ডার ${orderId}-এর বিস্তারিত দেখান`,
    hideDetailsFor: (orderId) => `অর্ডার ${orderId}-এর বিস্তারিত লুকান`,
    cardBilled: "বিল করা (COD)",
    cardCollected: "সংগৃহীত",
    cardFees: "কুরিয়ার ফি",
    cardPaid: "পরিশোধিত",
    cardOutstanding: "এখনো বকেয়া",
    printReportButton: "রিপোর্ট প্রিন্ট করুন",
    printReportTitle: "পেআউট রিকনসিলিয়েশন রিপোর্ট",
    printPeriodLabel: "পেআউট পিরিয়ড",
    printPeriodPlaceholder: "যেমন 1–15 ডিসেম্বর 2026",
    printGeneratedOn: (date) => `${date} তারিখে তৈরি`,
    printOrderCount: (n) => `${n}টা অর্ডার`,
    printNow: "প্রিন্ট করুন",
    printClose: "বন্ধ করুন",
    themeToggleGroupLabel: "থিম",
    themeLight: "লাইট",
    themeDark: "ডার্ক",
    themeSystem: "সিস্টেম",
    skipToContent: "আপলোডে যান",
  },
};
