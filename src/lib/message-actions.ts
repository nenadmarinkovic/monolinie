"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { attachFiles, attachmentIds, filesGone, tooManyFiles } from "@/lib/attachments";
import { MAX_FILES } from "@/lib/attachment-meta";
import { formText } from "@/lib/brief-validation";
import { getActionText } from "@/lib/lang";
import { clientIds, readProject, studioIds, tell } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { notifyMessage } from "@/lib/message-notify";
import { getCurrentUser } from "@/lib/session";
import { deleteFile } from "@/lib/storage";
import { ACTIONS } from "@/text/portal";

export type MessageResult = { ok: true } | { ok: false; message: string };

export async function sendMessage(projectId: string, form: FormData): Promise<MessageResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(projectId);
  const body = formText(form, "message");
  const files = attachmentIds(form);
  if (!body && files.length === 0) return { ok: false, message: t.writeFirst };
  if (body.length > 5000) return { ok: false, message: t.under5000 };
  if (tooManyFiles(files)) return { ok: false, message: t.tooManyFiles(MAX_FILES) };

  const sent = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id, ...scope(user) }, data: { updatedAt: new Date() } });
    if (!count) return null;
    const created = await tx.message.create({ data: { projectId: id, authorId: user.id, body }, select: { id: true, createdAt: true } });
    const names = await attachFiles(tx, files, user.id, { messageId: created.id });
    await tx.messageRead.upsert({
      where: { userId_projectId: { userId: user.id, projectId: id } },
      create: { userId: user.id, projectId: id, readAt: created.createdAt },
      update: { readAt: created.createdAt },
    });
    return { names, sentAt: created.createdAt };
  }).catch(filesGone);
  if (sent === "filesGone") return { ok: false, message: t.filesGone };
  if (!sent) return { ok: false, message: t.projectGone };

  await tell(user.role === "ADMIN" ? clientIds(id) : studioIds(), { projectId: id, kind: "MESSAGE", actor: user.name });
  after(() => notifyMessage(user, id, body, sent.names, sent.sentAt).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

export async function markRead(projectId: string, messageId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const message = await prisma.message.findFirst({
    where: { id: String(messageId), projectId: String(projectId), project: scope(user) },
    select: { projectId: true, createdAt: true },
  });
  if (!message) return;

  const key = { userId: user.id, projectId: message.projectId };
  const read = await prisma.messageRead.findUnique({ where: { userId_projectId: key } });
  if (read && read.readAt >= message.createdAt) return;
  await prisma.messageRead.upsert({
    where: { userId_projectId: key },
    create: { ...key, readAt: message.createdAt },
    update: { readAt: message.createdAt },
  });
  await readProject(user.id, message.projectId, ["MESSAGE"]);
  revalidatePath("/[lang]/(portal)/portal", "layout");
}

export async function deleteMessage(messageId: string): Promise<MessageResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(messageId);
  const where = user.role === "ADMIN" ? { id } : { id, authorId: user.id, project: scope(user) };
  const files = await prisma.$transaction(async (tx) => {
    const message = await tx.message.findFirst({ where, select: { files: { select: { id: true } } } });
    if (!message) return null;
    await tx.message.delete({ where: { id } });
    return message.files;
  });
  if (!files) return { ok: false, message: t.missing };

  after(() => Promise.all(files.map((file) => deleteFile(file.id))).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}
