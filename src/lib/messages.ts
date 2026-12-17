import "server-only";
import { cache } from "react";
import { ATTACHED, type AttachedFile } from "@/lib/attachment-meta";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { requireUser } from "@/lib/session";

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

export type ConversationMessage = { id: string; body: string; files: AttachedFile[]; mine: boolean; author: string; time: string; last: boolean };

export async function getConversation(projectId: string) {
  const user = await requireUser();
  const [unread, rows] = await Promise.all([
    getUnread(),
    prisma.message.findMany({
      where: { projectId, project: scope(user) },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: { id: true, body: true, authorId: true, createdAt: true, author: { select: { name: true } }, files: ATTACHED },
    }),
  ]);
  const format = messageTime(user.timeZone, await getLang());
  const messages: ConversationMessage[] = rows.map((row, index) => {
    const next = rows[index + 1];
    return {
      id: row.id,
      body: row.body,
      files: row.files,
      mine: row.authorId === user.id,
      author: row.author.name.split(" ")[0],
      time: format(row.createdAt),
      last: !next || next.authorId !== row.authorId || next.createdAt.getTime() - row.createdAt.getTime() > GROUP_MS,
    };
  });
  return { messages, unread: unread.get(projectId) ?? 0 };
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
