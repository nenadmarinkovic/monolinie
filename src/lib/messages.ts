import "server-only";
import { cache } from "react";
import { ATTACHED, type AttachedFile } from "@/lib/attachment-meta";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { type CurrentUser, requireUser } from "@/lib/session";

const GROUP_MS = 10 * 60 * 1000;

export const getUnread = cache(async () => {
  const user = await requireUser();
  const rows = await prisma.$queryRaw<{ projectId: string; count: number }[]>`
    SELECT m.project_id AS "projectId", COUNT(*)::int AS count
    FROM message m
    JOIN project p ON p.id = m.project_id
    LEFT JOIN message_read r ON r.project_id = m.project_id AND r.user_id = ${user.id}
    WHERE m.author_id <> ${user.id}
      AND (r.read_at IS NULL OR m.created_at > r.read_at)
      AND (${user.role === "ADMIN"} OR p.client_id = ${user.id})
    GROUP BY m.project_id`;
  return new Map(rows.map((row) => [row.projectId, row.count]));
});

export async function getConversations() {
  const user = await requireUser();
  const [unread, projects] = await Promise.all([
    getUnread(),
    prisma.project.findMany({
      where: { ...scope(user), OR: [{ status: { not: "COMPLETED" } }, { messages: { some: {} } }] },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        status: true,
        client: { select: { name: true, company: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { body: true, createdAt: true, authorId: true, author: { select: { name: true } }, files: ATTACHED },
        },
      },
    }),
  ]);
  const conversations = projects
    .map(({ messages, ...project }) => ({ ...project, last: messages[0] ?? null, unread: unread.get(project.id) ?? 0 }))
    .sort((a, b) => (b.last?.createdAt.getTime() ?? 0) - (a.last?.createdAt.getTime() ?? 0));
  return { user, conversations };
}

export type ConversationMessage = {
  id: string;
  body: string;
  files: AttachedFile[];
  mine: boolean;
  author: string;
  initials: string;
  time: string;
  clock: string;
  day: string;
  newDay: boolean;
  first: boolean;
  last: boolean;
  removable: boolean;
};

type MessageRow = { id: string; body: string; authorId: string; createdAt: Date; author: { name: string }; files: AttachedFile[] };

export function toMessages(rows: MessageRow[], user: CurrentUser, lang: Lang): ConversationMessage[] {
  const format = messageTime(user.timeZone, lang);
  const days = dayLabel(user.timeZone, lang);
  const together = (a: MessageRow | undefined, b: MessageRow | undefined) =>
    a !== undefined &&
    b !== undefined &&
    a.authorId === b.authorId &&
    b.createdAt.getTime() - a.createdAt.getTime() <= GROUP_MS &&
    days.key(a.createdAt) === days.key(b.createdAt);
  return rows.map((row, index) => {
    const previous = rows[index - 1];
    const next = rows[index + 1];
    return {
      id: row.id,
      body: row.body,
      files: row.files,
      mine: row.authorId === user.id,
      author: row.author.name.split(" ")[0],
      initials: initials(row.author.name),
      time: format(row.createdAt),
      clock: days.clock(row.createdAt),
      day: days.label(row.createdAt),
      newDay: !previous || days.key(previous.createdAt) !== days.key(row.createdAt),
      first: !together(previous, row),
      last: !together(row, next),
      removable: user.role === "ADMIN" || row.authorId === user.id,
    };
  });
}

export const getConversation = cache(async (projectId: string) => {
  const user = await requireUser();
  const [unread, rows, lang] = await Promise.all([
    getUnread(),
    prisma.message.findMany({
      where: { projectId, project: scope(user) },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: { id: true, body: true, authorId: true, createdAt: true, author: { select: { name: true } }, files: ATTACHED },
    }),
    getLang(),
  ]);
  return { messages: toMessages(rows, user, lang), unread: unread.get(projectId) ?? 0 };
});

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase();
}

function dayLabel(timeZone: string | null, lang: Lang) {
  const zone = timeZone ?? "Europe/Vienna";
  const key = new Intl.DateTimeFormat("en-CA", { timeZone: zone });
  const clock = new Intl.DateTimeFormat(DATE_LOCALE[lang], { hour: "2-digit", minute: "2-digit", timeZone: zone });
  const relative = new Intl.RelativeTimeFormat(DATE_LOCALE[lang], { numeric: "auto" });
  const short = new Intl.DateTimeFormat(DATE_LOCALE[lang], { weekday: "long", day: "numeric", month: "long", timeZone: zone });
  const long = new Intl.DateTimeFormat(DATE_LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: zone });
  const now = new Date();
  const today = key.format(now);
  const yesterday = key.format(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
  return {
    key: (date: Date) => key.format(date),
    clock: (date: Date) => clock.format(date),
    label(date: Date) {
      const day = key.format(date);
      if (day === today) return capital(relative.format(0, "day"));
      if (day === yesterday) return capital(relative.format(-1, "day"));
      return day.slice(0, 4) === today.slice(0, 4) ? short.format(date) : long.format(date);
    },
  };
}

export function messageTime(timeZone: string | null, lang: Lang) {
  const format = new Intl.DateTimeFormat(DATE_LOCALE[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timeZone ?? "Europe/Vienna",
  });
  return (date: Date) => format.format(date);
}
