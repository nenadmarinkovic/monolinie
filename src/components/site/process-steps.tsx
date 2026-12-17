"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { BLOCK } from "@/components/site/styles";
import { cn } from "cn";

type Stage = { title: string; time: string; text: string };

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

export function ProcessSteps({ stages, children }: { stages: Stage[]; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const stage = track.current?.firstElementChild as HTMLElement | null;
    const items = [...(list.current?.children ?? [])] as HTMLElement[];
    const lines = items.map((item) => item.querySelector<HTMLElement>("[data-line]"));
    const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--head")) || 0;
    let frame = 0;

    const draw = () => {
      frame = 0;
      if (!track.current || !stage || !list.current) return;
      const view = window.innerHeight;
      const top = (view + head - stage.offsetHeight) / 2;
      stage.style.top = `${top}px`;
      const room = track.current.offsetHeight - stage.offsetHeight;
      const boxes = items.map((item) => item.getBoundingClientRect());
      const row = boxes[0].top === boxes[1].top;
      let way: number;

      if (room > 1) {
        const pinned = top - track.current.getBoundingClientRect().top;
        way = clamp((pinned / room - 0.04) / 0.8) * (items.length - 1) - (pinned < 0 ? 0.01 : 0);
      } else if (row) {
        way = clamp((view * 0.85 - boxes[0].top) / (view * 0.5)) * (items.length - 1);
      } else {
        const pen = view * 0.6;
        const n = boxes.findLastIndex((box) => box.top <= pen);
        const gap = lines[n]?.parentElement?.getBoundingClientRect();
        way = n < 0 ? -1 : n + (gap ? clamp((pen - gap.top) / gap.height) * 0.999 : 0);
      }

      lines.forEach((line, n) => {
        if (line) line.style.transform = row ? `scaleX(${clamp(way - n)})` : `scaleY(${clamp(way - n)})`;
      });
      setReached(Math.floor(way + 0.02));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };

    schedule();
    const size = new ResizeObserver(schedule);
    if (stage) size.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={track} data-track>
      <div className="pin:sticky pin:top-(--head)">
        {children}
        <ol ref={list} data-process className={cn(BLOCK, "grid [--number:clamp(40px,3.8vw,58px)] lg:grid-cols-5")}>
          {stages.map(({ title, time, text }, n) => {
            const on = n <= reached;
            const tone = cn("transition-colors duration-400 motion-reduce:transition-none", on ? "text-ink" : "text-muted-foreground/55");
            return (
              <li key={title} data-on={on} className="relative flex flex-col items-center text-center lg:px-[clamp(8px,1vw,18px)]">
                <span aria-hidden className={cn("font-serif text-(length:--number) leading-none tracking-[-0.02em] lining-nums", tone)}>
                  {n + 1}
                </span>
                <h3 className={cn("mt-4 font-serif text-[clamp(24px,1.9vw,28px)] leading-[1.15] tracking-[-0.015em] lg:mt-6", tone)}>{title}</h3>
                <p className="mt-2 text-[15px] text-muted-foreground">{time}</p>
                <p className={cn("mt-4 max-w-[26em] text-[16px] leading-[1.5] text-balance transition-colors duration-400 motion-reduce:transition-none", on ? "text-ink" : "text-muted-foreground")}>{text}</p>
                {n < stages.length - 1 && (
                  <span
                    aria-hidden
                    className="relative my-6 block h-16 w-0.5 bg-ink/12 lg:absolute lg:top-[calc(var(--number)*0.5)] lg:left-[calc(50%+var(--number)*0.75)] lg:my-0 lg:h-0.5 lg:w-[calc(100%-var(--number)*1.5)]"
                  >
                    <span data-line className="absolute inset-0 origin-top-left bg-ink" style={{ transform: "scale(0)" }} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div aria-hidden className="hidden h-[150vh] pin:block" />
    </div>
  );
}
