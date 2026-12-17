import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getText } from "@/lib/lang";
import { LEGAL } from "@/text/legal";

export async function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro?: React.ReactNode; children: React.ReactNode }) {
  const t = await getText(LEGAL);

  return (
    <>
      <Header />
      <main className="px-edge pt-[clamp(56px,8.3vw,120px)] pb-[clamp(64px,8.3vw,120px)]">
        <h1 className="font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
          {title}
        </h1>
        <p className="mt-4 text-[15px] text-muted-foreground">{t.updated} {updated}</p>
        {intro && <div className="mt-8 max-w-[38em] text-[clamp(17px,1.4vw,20px)] leading-normal text-muted-foreground">{intro}</div>}
        <div className="mt-14 max-w-240 max-sm:mt-10">{children}</div>
      </main>
      <Footer />
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-[minmax(160px,1fr)_3fr] gap-x-8 py-6 max-sm:grid-cols-1 max-sm:gap-y-2 max-sm:py-5">
      <h2 className="text-[16px] leading-normal font-medium">{title}</h2>
      <div className="flex max-w-[40em] flex-col gap-3 text-[16px] leading-relaxed text-ink/85 [&_a]:font-medium [&_a]:text-ink [&_a]:transition-colors [&_a:hover]:text-muted-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
        {children}
      </div>
    </section>
  );
}
