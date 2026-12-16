"use client";

import { useId, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { BODY, INDEX, ITEM, index } from "@/components/site/styles";

export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div data-faq className="flex flex-col">
      {items.map((item, n) => {
        const active = open === n;
        return (
          <div key={item.q}>
            <h4>
              <button
                type="button"
                id={`${id}-q${n}`}
                aria-expanded={active}
                aria-controls={`${id}-a${n}`}
                onClick={() => setOpen(active ? null : n)}
                className="group/faq grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg py-3 text-left outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-3 focus-visible:ring-ink/25 max-sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <span className={`${INDEX} max-sm:hidden`}>{index(n)}</span>
                <span className={`${ITEM} transition-colors duration-300 group-hover/faq:text-ink ${active ? "text-ink" : "text-muted-foreground"}`}>
                  {item.q}
                </span>
                <span
                  className={`grid size-9 place-items-center rounded-full bg-ink/6 transition-[background-color,rotate] duration-450 ease-(--ease-glide) group-hover/faq:bg-ink/10 motion-reduce:transition-none ${active ? "rotate-45" : ""}`}
                >
                  <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} aria-hidden />
                </span>
              </button>
            </h4>
            <div
              id={`${id}-a${n}`}
              role="region"
              aria-labelledby={`${id}-q${n}`}
              inert={!active}
              className={`grid transition-[grid-template-rows] duration-450 ease-(--ease-glide) motion-reduce:transition-none ${active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <p
                  className={`max-w-[34em] pt-1 pb-6 pl-14 transition-[opacity,translate] ease-(--ease-glide) motion-reduce:transition-none max-sm:pl-0 ${BODY} ${active ? "translate-y-0 opacity-100 delay-75 duration-450" : "-translate-y-1 opacity-0 duration-200"}`}
                >
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
