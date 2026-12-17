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
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { ACTIONS } from "@/text/portal";

export type RequestField = "projectId" | "title" | "description";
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

  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id: projectId, clientId: user.id }, data: { updatedAt: new Date() } });
    if (!count) return null;
    const created = await tx.request.create({ data: { projectId, title, description: description || null }, select: { id: true } });
    return { names: await attachFiles(tx, files, user.id, { requestId: created.id }) };
  }).catch(filesGone);
  if (saved === "filesGone") return { ok: false, message: t.filesGone };
  if (!saved) return { ok: false, message: t.projectGone };

  after(() => notifyStudio({ projectId, author: user.name, title, description, files: saved.names }).catch((error) => console.error(error)));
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
