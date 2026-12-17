"use client";

import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Attachment01Icon, Cancel01Icon, File02Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { useLang, useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { formatSize, MAX_FILE_MB, MAX_FILES, type UploadError } from "@/lib/attachment-meta";
import { ACTIONS, FILES } from "@/text/portal";

type Upload = { key: number; name: string; size: number; id: string | null; stop: AbortController };

class RefusedError extends Error {
  constructor(readonly reason: UploadError) {
    super(reason);
  }
}

async function send(file: File, signal: AbortSignal) {
  const response = await fetch(`/api/attachments?name=${encodeURIComponent(file.name.toWellFormed())}`, { method: "POST", body: file, signal });
  const result: { id?: string; error?: UploadError } = await response.json().catch(() => ({}));
  if (!result.id) throw new RefusedError(result.error ?? "failed");
  return result.id;
}

export function useUploads() {
  const t = useText(FILES);
  const a = useText(ACTIONS);
  const count = useRef(0);
  const nextKey = useRef(0);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [error, setError] = useState<string | null>(null);

  function drop(key: number) {
    count.current -= 1;
    setUploads((current) => current.filter((item) => item.key !== key));
  }

  function add(files: Iterable<File>) {
    setError(null);
    for (const file of files) {
      if (count.current >= MAX_FILES) {
        setError(a.tooManyFiles(MAX_FILES));
        return;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        setError(t.tooLarge(file.name, MAX_FILE_MB));
        continue;
      }
      count.current += 1;
      const upload: Upload = { key: nextKey.current++, name: file.name, size: file.size, id: null, stop: new AbortController() };
      setUploads((current) => [...current, upload]);
      send(file, upload.stop.signal).then(
        (id) => {
          if (upload.stop.signal.aborted) return discard(id);
          setUploads((current) => current.map((item) => (item.key === upload.key ? { ...item, id } : item)));
        },
        (reason) => {
          if (upload.stop.signal.aborted) return;
          drop(upload.key);
          const why = reason instanceof RefusedError ? reason.reason : "failed";
          setError(why === "signedOut" ? a.signedOut : why === "tooLarge" ? t.tooLarge(file.name, MAX_FILE_MB) : t.failed(file.name));
        },
      );
    }
  }

  function discard(id: string) {
    fetch(`/api/attachments/${id}`, { method: "DELETE" }).catch(() => {});
  }

  function remove(upload: Upload) {
    setError(null);
    upload.stop.abort();
    drop(upload.key);
    if (upload.id) discard(upload.id);
  }

  function clear() {
    count.current = 0;
    setUploads([]);
    setError(null);
  }

  const receive = {
    onPaste(event: React.ClipboardEvent) {
      const files = [...event.clipboardData.files];
      if (files.length === 0 || event.clipboardData.types.includes("text/plain")) return;
      event.preventDefault();
      add(files);
    },
    onDragOver(event: React.DragEvent) {
      if (event.dataTransfer.types.includes("Files")) event.preventDefault();
    },
    onDrop(event: React.DragEvent) {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      add(event.dataTransfer.files);
    },
  };

  return { uploads, error, uploading: uploads.some((item) => !item.id), add, remove, clear, receive };
}

type Uploads = ReturnType<typeof useUploads>;

export function FileList({ uploads, error, remove, disabled }: Uploads & { disabled?: boolean }) {
  const lang = useLang();
  const t = FILES[lang];
  if (uploads.length === 0 && !error) return null;

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      {uploads.length > 0 && (
        <ul aria-label={t.files} className="flex flex-wrap gap-2">
          {uploads.map((upload) => (
            <li key={upload.key} aria-busy={!upload.id} className="flex h-10 max-w-full min-w-0 items-center gap-2.5 rounded-[14px] border border-border bg-card pr-1.5 pl-3.5 text-[15px]">
              <HugeiconsIcon
                icon={upload.id ? File02Icon : Loading03Icon}
                size={18}
                strokeWidth={1.8}
                aria-hidden
                className={upload.id ? "shrink-0 text-muted-foreground" : "shrink-0 animate-spin text-muted-foreground"}
              />
              <span className="max-w-56 truncate">{upload.name}</span>
              <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{formatSize(upload.size, lang)}</span>
              {upload.id && <input type="hidden" name="attachment" value={upload.id} />}
              <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} onClick={() => remove(upload)} aria-label={t.remove(upload.name)}>
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

export function AttachButton({ add, disabled }: Uploads & { disabled?: boolean }) {
  const t = useText(FILES);
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          add([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      <Button type="button" variant="secondary" disabled={disabled} onClick={() => input.current?.click()}>
        <HugeiconsIcon icon={Attachment01Icon} strokeWidth={1.8} data-icon="inline-start" />
        {t.attach}
      </Button>
    </>
  );
}
