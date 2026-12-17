import { DATE_LOCALE, type Lang } from "@/lib/i18n";

export const MAX_FILE_MB = 20;
export const MAX_FILES = 10;

export const ATTACHED = { orderBy: { position: "asc" }, select: { id: true, name: true, size: true } } as const;

export type AttachedFile = { id: string; name: string; size: number };
export type UploadError = "signedOut" | "tooLarge" | "failed";

const VIEWABLE: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  pdf: "application/pdf",
};

export function viewableType(name: string) {
  const extension = name.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? "";
  return Object.hasOwn(VIEWABLE, extension) ? VIEWABLE[extension] : null;
}

export function isImage(name: string) {
  return viewableType(name)?.startsWith("image/") ?? false;
}

export function formatSize(bytes: number, lang: Lang) {
  const [value, unit] = bytes < 1_000_000 ? [Math.max(1, Math.round(bytes / 1000)), "kilobyte"] : [bytes / 1_000_000, "megabyte"];
  return new Intl.NumberFormat(DATE_LOCALE[lang], { style: "unit", unit: String(unit), maximumFractionDigits: 1 }).format(Number(value));
}
