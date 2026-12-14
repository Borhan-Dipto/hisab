import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "./footer";

export const metadata: Metadata = {
  title: "Hisab — COD payout reconciliation",
  description: "Match courier cash-on-delivery payouts against your orders and see what you are still owed.",
};

/**
 * Applies the remembered theme (or the system preference, in "system" mode — the default) to
 * `<html>` before React hydrates, so the page never flashes the wrong appearance for a moment
 * after load. `use-theme.ts` keeps it in sync after that, in response to the Light/Dark/System
 * toggle or the OS preference changing while the page is open; this script only has to get the
 * very first paint right. Keep the storage key and "system"-means-no-value logic here in sync
 * with `theme-store.ts`'s `DEFAULT_THEME` — there's no way to share the actual constant with a
 * script tag that has to run standalone, before any of the app's JavaScript has loaded.
 */
const SET_INITIAL_THEME_SCRIPT = `(function(){try{
  var stored = localStorage.getItem("hisab:theme");
  var dark = stored === "dark" || (stored !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  if (dark) document.documentElement.classList.add("dark");
} catch (e) {}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SET_INITIAL_THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        {children}
        <Footer />
      </body>
    </html>
  );
}
