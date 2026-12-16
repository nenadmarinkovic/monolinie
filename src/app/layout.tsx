import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const untitledSans = localFont({
  src: [
    { path: "./fonts/untitled-sans-regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/untitled-sans-medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-untitled-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

const tiempos = localFont({
  src: "./fonts/tiempos-text-regular.woff2",
  weight: "400",
  variable: "--font-tiempos",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  title: "Monolinie",
  description: "Monolinie — software studio",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${untitledSans.variable} ${tiempos.variable}`}>
      <body className="min-h-dvh bg-ground font-sans text-ink antialiased">
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
