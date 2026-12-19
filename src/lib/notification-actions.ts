"use server";

import { revalidatePath } from "next/cache";
import { NotificationKind } from "@/generated/prisma/enums";
import { PROJECT_KINDS } from "@/lib/notification-text";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

function refresh() {
  revalidatePath("/[lang]/(portal)/portal", "layout");
}

async function read(where: { projectId?: string; kind?: { in: NotificationKind[] }; targetId?: string }) {
  const user = await getCurrentUser();
  if (!user) return;
  const { count } = await prisma.notification.updateMany({ where: { userId: user.id, readAt: null, ...where }, data: { readAt: new Date() } });
  if (count) refresh();
}

export async function readAllNotifications() {
  await read({});
}

export async function readKinds(kinds: NotificationKind[]) {
  const valid = Array.isArray(kinds) ? kinds.filter((kind) => Object.hasOwn(NotificationKind, kind)) : [];
  if (valid.length) await read({ kind: { in: valid } });
}

export async function readProjectNotifications(projectId: string) {
  await read({ projectId: String(projectId), kind: { in: PROJECT_KINDS } });
}

export async function readRequestComments(requestId: string) {
  await read({ targetId: String(requestId), kind: { in: ["REQUEST_COMMENT"] } });
}
