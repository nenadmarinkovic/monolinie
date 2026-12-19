"use client";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp02Icon, BubbleChatIcon, Delete02Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { AttachedFiles } from "@/components/portal/attached-files";
import { AttachButton, FileList, useUploads } from "@/components/portal/file-picker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { deleteMessage, markRead, type MessageResult, sendMessage } from "@/lib/message-actions";
import type { ConversationMessage } from "@/lib/messages";
import { MESSAGES, PORTAL } from "@/text/portal";
import { cn } from "cn";
import { EmptyNote } from "@/components/portal/empty-note";

const RECENT = 8;

const noop = () => () => {};

export function Conversation({
  projectId,
  messages,
  unread,
  title,
  action,
  hint,
}: {
  projectId: string;
  messages: ConversationMessage[];
  unread: number;
  title?: React.ReactNode;
  action?: React.ReactNode;
  hint?: React.ReactNode;
}) {
  const t = useText(MESSAGES);
  const show = useSearchParams().get("show") === "messages";
  const card = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [initial] = useState(() => Math.max(RECENT, unread));

  const hidden = expanded ? 0 : Math.max(0, messages.length - initial);
  const visible = messages.slice(hidden);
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
        <CardTitle className="flex min-w-0 items-baseline justify-between gap-4">
          <span className="min-w-0 truncate">{title ?? t.title}</span>
          {action}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 px-6">
        {messages.length === 0 ? (
          <EmptyNote icon={BubbleChatIcon}>{t.start}</EmptyNote>
        ) : (
          <div className="flex flex-col">
            {hidden > 0 && (
              <Button type="button" variant="secondary" size="sm" className="mb-2 self-center" onClick={() => setExpanded(true)}>
                {t.earlier(hidden)}
              </Button>
            )}
            <MessageList messages={visible} copy={t} remove={deleteMessage} />
            <div ref={end} aria-hidden className="h-px" />
          </div>
        )}
        <div className="flex flex-col gap-3">
          <Composer id="message" copy={t} submit={(form) => sendMessage(projectId, form)} />
          {hint}
        </div>
      </CardContent>
    </Card>
  );
}

type ThreadCopy = Pick<
  (typeof MESSAGES)["en"],
  "you" | "message" | "write" | "send" | "sendHint" | "sendHintOther" | "actions" | "delete" | "deleteTitle" | "deleteDetail" | "deleteAction" | "deleted"
>;

type Remove = (id: string) => Promise<MessageResult>;

export function MessageList({ messages, copy, remove }: { messages: ConversationMessage[]; copy: ThreadCopy; remove: Remove }) {
  return (
    <ol className="flex flex-col">
      {messages.map((message, index) => (
        <Fragment key={message.id}>
          {(message.newDay || index === 0) && <DayDivider label={message.day} />}
          <Message message={message} copy={copy} remove={remove} />
        </Fragment>
      ))}
    </ol>
  );
}

function DayDivider({ label }: { label: string }) {
  return (
    <li className="flex items-center gap-3 pt-5 pb-3 text-[13px] font-medium text-muted-foreground first:pt-0">
      <span aria-hidden className="h-px flex-1 bg-border" />
      {label}
      <span aria-hidden className="h-px flex-1 bg-border" />
    </li>
  );
}

function Message({ message, copy: t, remove }: { message: ConversationMessage; copy: ThreadCopy; remove: Remove }) {
  const { mine, first, last } = message;

  return (
    <li className={cn("group/message flex items-start gap-2.5", mine && "flex-row-reverse", first ? "mt-4" : "mt-1")}>
      {!mine && (
        <span aria-hidden className="flex w-8 shrink-0 justify-center">
          {first && (
            <span className="mt-6 flex size-8 items-center justify-center rounded-full bg-muted text-[12px] font-medium text-muted-foreground">
              {message.initials}
            </span>
          )}
        </span>
      )}
      <div className={cn("flex max-w-[min(80%,34rem)] min-w-0 flex-col gap-1.5", mine ? "items-end" : "items-start")}>
        {!mine && first && <p className="px-1 text-[13px] font-medium text-muted-foreground">{message.author}</p>}
        <p className="sr-only">
          {mine ? t.you : message.author} · {message.time}
        </p>
        {message.body && (
          <p
            className={cn(
              "rounded-[20px] px-4 py-2.5 text-[16px] leading-normal wrap-anywhere whitespace-pre-line",
              mine ? "bg-primary text-primary-foreground" : "bg-muted",
              mine ? [!first && "rounded-tr-md", !last && "rounded-br-md"] : [!first && "rounded-tl-md", !last && "rounded-bl-md"],
            )}
          >
            {message.body}
          </p>
        )}
        <AttachedFiles files={message.files} end={mine} />
        {last && (
          <time aria-hidden title={message.time} className="px-1 text-[13px] text-muted-foreground tabular-nums">
            {message.clock}
          </time>
        )}
      </div>
      {message.removable && <MessageMenu messageId={message.id} offset={!mine && first} copy={t} remove={remove} />}
    </li>
  );
}

