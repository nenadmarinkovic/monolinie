"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { attachFiles, attachmentIds, filesGone, tooManyFiles } from "@/lib/attachments";
import { MAX_FILES } from "@/lib/attachment-meta";
import { formText } from "@/lib/brief-validation";
import { toLang } from "@/lib/i18n";
import { getActionText } from "@/lib/lang";
import { sendMail } from "@/lib/mail";
import type { MessageResult } from "@/lib/message-actions";
import { otherSide, tell } from "@/lib/notifications";
import { newCommentEmail } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { deleteFile } from "@/lib/storage";
import { ACTIONS } from "@/text/portal";

export async function addComment(requestId: string, form: FormData): Promise<MessageResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(requestId);
  const body = formText(form, "message");
  const files = attachmentIds(form);
  if (!body && files.length === 0) return { ok: false, message: t.writeFirst };
  if (body.length > 5000) return { ok: false, message: t.under5000 };
  if (tooManyFiles(files)) return { ok: false, message: t.tooManyFiles(MAX_FILES) };

  const sent = await prisma.$transaction(async (tx) => {
    const request = await tx.request.findFirst({
      where: { id, project: scope(user) },
      select: { title: true, project: { select: { id: true, name: true } } },
    });
    if (!request) return null;
    const created = await tx.requestComment.create({ data: { requestId: id, authorId: user.id, body }, select: { id: true } });
    const names = await attachFiles(tx, files, user.id, { commentId: created.id });
    await tx.project.update({ where: { id: request.project.id }, data: { updatedAt: new Date() } });
    return { ...request, names };
  }).catch(filesGone);
  if (sent === "filesGone") return { ok: false, message: t.filesGone };
  if (!sent) return { ok: false, message: t.missing };

  const { title, names, project } = sent;
  const recipients = await otherSide(user, project.id);
  const waiting = await prisma.notification.findMany({
    where: { userId: { in: recipients }, kind: "REQUEST_COMMENT", targetId: id, readAt: null },
    select: { userId: true },
  });
  const told = new Set(waiting.map((notice) => notice.userId));
  await tell(recipients, { projectId: project.id, kind: "REQUEST_COMMENT", targetId: id, subject: title, actor: user.name });
  after(async () => {
    const people = await prisma.user.findMany({
      where: { id: { in: recipients.filter((recipient) => !told.has(recipient)) } },
      select: { name: true, email: true, locale: true },
    });
    await Promise.all(
      people.map(({ locale, ...to }) =>
        sendMail({
          to,
          ...newCommentEmail({ name: to.name, author: user.name, projectName: project.name, title, body, files: names, requestId: id }, toLang(locale)),
        }),
      ),
    ).catch((error) => console.error(error));
  });
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

export async function deleteComment(commentId: string): Promise<MessageResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(commentId);
  const where = user.role === "ADMIN" ? { id } : { id, authorId: user.id, request: { project: scope(user) } };
  const files = await prisma.$transaction(async (tx) => {
    const comment = await tx.requestComment.findFirst({ where, select: { files: { select: { id: true } } } });
    if (!comment) return null;
    await tx.requestComment.delete({ where: { id } });
    return comment.files;
  });
  if (!files) return { ok: false, message: t.missing };

  after(() => Promise.all(files.map((file) => deleteFile(file.id))).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}
