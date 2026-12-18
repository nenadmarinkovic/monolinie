"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Dialog as DialogPrimitive } from "radix-ui";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon, Cancel01Icon, Download04Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { useLang } from "@/components/lang-provider";
import { type AttachedFile, formatSize } from "@/lib/attachment-meta";
import { FILES } from "@/text/portal";
import { cn } from "cn";

const ROUND =
  "flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors outline-none hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/50 disabled:pointer-events-none disabled:opacity-30";

function address(file: AttachedFile) {
  return `/api/attachments/${file.id}`;
}

export function PhotoViewer({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: AttachedFile[];
  index: number | null;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const lang = useLang();
  const t = FILES[lang];
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const open = index !== null;
  const current = open ? images[index] : null;
  const many = images.length > 1;

  function go(step: number) {
    if (index === null || !many) return;
    onIndex((index + step + images.length) % images.length);
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#05070d]/92 backdrop-blur-sm duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === "ArrowRight") go(1);
          }}
          className="fixed inset-0 z-50 flex flex-col text-white outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.98] data-closed:animate-out data-closed:fade-out-0"
        >
          {current && index !== null && (
            <>
              <div className="flex items-center justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-5">
                <div className="min-w-0">
                  <DialogPrimitive.Title className="truncate text-[15px] font-medium">{current.name}</DialogPrimitive.Title>
                  <p className="text-[13px] text-white/60 tabular-nums">
                    {many && `${t.position(index + 1, images.length)} · `}
                    {formatSize(current.size, lang)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a href={address(current)} download={current.name} aria-label={t.download} title={t.download} className={ROUND}>
                    <HugeiconsIcon icon={Download04Icon} strokeWidth={1.8} aria-hidden className="size-4.5" />
                  </a>
                  <a href={address(current)} target="_blank" rel="noopener noreferrer" aria-label={t.original} title={t.original} className={cn(ROUND, "max-sm:hidden")}>
                    <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} aria-hidden className="size-4.5" />
                  </a>
                  <DialogPrimitive.Close aria-label={t.close} title={t.close} className={ROUND}>
                    <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} aria-hidden className="size-4.5" />
                  </DialogPrimitive.Close>
                </div>
              </div>

              <div
                className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-20"
                onClick={(event) => event.target === event.currentTarget && onClose()}
                onPointerDown={(event) => {
                  swipe.current = { x: event.clientX, y: event.clientY };
                }}
                onPointerUp={(event) => {
                  const start = swipe.current;
                  swipe.current = null;
                  if (!start || event.pointerType === "mouse") return;
                  const dx = event.clientX - start.x;
                  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y)) go(dx < 0 ? 1 : -1);
                }}
              >
                {!loaded.has(current.id) && (
                  <HugeiconsIcon icon={Loading03Icon} strokeWidth={1.8} aria-hidden className="absolute size-6 animate-spin text-white/60" />
                )}
                <Image
                  key={current.id}
                  src={address(current)}
                  alt={current.name}
                  width={0}
                  height={0}
                  sizes="100vw"
                  unoptimized
                  draggable={false}
                  onLoad={() => setLoaded((set) => new Set(set).add(current.id))}
                  className={cn(
                    "h-auto max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl transition-opacity duration-200 select-none",
                    loaded.has(current.id) ? "opacity-100" : "opacity-0",
                  )}
                />
                {many && (
                  <>
                    <button type="button" onClick={() => go(-1)} aria-label={t.previous} className={cn(ROUND, "absolute top-1/2 left-4 size-11 -translate-y-1/2 max-sm:hidden sm:left-6")}>
                      <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} aria-hidden className="size-5" />
                    </button>
                    <button type="button" onClick={() => go(1)} aria-label={t.next} className={cn(ROUND, "absolute top-1/2 right-4 size-11 -translate-y-1/2 max-sm:hidden sm:right-6")}>
                      <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden className="size-5" />
                    </button>
                  </>
                )}
              </div>

              {many && (
                <ul className="flex justify-center gap-2 overflow-x-auto px-4 pt-1 pb-5 sm:pb-6">
                  {images.map((image, position) => (
                    <li key={image.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onIndex(position)}
                        aria-label={t.show(image.name)}
                        aria-current={position === index ? "true" : undefined}
                        className={cn(
                          "relative block size-14 cursor-pointer overflow-hidden rounded-lg outline-none transition-[opacity,box-shadow] focus-visible:ring-3 focus-visible:ring-white/50",
                          position === index ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-80",
                        )}
                      >
                        <Image src={address(image)} alt="" fill unoptimized draggable={false} className="object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
