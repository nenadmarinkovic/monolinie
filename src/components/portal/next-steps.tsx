import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { getText } from "@/lib/lang";
import { PORTAL } from "@/text/portal";

type Step = { title: string; detail: string };

function Steps({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="flex flex-col gap-5">
      {steps.map((step, index) => (
        <li key={step.title} className="flex flex-col gap-1 text-[15px] leading-snug">
          <span className="text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
          <p className="font-medium">{step.title}</p>
          <p className="text-muted-foreground">{step.detail}</p>
        </li>
      ))}
    </ol>
  );
}

export async function NextSteps({ steps, heading: title, children }: { steps: readonly Step[]; heading?: string; children?: React.ReactNode }) {
  const t = await getText(PORTAL);
  const heading = "text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase";
  return (
    <>
      <div className="flex flex-col gap-5 max-lg:hidden">
        <h2 className={heading}>{title ?? t.whatNext}</h2>
        <Steps steps={steps} />
        {children}
      </div>
      <details className="group rounded-[20px] bg-tile px-5 py-4 shadow-[inset_0_0_0_1px_var(--hair)] lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 select-none [&::-webkit-details-marker]:hidden">
          <span className={heading}>{title ?? t.whatNext}</span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={16}
            strokeWidth={1.8}
            className="text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="pt-5">
          <Steps steps={steps} />
          {children}
        </div>
      </details>
    </>
  );
}
