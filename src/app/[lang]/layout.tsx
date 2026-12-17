import type { Metadata } from "next";
import localFont from "next/font/local";
import { LangProvider } from "@/components/lang-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LANGS } from "@/lib/i18n";
import { getLang, getText } from "@/lib/lang";
import { SITE_URL } from "@/lib/nav";
import { COMMON } from "@/text/common";
import "../globals.css";

const untitledSans = localFont({
  src: [
    { path: "../fonts/untitled-sans-regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/untitled-sans-medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-untitled-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

const reckless = localFont({
  src: "../fonts/reckless-standard-m-trial.woff2",
  weight: "400",
  variable: "--font-reckless",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "size-adjust", value: "106%" }],
});

export async function generateMetadata(): Promise<Metadata> {
  const { description } = await getText(COMMON);
  return { metadataBase: new URL(SITE_URL), title: "Monolinie", description };
}

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();

  return (
    <html lang={lang} suppressHydrationWarning data-scroll-behavior="smooth" className={`${untitledSans.variable} ${reckless.variable}`}>
      <body className="relative min-h-dvh bg-page font-sans text-ink antialiased">
        <ThemeProvider>
          <LangProvider lang={lang}>
            <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
            <Toaster position="bottom-right" />
          </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
