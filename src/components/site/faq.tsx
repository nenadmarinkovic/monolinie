import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { BODY, INDEX, ITEM, index } from "@/components/site/styles";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <Accordion type="single" collapsible defaultValue={items[0]?.q}>
      {items.map((item, n) => (
        <AccordionItem key={item.q} value={item.q}>
          <AccordionTrigger className="group/faq grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-4 max-sm:grid-cols-[minmax(0,1fr)_auto]">
            <span className={`${INDEX} max-sm:hidden`}>{index(n)}</span>
            <span
              className={`${ITEM} text-muted-foreground transition-colors duration-300 group-hover/faq:text-ink group-aria-expanded/faq:text-ink`}
            >
              {item.q}
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-ink/6 transition-[background-color,rotate] duration-450 ease-(--ease-glide) group-hover/faq:bg-ink/10 group-aria-expanded/faq:rotate-45 motion-reduce:transition-none">
              <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} aria-hidden />
            </span>
          </AccordionTrigger>
          <AccordionContent className={`max-w-[34em] pt-1 pb-6 pl-14 max-sm:pl-0 ${BODY}`}>{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
