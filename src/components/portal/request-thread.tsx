"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon } from "@hugeicons/core-free-icons";
import { useText } from "@/components/lang-provider";
import { Composer, MessageList } from "@/components/portal/conversation";
import { EmptyNote } from "@/components/portal/empty-note";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { addComment, deleteComment } from "@/lib/comment-actions";
import type { ConversationMessage } from "@/lib/messages";
import { readRequestComments } from "@/lib/notification-actions";
import { COMMENTS, PORTAL } from "@/text/portal";

const PARAM = "request";

function show(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set(PARAM, id);
  else url.searchParams.delete(PARAM);
  window.history.replaceState(null, "", url);
}

export function RequestThread({
  request,
  messages,
  unread,
}: {
  request: { id: string; title: string; project: string };
  messages: ConversationMessage[];
  unread: boolean;
}) {
  const t = useText(COMMENTS);
  const p = useText(PORTAL);
  const open = useSearchParams().get(PARAM) === request.id;

  useEffect(() => {
    if (open && unread) readRequestComments(request.id).catch(() => {});
  }, [open, unread, request.id]);

  return (
    <Dialog open={open} onOpenChange={(next) => show(next ? request.id : null)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`${t.open(request.title)}: ${messages.length}${unread ? `, ${p.isNew}` : ""}`}>
          <HugeiconsIcon icon={BubbleChatIcon} strokeWidth={1.8} aria-hidden data-icon="inline-start" />
          {t.count(messages.length)}
          {unread && <span aria-hidden className="size-2 rounded-full bg-[#5b84f1]" />}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="pb-0 sm:max-w-xl"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (window.matchMedia("(hover: hover)").matches) document.getElementById("comment")?.focus({ preventScroll: true });
        }}
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="wrap-anywhere">{request.title}</DialogTitle>
          <DialogDescription>{t.detail(request.project)}</DialogDescription>
        </DialogHeader>
        <Thread id={request.id} messages={messages} />
      </DialogContent>
    </Dialog>
  );
}

function Thread({ id, messages }: { id: string; messages: ConversationMessage[] }) {
  const t = useText(COMMENTS);
  const end = useRef<HTMLDivElement>(null);
  const lastId = messages.at(-1)?.id;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end", behavior: "instant" });
  }, [lastId]);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {messages.length === 0 ? <EmptyNote icon={BubbleChatIcon}>{t.empty}</EmptyNote> : <MessageList messages={messages} copy={t} remove={deleteComment} />}
      <div className="sticky bottom-0 -mx-6 bg-popover px-6 pb-6">
        <Composer id="comment" copy={t} submit={(form) => addComment(id, form)} />
      </div>
      <div ref={end} aria-hidden className="-mt-6" />
    </div>
  );
}
