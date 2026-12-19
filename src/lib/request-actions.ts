"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { attachFiles, attachmentIds, filesGone, tooManyFiles } from "@/lib/attachments";
import { MAX_FILES } from "@/lib/attachment-meta";
import { formText } from "@/lib/brief-validation";
import { toLang } from "@/lib/i18n";
import { getActionText } from "@/lib/lang";
import { sendMail } from "@/lib/mail";
import { newRequestEmail } from "@/lib/portal-emails";
import { otherSide, studioIds, tell } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { acceptsRequests, CLIENT_EDITABLE } from "@/lib/project-meta";
import { getCurrentUser, type CurrentUser } from "@/lib/session";
import { deleteFile } from "@/lib/storage";
import { RequestPriority } from "@/generated/prisma/enums";
import { ACTIONS } from "@/text/portal";

export type RequestField = "projectId" | "title" | "description";

function priorityOf(form: FormData) {
  const value = formText(form, "priority");
  return Object.hasOwn(RequestPriority, value) ? (value as RequestPriority) : RequestPriority.NORMAL;
}
export type RequestResult = { ok: true } | { ok: false; message: string; field?: RequestField };

export async function createRequest(form: FormData): Promise<RequestResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };
  if (user.role !== "CLIENT") return { ok: false, message: t.clientsOnly };

  const projectId = formText(form, "projectId");
  const title = formText(form, "title");
  const description = formText(form, "description");
  const files = attachmentIds(form);
  if (!projectId) return { ok: false, field: "projectId", message: t.pickProject };
  if (!title) return { ok: false, field: "title", message: t.requestTitle };
  if (title.length > 120) return { ok: false, field: "title", message: t.under120 };
  if (description.length > 5000) return { ok: false, field: "description", message: t.under5000 };
  if (tooManyFiles(files)) return { ok: false, message: t.tooManyFiles(MAX_FILES) };

  const project = await prisma.project.findFirst({ where: { id: projectId, clientId: user.id }, select: { status: true } });
  if (!project) return { ok: false, message: t.projectGone };
  if (!acceptsRequests(project.status)) return { ok: false, message: t.requestsNotYet };

  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({
      where: { id: projectId, clientId: user.id, status: { notIn: CLIENT_EDITABLE } },
      data: { updatedAt: new Date() },
    });
    if (!count) return null;
    const created = await tx.request.create({
      data: { projectId, title, description: description || null, priority: priorityOf(form) },
      select: { id: true },
    });
    return { id: created.id, names: await attachFiles(tx, files, user.id, { requestId: created.id }) };
  }).catch(filesGone);
  if (saved === "filesGone") return { ok: false, message: t.filesGone };
  if (!saved) return { ok: false, message: t.projectGone };

  await tell(studioIds(), { projectId, kind: "REQUEST_NEW", targetId: saved.id, subject: title, actor: user.name });
  after(() => notifyStudio({ projectId, author: user.name, title, description, files: saved.names }).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

function editable(id: string, user: CurrentUser) {
  return user.role === "ADMIN" ? { id } : { id, project: { clientId: user.id } };
}

export async function updateRequest(requestId: string, form: FormData): Promise<RequestResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(requestId);
  const title = formText(form, "title");
  const description = formText(form, "description");
  const files = attachmentIds(form);
  const removed = new Set(form.getAll("removeFile").filter((value) => typeof value === "string"));
  if (!title) return { ok: false, field: "title", message: t.requestTitle };
  if (title.length > 120) return { ok: false, field: "title", message: t.under120 };
  if (description.length > 5000) return { ok: false, field: "description", message: t.under5000 };
  if (tooManyFiles(files)) return { ok: false, message: t.tooManyFiles(MAX_FILES) };

  const saved = await prisma.$transaction(async (tx) => {
    const request = await tx.request.findFirst({
      where: editable(id, user),
      select: { projectId: true, files: { select: { id: true, position: true } } },
    });
    if (!request) return null;
    const gone = request.files.filter((file) => removed.has(file.id)).map((file) => file.id);
    if (request.files.length - gone.length + files.length > MAX_FILES) return "tooMany" as const;
    await tx.request.update({ where: { id }, data: { title, description: description || null, priority: priorityOf(form) } });
    if (gone.length) await tx.attachment.deleteMany({ where: { id: { in: gone }, requestId: id } });
    await attachFiles(tx, files, user.id, { requestId: id }, Math.max(-1, ...request.files.map((file) => file.position)) + 1);
    return { gone, projectId: request.projectId };
  }).catch(filesGone);
  if (saved === "filesGone") return { ok: false, message: t.filesGone };
  if (saved === "tooMany") return { ok: false, message: t.tooManyFiles(MAX_FILES) };
  if (!saved) return { ok: false, message: t.missing };

  await tell(otherSide(user, saved.projectId), { projectId: saved.projectId, kind: "REQUEST_EDITED", targetId: id, subject: title, actor: user.name });
  after(() => Promise.all(saved.gone.map((file) => deleteFile(file))).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

export async function deleteRequest(requestId: string): Promise<RequestResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(requestId);
  const removed = await prisma.$transaction(async (tx) => {
    const request = await tx.request.findFirst({ where: editable(id, user),
      select: { title: true, projectId: true, files: { select: { id: true } }, comments: { select: { files: { select: { id: true } } } } },
    });
    if (!request) return null;
    await tx.notification.deleteMany({ where: { targetId: id, kind: { in: ["REQUEST_NEW", "REQUEST_STARTED", "REQUEST_DONE", "REQUEST_EDITED", "REQUEST_COMMENT"] } } });
    await tx.request.delete({ where: { id } });
    return request;
  });
  if (!removed) return { ok: false, message: t.missing };
  const files = [...removed.files, ...removed.comments.flatMap((comment) => comment.files)];

  await tell(otherSide(user, removed.projectId), { projectId: removed.projectId, kind: "REQUEST_DELETED", subject: removed.title, actor: user.name });

  after(() => Promise.all(files.map((file) => deleteFile(file.id))).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

async function notifyStudio({ projectId, ...request }: { projectId: string; author: string; title: string; description: string; files: string[] }) {
  const [project, studio] = await Promise.all([
    prisma.project.findUnique({ where: { id: projectId }, select: { name: true } }),
    prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true, locale: true } }),
  ]);
  if (!project) return;
  await Promise.all(studio.map(({ locale, ...to }) => sendMail({ to, ...newRequestEmail({ ...request, name: to.name, projectName: project.name }, toLang(locale)) })));
}
