"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { formText } from "@/lib/brief-validation";
import { sendMail } from "@/lib/mail";
import { newMessageEmail } from "@/lib/message-emails";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { type CurrentUser, getCurrentUser } from "@/lib/session";

export type MessageResult = { ok: true } | { ok: false; message: string };

export async function sendMessage(projectId: string, form: FormData): Promise<MessageResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "You’re signed out. Sign in and try again." };

  const id = String(projectId);
  const body = formText(form, "message");
  if (!body) return { ok: false, message: "Write a message first." };
  if (body.length > 5000) return { ok: false, message: "Keep it under 5,000 characters." };

  const message = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id, ...scope(user) }, data: { updatedAt: new Date() } });
    if (!count) return null;
    const created = await tx.message.create({ data: { projectId: id, authorId: user.id, body }, select: { createdAt: true } });
    await tx.messageRead.upsert({
      where: { userId_projectId: { userId: user.id, projectId: id } },
      create: { userId: user.id, projectId: id, readAt: created.createdAt },
      update: { readAt: created.createdAt },
    });
    return created;
  });
  if (!message) return { ok: false, message: "That project no longer exists. Reload the page and try again." };

  after(() => notify(user, id, body, message.createdAt).catch((error) => console.error(error)));
  revalidatePath("/(portal)/portal", "layout");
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
  revalidatePath("/(portal)/portal", "layout");
}

async function notify(author: CurrentUser, projectId: string, body: string, sentAt: Date) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { name: true, client: { select: { id: true, name: true, email: true } } },
  });
  if (!project) return;

  const recipients =
    author.role === "ADMIN"
      ? [project.client]
      : await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, name: true, email: true } });
  const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const url = `${baseURL}/portal/projects/${projectId}?show=messages`;

  await Promise.all(
    recipients.map(async ({ id, name, email }) => {
      const read = await prisma.messageRead.findUnique({ where: { userId_projectId: { userId: id, projectId } } });
      const waiting = await prisma.message.count({
        where: { projectId, authorId: { not: id }, createdAt: { lt: sentAt, ...(read && { gt: read.readAt }) } },
      });
      if (waiting > 0) return;
      await sendMail({
        to: { email, name },
        ...newMessageEmail({ name, author: author.name, projectName: project.name, body }, url),
      });
    }),
  );
}
