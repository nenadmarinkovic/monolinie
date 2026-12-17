"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { ProcessScene, type SceneText } from "@/components/site/process-scene";
import { GRID } from "@/components/site/styles";

type Stage = { title: string; time: string; text: string };

const NAME = "font-serif text-[clamp(30px,2.9vw,44px)] leading-[1.1] tracking-[-0.02em] transition-colors duration-500";

function OwnScene({ step, text }: { step: number; text: SceneText }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSeen(entry.isIntersecting);
        if (entry.isIntersecting) observer.disconnect();
      },
      { threshold: 0.55 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="mt-8 lg:hidden">
      <ProcessScene step={seen ? step : step - 1} text={text} className="w-full" />
    </div>
  );
}

export function ProcessSteps({ stages, scene }: { stages: Stage[]; scene: SceneText }) {
  const list = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(-1);
  const current = Math.max(step, 0);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setStep(items.indexOf(entry.target));
      },
      { rootMargin: "-55% 0px -45% 0px" },
    );
    for (const item of items) observer.observe(item);

    let frame = 0;
    const draw = () => {
      frame = 0;
      const pen = window.innerHeight * 0.55;
      const lines = [...(list.current?.querySelectorAll<HTMLElement>("[data-line]") ?? [])].map((line) => ({ line, box: line.getBoundingClientRect() }));
      for (const { line, box } of lines) {
        const left = box.height ? 1 - Math.min(Math.max((pen - box.top) / box.height, 0), 1) : 1;
        line.style.clipPath = `inset(0 0 ${left * 100}% 0 round 1px)`;
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className={GRID}>
      <ol ref={list} className="col-span-5 max-lg:col-span-full">
        {stages.map(({ title, time, text }, n) => (
          <li key={title} className="group relative pl-[clamp(44px,4.6vw,72px)] max-lg:pb-20 max-lg:last:pb-0 lg:min-h-[72vh] lg:pr-4 lg:last:min-h-[80vh]">
            <div aria-hidden className="absolute inset-y-0 left-0 flex w-6 flex-col items-center gap-4 pb-4">
              <span className={cn(NAME, "lining-nums", n > current && "lg:text-muted-foreground")}>{n + 1}</span>
              <span className="relative w-0.5 flex-1 rounded-full bg-ink/12 group-last:hidden">
                <span data-line className="absolute inset-0 bg-ink [clip-path:inset(0_0_100%_0)]" />
              </span>
            </div>
            <h3 className={cn(NAME, n !== current && "lg:text-muted-foreground")}>{title}</h3>
            <p className="mt-3 text-[16px] text-muted-foreground">{time}</p>
            <p
              className={cn(
                "mt-6 max-w-[26em] text-[clamp(18px,1.5vw,22px)] leading-[1.5] tracking-[-0.005em] text-pretty transition-colors duration-500 max-lg:mt-4",
                n !== current && "lg:text-muted-foreground",
              )}
            >
              {text}
            </p>
            <OwnScene step={n} text={scene} />
          </li>
        ))}
      </ol>
      <div className="col-span-7 max-lg:hidden">
        <div className="sticky top-[calc(var(--head)+7vh)] flex justify-end">
          <ProcessScene step={step} text={scene} className="w-[min(84%,calc((100dvh-var(--head)-48px)*1.02))]" />
        </div>
      </div>
    </div>
  );
}
