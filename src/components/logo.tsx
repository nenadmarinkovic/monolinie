"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";

let opened = false;

export function Logo({ className, start }: { className?: string; start?: boolean }) {
  const [drawing, setDrawing] = useState(() => Boolean(start) && !opened);

  useEffect(() => {
    opened = true;
  }, []);

  return (
    <svg viewBox="20 28.6 399.6 399.6" fill="none" aria-hidden="true" className={cn("logo", drawing && "logo-start", className)} onAnimationEnd={() => setDrawing(false)}>
      <path
        d="M361.64 342.95C340.94 346.98 319.02 356.69 295.88 372.05C317.87 333.2 341.95 294.29 368.1 255.32C306.42 297.29 256.7 336.95 218.93 374.3C258.96 303.57 307.86 235.77 365.64 170.89C273 245.6 198.91 314.14 143.37 376.5C186.53 286.09 259.43 192.85 362.09 96.78C234.02 193.59 140.76 278.85 82.31 352.56C129.79 251.74 198.85 161.3 289.49 81.26C208.62 131.63 135.96 185.67 71.5 243.39C110.49 184.45 152.15 130.09 196.49 80.3C157.33 101.53 118.18 123.24 79.05 145.45C86.74 123.67 93.81 104.36 100.26 87.51"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={23}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
