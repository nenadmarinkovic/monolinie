import "server-only";
import { cache } from "react";
import type { SeenSection } from "@/generated/prisma/enums";
import { getUnread } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const NEVER = new Date(0);

const getSeen = cache(async () => {
  const user = await requireUser();
  const rows = await prisma.seen.findMany({ where: { userId: user.id }, select: { section: true, seenAt: true } });
  return new Map(rows.map((row) => [row.section, row.seenAt]));
});

export async function latestUnseen(section: SeenSection, dates: (Date | null)[]) {
  const seenAt = (await getSeen()).get(section) ?? NEVER;
  const latest = Math.max(0, ...dates.map((date) => date?.getTime() ?? 0));
  return latest > seenAt.getTime() ? latest : null;
}

export const getCounts = cache(async () => {
  const user = await requireUser();
  const [seen, unread] = await Promise.all([getSeen(), getUnread()]);
  const since = (section: SeenSection) => ({ gt: seen.get(section) ?? NEVER });
  const mine = { project: { clientId: user.id } };
  const [projects, requests, invoices] = await Promise.all(
    user.role === "ADMIN"
      ? [prisma.project.count({ where: { createdAt: since("PROJECTS") } }), prisma.request.count({ where: { createdAt: since("REQUESTS") } }), 0]
      : [
          prisma.project.count({ where: { clientId: user.id, statusAt: since("PROJECTS") } }),
          prisma.request.count({ where: { ...mine, doneAt: since("REQUESTS") } }),
          prisma.invoice.count({ where: { ...mine, createdAt: since("INVOICES") } }),
        ],
  );
  return {
    "/portal/projects": projects,
    "/portal/requests": requests,
    "/portal/messages": [...unread.values()].reduce((sum, count) => sum + count, 0),
    "/portal/invoices": invoices,
  };
});
