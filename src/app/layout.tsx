import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const untitledSans = localFont({
  src: [
    { path: "./fonts/UntitledSansWeb-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/UntitledSansWeb-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-untitled-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  title: "Monolinie",
  description: "Monolinie — software studio",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={untitledSans.variable}>
      <body className="min-h-dvh bg-ground font-sans text-ink antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
