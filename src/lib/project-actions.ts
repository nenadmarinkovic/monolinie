"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { formText, type ProjectField, validateProject } from "@/lib/brief-validation";
import { getActionText } from "@/lib/lang";
import { prisma } from "@/lib/prisma";
import { canEditProject, CLIENT_REASONS, type DeleteReason, STUDIO_REASONS } from "@/lib/project-meta";
import { otherSide, tell } from "@/lib/notifications";
import { notifyNewProject } from "@/lib/project-notify";
import { toLang } from "@/lib/i18n";
import { sendMail } from "@/lib/mail";
import { projectDeletedEmail } from "@/lib/portal-emails";
import { deleteFile } from "@/lib/storage";
import { LABELS } from "@/text/labels";
import { requireUser } from "@/lib/session";
import { ACTIONS } from "@/text/portal";

export type ProjectFormState =
  | { status: "idle" }
  | { status: "error"; message?: string; errors: Partial<Record<ProjectField, string>> };

const HOUR = 60 * 60 * 1000;
const PREVIEW = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const RESERVED = ["www", "portal", "mail", "api", "admin"];

export async function createProject(_: ProjectFormState, form: FormData): Promise<ProjectFormState> {
  const t = await getActionText(ACTIONS);
  const user = await requireUser();
  if (user.role !== "CLIENT") return { status: "error", message: t.clientProjects, errors: {} };

  const { input, errors } = await validateProject(form);
  if (Object.keys(errors).length) return { status: "error", errors };

  const recent = await prisma.project.count({
    where: { clientId: user.id, createdAt: { gte: new Date(Date.now() - HOUR) } },
  });
  if (recent >= 5) {
    return { status: "error", message: t.tooManyProjects, errors: {} };
  }

  const project = await prisma.project.create({
    data: {
      name: input.projectName,
      type: input.type,
      typeOther: input.typeOther,
      summary: input.summary,
      goals: input.goals,
      budget: input.budget,
      wish: input.deadline,
      status: "REQUESTED",
      clientId: user.id,
    },
    select: { id: true },
  });

  notifyNewProject(project.id);
  redirect(`/portal/projects/${project.id}`);
}

export async function updateProject(id: string, _: ProjectFormState, form: FormData): Promise<ProjectFormState> {
  const t = await getActionText(ACTIONS);
  const user = await requireUser();
  const project = await prisma.project.findUnique({ where: { id }, select: { clientId: true, status: true, wish: true } });
  if (!project || (user.role !== "ADMIN" && project.clientId !== user.id)) {
    return { status: "error", message: t.notYours, errors: {} };
  }
  if (!canEditProject(user, project)) {
    return {
      status: "error",
      message: t.scopeAgreed,
      errors: {},
    };
  }

  const { input, errors } = await validateProject(form, { keepDeadline: project.wish });
  const admin = user.role === "ADMIN";
  const preview = admin ? formText(form, "preview").toLowerCase() : "";
  if (preview) {
    if (!PREVIEW.test(preview)) errors.preview = t.previewInvalid;
    else if (RESERVED.includes(preview)) errors.preview = t.previewReserved;
    else if (await prisma.project.findFirst({ where: { preview, id: { not: id } }, select: { id: true } })) {
      errors.preview = t.previewUsed;
    }
  }
  if (Object.keys(errors).length) return { status: "error", errors };

  await prisma.project.update({
    where: { id },
    data: {
      name: input.projectName,
      type: input.type,
      typeOther: input.typeOther,
      summary: input.summary,
      goals: input.goals,
      budget: input.budget,
      wish: input.deadline,
      ...(admin && { preview: preview || null }),
    },
  });
  await tell(otherSide(user, id), { projectId: id, kind: "BRIEF_EDITED", actor: user.name });
  revalidatePath("/[lang]/(portal)/portal", "layout");

  redirect(`/portal/projects/${id}`);
}


export type DeleteProjectResult = { ok: true } | { ok: false; message: string };

export async function deleteProject(projectId: string, form: FormData): Promise<DeleteProjectResult> {
  const t = await getActionText(ACTIONS);
  const user = await requireUser();
  const id = String(projectId);
  const project = await prisma.project.findFirst({
    where: user.role === "ADMIN" ? { id } : { id, clientId: user.id },
    select: { name: true, status: true, clientId: true, client: { select: { name: true, email: true, locale: true } }, _count: { select: { invoices: true } } },
  });
  if (!project) return { ok: false, message: t.notYours };
  if (!canEditProject(user, project)) return { ok: false, message: t.cantDelete };
  if (project._count.invoices > 0) return { ok: false, message: t.hasInvoices };

  const allowed: readonly string[] = user.role === "ADMIN" ? STUDIO_REASONS : CLIENT_REASONS;
  const picked = formText(form, "reason");
  const reason = allowed.includes(picked) ? (picked as DeleteReason) : null;
  const note = formText(form, "note").slice(0, 1000);

  const files = await prisma.attachment.findMany({
    where: { OR: [{ message: { projectId: id } }, { request: { projectId: id } }, { comment: { request: { projectId: id } } }] },
    select: { id: true },
  });
  await prisma.project.delete({ where: { id } });

  after(async () => {
    await Promise.all(files.map((file) => deleteFile(file.id))).catch((error) => console.error(error));
    const recipients =
      user.role === "ADMIN"
        ? project.clientId === user.id
          ? []
          : [project.client]
        : await prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true, locale: true } });
    await Promise.all(
      recipients.map(({ locale, ...to }) => {
        const lang = toLang(locale);
        const text = [reason && LABELS[lang].deleteReason[reason], note].filter(Boolean).join("\n\n");
        return sendMail({ to, ...projectDeletedEmail({ name: to.name, author: user.name, projectName: project.name, reason: text }, lang) });
      }),
    ).catch((error) => console.error(error));
  });
  revalidatePath("/[lang]/(portal)/portal", "layout");
  redirect("/portal/projects");
}
