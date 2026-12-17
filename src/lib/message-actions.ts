"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { attachFiles, attachmentIds, filesGone, tooManyFiles } from "@/lib/attachments";
import { MAX_FILES } from "@/lib/attachment-meta";
import { formText } from "@/lib/brief-validation";
import { toLang } from "@/lib/i18n";
import { getActionText } from "@/lib/lang";
import { sendMail } from "@/lib/mail";
import { newMessageEmail, portalURL } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { type CurrentUser, getCurrentUser } from "@/lib/session";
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

  after(() => notify(user, id, body, sent.names, sent.sentAt).catch((error) => console.error(error)));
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
  revalidatePath("/[lang]/(portal)/portal", "layout");
}

async function notify(author: CurrentUser, projectId: string, body: string, files: string[], sentAt: Date) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { name: true, client: { select: { id: true, name: true, email: true, locale: true } } },
  });
  if (!project) return;

  const recipients =
    author.role === "ADMIN"
      ? [project.client]
      : await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, name: true, email: true, locale: true } });
  const url = portalURL(`/portal/projects/${projectId}?show=messages`);

  await Promise.all(
    recipients.map(async ({ id, name, email, locale }) => {
      const read = await prisma.messageRead.findUnique({ where: { userId_projectId: { userId: id, projectId } } });
      const waiting = await prisma.message.count({
        where: { projectId, authorId: { not: id }, createdAt: { lt: sentAt, ...(read && { gt: read.readAt }) } },
      });
      if (waiting > 0) return;
      await sendMail({
        to: { email, name },
        ...newMessageEmail({ name, author: author.name, projectName: project.name, body, files }, url, toLang(locale)),
      });
    }),
  );
}
