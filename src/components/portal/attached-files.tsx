"use client";

import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { File02Icon } from "@hugeicons/core-free-icons";
import { useLang } from "@/components/lang-provider";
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
  if (files.length === 0) return null;

  const images = files.filter((file) => isImage(file.name));
  const others = files.filter((file) => !isImage(file.name));
  const list = cn("flex max-w-full flex-wrap gap-2", end && "justify-end");

  return (
    <div className={cn("flex max-w-full flex-col gap-2", end ? "items-end" : "items-start", className)}>
      {images.length > 0 && (
        <ul aria-label={t.images} className={list}>
          {images.map((file) => (
            <li key={file.id}>
              <a
                href={address(file)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.openImage(file.name)}
                className={cn("relative block h-32 w-44 overflow-hidden rounded-[14px] border border-border bg-muted transition-opacity hover:opacity-85 max-sm:h-26 max-sm:w-36", FOCUS)}
              >
                <Image src={address(file)} alt="" fill unoptimized className="object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}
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
