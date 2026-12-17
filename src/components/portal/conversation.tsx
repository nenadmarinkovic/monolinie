"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useText } from "@/components/lang-provider";
import { AttachedFiles } from "@/components/portal/attached-files";
import { AttachButton, FileList, useUploads } from "@/components/portal/file-picker";
import { textareaClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { markRead, type MessageResult, sendMessage } from "@/lib/message-actions";
import type { ConversationMessage } from "@/lib/messages";
import { MESSAGES, PORTAL } from "@/text/portal";
import { cn } from "cn";

const RECENT = 8;

export function Conversation({ projectId, messages, unread }: { projectId: string; messages: ConversationMessage[]; unread: number }) {
  const t = useText(MESSAGES);
  const show = useSearchParams().get("show") === "messages";
  const card = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [initial] = useState(() => Math.max(RECENT, unread));

  const hidden = expanded ? 0 : Math.max(0, messages.length - initial);
  const lastId = messages.at(-1)?.id;

  useEffect(() => {
    if (show) card.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [show]);

  useEffect(() => {
    if (!unread || !lastId || !end.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      markRead(projectId, lastId).catch(() => {});
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [projectId, lastId, unread]);

  return (
    <Card ref={card} className="scroll-mt-[calc(var(--head)+1rem)] gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle>{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 px-6">
        {messages.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">{t.start}</p>
        ) : (
          <div className="flex flex-col gap-4">
            {hidden > 0 && (
              <Button type="button" variant="secondary" size="sm" className="self-center" onClick={() => setExpanded(true)}>
                {t.earlier(hidden)}
              </Button>
            )}
            <ol className="flex flex-col">
              {messages.slice(hidden).map((message) => (
                <li
                  key={message.id}
                  className={cn("flex max-w-[min(85%,34rem)] flex-col gap-1.5 pb-1.5 last:pb-0", message.mine ? "items-end self-end" : "items-start self-start", message.last && "pb-5")}
                >
                  {message.body && (
                    <p
                      className={cn(
                        "rounded-[18px] px-4 py-2.5 text-[16px] leading-normal wrap-anywhere whitespace-pre-line",
                        message.mine ? "bg-primary text-primary-foreground" : "bg-muted",
                      )}
                    >
                      {message.body}
                    </p>
                  )}
                  <AttachedFiles files={message.files} end={message.mine} />
                  <p className={cn("px-1 text-[14px] text-muted-foreground tabular-nums", !message.last && "sr-only")}>
                    {message.mine ? t.you : message.author} · {message.time}
                  </p>
                </li>
              ))}
            </ol>
            <div ref={end} aria-hidden className="-mt-4 h-px" />
          </div>
        )}
        <Composer projectId={projectId} />
      </CardContent>
    </Card>
  );
}

function Composer({ projectId }: { projectId: string }) {
  const t = useText(MESSAGES);
  const p = useText(PORTAL);
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const files = useUploads();

  return (
    <form
      ref={form}
      noValidate
      onChange={() => setError(null)}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || files.uploading) return;
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await sendMessage(projectId, data).catch(
            (): MessageResult => ({ ok: false, message: p.notSent }),
          );
          if (!result.ok) return setError(result.message);
          setError(null);
          form.current?.reset();
          files.clear();
        });
      }}
      {...files.receive}
      className="flex flex-col items-start gap-3"
    >
      <Label htmlFor="message" className="sr-only">
        {t.message}
      </Label>
      <Textarea
        id="message"
        name="message"
        maxLength={5000}
        readOnly={pending}
        placeholder={t.write}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "message-error" : undefined}
        className={cn(textareaClass, "field-sizing-content max-h-80 min-h-24 resize-none")}
      />
      {error && <FieldError id="message-error">{error}</FieldError>}
      <FileList {...files} disabled={pending} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending || files.uploading}>
          {pending ? p.sending : t.send}
        </Button>
        <AttachButton {...files} disabled={pending} />
      </div>
    </form>
  );
}
