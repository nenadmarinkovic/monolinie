"use client";

import { useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { File02Icon } from "@hugeicons/core-free-icons";
import { useLang } from "@/components/lang-provider";
import { PhotoViewer } from "@/components/portal/photo-viewer";
import { type AttachedFile, formatSize, isImage, viewableType } from "@/lib/attachment-meta";
import { FILES } from "@/text/portal";
import { cn } from "cn";

const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-ring";

function address(file: AttachedFile) {
  return `/api/attachments/${file.id}`;
}

export function AttachedFiles({ files, end, className }: { files: AttachedFile[]; end?: boolean; className?: string }) {
  const lang = useLang();
  const t = FILES[lang];
  const [viewing, setViewing] = useState<number | null>(null);
  if (files.length === 0) return null;

  const images = files.filter((file) => isImage(file.name));
  const others = files.filter((file) => !isImage(file.name));
  const list = cn("flex max-w-full flex-wrap gap-2", end && "justify-end");

  return (
    <div className={cn("flex max-w-full flex-col gap-2", end ? "items-end" : "items-start", className)}>
      {images.length > 0 && (
        <ul aria-label={t.images} className={list}>
          {images.map((file, index) => (
            <li key={file.id}>
              <button
                type="button"
                onClick={() => setViewing(index)}
                aria-label={t.openImage(file.name)}
                className={cn(
                  "group relative block h-32 w-44 cursor-zoom-in overflow-hidden rounded-[14px] border border-border bg-muted max-sm:h-26 max-sm:w-36",
                  FOCUS,
                )}
              >
                <Image
                  src={address(file)}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      <PhotoViewer images={images} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
      {others.length > 0 && (
        <ul aria-label={t.files} className={list}>
          {others.map((file) => (
            <li key={file.id} className="max-w-full">
              <a
                href={address(file)}
                {...(viewableType(file.name) ? { target: "_blank", rel: "noopener noreferrer" } : { download: file.name })}
                className={cn("flex h-11 max-w-full items-center gap-2.5 rounded-[14px] border border-border bg-card px-3.5 text-[15px] text-foreground transition-colors hover:border-input", FOCUS)}
              >
                <HugeiconsIcon icon={File02Icon} size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
                <span className="max-w-64 truncate">{file.name}</span>
                <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{formatSize(file.size, lang)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
