import "server-only";
import { cache } from "react";
import type { NotificationKind } from "@/generated/prisma/enums";
import { getUnread } from "@/lib/messages";
import { INVOICE_KINDS, PROJECT_KINDS, REQUEST_KINDS } from "@/lib/notification-text";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

type Db = Pick<typeof prisma, "notification" | "user" | "project">;

type Event = {
  projectId: string;
  kind: NotificationKind;
  targetId?: string;
  subject?: string | null;
  status?: string;
  actor?: string;
};

function first(name: string) {
  return name.split(" ")[0] || name;
}

export async function studioIds(db: Db = prisma) {
  const admins = await db.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
  return admins.map((admin) => admin.id);
}

export async function clientIds(projectId: string, db: Db = prisma) {
  const project = await db.project.findUnique({ where: { id: projectId }, select: { clientId: true } });
  return project ? [project.clientId] : [];
}

export function otherSide(user: { role: "CLIENT" | "ADMIN" }, projectId: string, db: Db = prisma) {
  return user.role === "ADMIN" ? clientIds(projectId, db) : studioIds(db);
}

export async function notify(to: string[], event: Event, db: Db = prisma) {
  const { projectId, kind, targetId = null, subject = null, status = null } = event;
  const actor = event.actor ? first(event.actor) : null;
  await Promise.all(
    to.map(async (userId) => {
      if (kind === "MESSAGE") {
        const open = await db.notification.findFirst({ where: { userId, projectId, kind, readAt: null }, select: { id: true } });
        if (open) {
          await db.notification.update({ where: { id: open.id }, data: { count: { increment: 1 }, actor, createdAt: new Date() } });
          return;
        }
      } else {
        await db.notification.deleteMany({ where: { userId, projectId, kind, targetId, readAt: null } });
      }
      await db.notification.create({ data: { userId, projectId, kind, targetId, subject, status, actor } });
    }),
  );
}

export async function record(event: Event) {
  if (event.kind === "MESSAGE") return;
  const { projectId, kind, subject = null, status = null } = event;
  await prisma.activity.create({ data: { projectId, kind, subject, status, actor: event.actor ? first(event.actor) : null } });
}

export async function tell(to: string[] | Promise<string[]>, event: Event) {
  try {
    await Promise.all([notify(await to, event), record(event)]);
  } catch (error) {
    console.error(error);
  }
}

export async function readProject(userId: string, projectId: string, kinds?: NotificationKind[]) {
  await prisma.notification.updateMany({
    where: { userId, projectId, readAt: null, ...(kinds && { kind: { in: kinds } }) },
    data: { readAt: new Date() },
  });
}

export const getNotices = cache(async () => {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({
    where: { userId: user.id, readAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      kind: true,
      targetId: true,
      subject: true,
      status: true,
      actor: true,
      count: true,
      createdAt: true,
      project: { select: { id: true, name: true } },
    },
  });
  return rows.map(({ createdAt, ...row }) => ({ ...row, at: createdAt.toISOString() }));
});

export type Notice = Awaited<ReturnType<typeof getNotices>>[number];

export const getCounts = cache(async () => {
  const [notices, unread] = await Promise.all([getNotices(), getUnread()]);
  const of = (kinds: NotificationKind[]) => notices.filter((notice) => kinds.includes(notice.kind)).length;
  return {
    "/portal/projects": new Set(notices.filter((notice) => PROJECT_KINDS.includes(notice.kind)).map((notice) => notice.project.id)).size,
    "/portal/requests": of(REQUEST_KINDS),
    "/portal/messages": [...unread.values()].reduce((sum, count) => sum + count, 0),
    "/portal/invoices": of(INVOICE_KINDS),
  };
});
