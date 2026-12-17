import { getText } from "@/lib/lang";
import { PORTAL } from "@/text/portal";

export async function NextSteps({ steps, children }: { steps: readonly { title: string; detail: string }[]; children?: React.ReactNode }) {
  const t = await getText(PORTAL);
  return (
    <div className="flex flex-col gap-5 max-lg:hidden">
      <h2 className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{t.whatNext}</h2>
      <ol className="flex flex-col gap-5">
        {steps.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-1 text-[15px] leading-snug">
            <span className="text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
            <p className="font-medium">{step.title}</p>
            <p className="text-muted-foreground">{step.detail}</p>
          </li>
        ))}
      </ol>
      {children}
    </div>
  );
}