function MessageMenu({ messageId, offset, copy: t, remove }: { messageId: string; offset: boolean; copy: ThreadCopy; remove: Remove }) {
  const p = useText(PORTAL);
  const [deleting, setDeleting] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await remove(messageId).catch((): MessageResult => ({ ok: false, message: p.offline }));
      if (result.ok) toast.success(t.deleted);
      else toast.error(result.message);
    });
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={pending}
            aria-label={t.actions}
            className={cn(
              "border-0 text-muted-foreground opacity-0 transition-opacity group-hover/message:opacity-100 hover:text-ink focus-visible:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100",
              offset ? "mt-7" : "mt-1",
            )}
          >
            <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={1.8} aria-hidden className="size-4.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)} className="[--danger:var(--delete)]">
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden />
            {t.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.deleteDetail}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirm}>
              {t.deleteAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function Composer({ id, copy: t, submit }: { id: string; copy: ThreadCopy; submit: (form: FormData) => Promise<MessageResult> }) {
  const p = useText(PORTAL);
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const mac = useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => null,
  );
  const [pending, startTransition] = useTransition();
  const files = useUploads();

  return (
    <div className="flex flex-col gap-2">
      <form
        ref={form}
        noValidate
        onChange={() => setError(null)}
        onSubmit={(event) => {
          event.preventDefault();
          if (pending || files.uploading) return;
          const data = new FormData(event.currentTarget);
          startTransition(async () => {
            const result = await submit(data).catch(
              (): MessageResult => ({ ok: false, message: p.notSent }),
            );
            if (!result.ok) return setError(result.message);
            setError(null);
            form.current?.reset();
            files.clear();
          });
        }}
        {...files.receive}
        className={cn(
          "flex flex-col rounded-[20px] bg-card shadow-[inset_0_0_0_1px_var(--hair-strong)] transition-shadow duration-200 focus-within:shadow-[inset_0_0_0_1px_var(--ink)] motion-reduce:transition-none",
          error && "shadow-[inset_0_0_0_1px_var(--color-destructive)]",
        )}
      >
        <Label htmlFor={id} className="sr-only">
          {t.message}
        </Label>
        <Textarea
          id={id}
          name="message"
          maxLength={5000}
          readOnly={pending}
          placeholder={t.write}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              form.current?.requestSubmit();
            }
          }}
          className="field-sizing-content max-h-80 min-h-20 resize-none rounded-[20px] border-0 bg-transparent px-4.5 pt-3.5 pb-1 text-[16px] leading-normal shadow-none hover:border-0 focus-visible:ring-0 aria-invalid:ring-0 md:text-[16px]"
        />
        {files.uploads.length > 0 && (
          <div className="px-3 pt-2">
            <FileList {...files} error={null} disabled={pending} />
          </div>
        )}
        <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-2">
          <AttachButton {...files} compact disabled={pending} />
          <div className="flex items-center gap-3">
            {mac !== null && (
              <span aria-hidden className="text-[13px] text-muted-foreground max-sm:hidden">
                {mac ? t.sendHint : t.sendHintOther}
              </span>
            )}
            <Button type="submit" size="icon" disabled={pending || files.uploading} aria-label={pending ? p.sending : t.send}>
              <HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2} aria-hidden className="size-5" />
            </Button>
          </div>
        </div>
      </form>
      {files.error && <FieldError>{files.error}</FieldError>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}
