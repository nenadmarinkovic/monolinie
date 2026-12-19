import type { Metadata } from "next";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight02Icon, BubbleChatIcon, Task01Icon } from "@hugeicons/core-free-icons";
import type { EmptyIcon } from "@/components/portal/empty-note";
import { PortalPage } from "@/components/portal/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLang, getText } from "@/lib/lang";
import { HOW, INVOICES, STAGE } from "@/text/portal";
import { cn } from "cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(HOW)).title} · Monolinie` };
}

const CLIENT_TURN: readonly string[] = ["PROPOSAL", "REVIEW"];

export default async function HowItWorksPage() {
  const lang = await getLang();
  const t = HOW[lang];

  return (
    <PortalPage title={t.title} description={t.description} descriptionClassName="text-balance">
      <div className="flex flex-col gap-6">
        <Stages />
        <section aria-labelledby="which" className="flex flex-col gap-3 pt-4">
          <h2 id="which" className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
            {t.whichTitle}
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Kind copy={t.request} icon={Task01Icon} href="/portal/requests" />
            <Kind copy={t.message} icon={BubbleChatIcon} href="/portal/messages" />
          </div>
        </section>
        <Card className="mt-4 gap-6 py-6">
          <CardHeader className="px-6">
            <CardTitle>{t.invoicesTitle}</CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <ol className="grid gap-x-10 gap-y-6 md:grid-cols-3">
              {INVOICES[lang].steps.map((step, index) => (
                <li key={step.title} className="flex flex-col gap-1 text-[15px] leading-snug">
                  <span className="text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <p className="text-[16px] font-medium">{step.title}</p>
                  <p className="text-pretty text-muted-foreground">{step.detail}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card className="gap-3 py-6">
          <CardHeader className="px-6">
            <CardTitle>{t.questionsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <Accordion type="single" collapsible className="-mb-3 divide-y divide-border">
              {t.questions.map((item) => (
                <AccordionItem key={item.q} value={item.q}>
                  <AccordionTrigger className="group/faq cursor-pointer gap-4 py-3.5 text-[16px] font-medium">
                    {item.q}
                    <HugeiconsIcon
                      icon={Add01Icon}
                      strokeWidth={1.8}
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-300 ease-(--ease-glide) group-aria-expanded/faq:rotate-45 motion-reduce:transition-none"
                    />
                  </AccordionTrigger>
                  <AccordionContent className="max-w-[62ch] pb-4 text-[15px] leading-relaxed text-pretty text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </PortalPage>
  );
}

async function Stages() {
  const lang = await getLang();
  const t = HOW[lang];
  const steps = STAGE[lang].steps;
  const last = t.stages.length - 1;

  return (
    <Card className="gap-7 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          {t.stagesTitle}
          <span className="flex items-center gap-5 text-[14px] font-normal text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-1 w-5 rounded-full bg-ink" />
              {t.studioTurn}
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-1 w-5 rounded-full bg-[#5b84f1]" />
              {t.yourTurn}
            </span>
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6">
        <ol className="grid lg:grid-cols-5 lg:grid-rows-[auto_auto_auto] lg:gap-y-4">
          {t.stages.map((stage, index) => {
            const yours = CLIENT_TURN.includes(stage.key);
            return (
              <li key={stage.key} className="relative flex flex-col gap-4 max-lg:pb-9 max-lg:pl-6 max-lg:last:pb-0 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:pt-6 lg:pr-6">
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-0 left-0 max-lg:h-full max-lg:w-1 lg:h-1 lg:w-full",
                    index === 0 && "max-lg:rounded-t-full lg:rounded-l-full",
                    index === last && "max-lg:rounded-b-full lg:rounded-r-full",
                    yours ? "bg-[#5b84f1]" : "bg-ink",
                  )}
                />
                <div className="flex flex-col gap-1">
                  <h3 className="text-[19px] leading-snug font-medium tracking-[-0.01em]">
                    {steps[stage.key as keyof typeof steps]}
                    {yours && <span className="sr-only"> ({t.yourTurn})</span>}
                  </h3>
                  <p className="text-[14px] text-pretty text-muted-foreground">{stage.time}</p>
                </div>
                <p className="flex flex-col gap-0.5 text-[15px] leading-snug">
                  <span className="text-muted-foreground">{t.studio}</span>
                  <span className="text-pretty">{stage.studio}</span>
                </p>
                <p className="flex flex-col gap-0.5 text-[15px] leading-snug">
                  <span className="text-muted-foreground">{t.you}</span>
                  <span className="text-pretty">{stage.you}</span>
                </p>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

function Kind({ copy, icon, href }: { copy: (typeof HOW)["en"]["request"]; icon: EmptyIcon; href: string }) {
  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex items-center gap-2.5">
          <HugeiconsIcon icon={icon} strokeWidth={1.8} aria-hidden className="size-5 text-muted-foreground" />
          {copy.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5 px-6">
        <p className="text-[16px] text-pretty">{copy.detail}</p>
        <ul className="flex flex-col gap-2 text-[15px] text-muted-foreground">
          {copy.examples.map((example) => (
            <li key={example}>{example}</li>
          ))}
        </ul>
        <p className="text-[15px] text-pretty text-muted-foreground">{copy.note}</p>
        <Button variant="outline" size="sm" asChild className="mt-auto self-start">
          <Link href={href}>
            {copy.action}
            <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.8} aria-hidden data-icon="inline-end" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
