"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { formText } from "@/lib/brief-validation";
import { getActionText } from "@/lib/lang";
import { toLang } from "@/lib/i18n";
import { sendMail } from "@/lib/mail";
import { requestDoneEmail } from "@/lib/portal-emails";
import { clientIds, tell } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { parseDay } from "@/lib/project-meta";
import { getCurrentUser } from "@/lib/session";
import { MilestoneStatus, ProjectStatus, RequestStatus } from "@/generated/prisma/enums";
import { ACTIONS } from "@/text/portal";

export type ManageResult = { ok: true } | { ok: false; message: string; field?: "title" | "description" | "dueDate" };

type PlainText = { [K in keyof Texts]: Texts[K] extends string ? K : never }[keyof Texts];
type Texts = (typeof ACTIONS)["en"];

async function fail(key: PlainText, field?: "title" | "description" | "dueDate"): Promise<ManageResult> {
  return { ok: false, message: (await getActionText(ACTIONS))[key], field };
}

async function isStudio() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

function done(): ManageResult {
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

export async function setProjectStatus(projectId: string, status: ProjectStatus): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");
  if (!Object.hasOwn(ProjectStatus, status)) return fail("pickStatus");
  const id = String(projectId);
  const { count } = await prisma.project.updateMany({ where: { id, status: { not: status } }, data: { status, statusAt: new Date() } });
  if (count) {
    await tell(clientIds(id), { projectId: id, kind: "STATUS", status });
    return done();
  }
  return (await prisma.project.count({ where: { id } })) ? done() : fail("missing");
}

export async function setProjectStart(projectId: string, day: string): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");
  const startDate = parseDay(day);
  if (startDate === undefined) return fail("dateInvalid");
  const { count } = await prisma.project.updateMany({ where: { id: String(projectId) }, data: { startDate } });
  return count ? done() : fail("missing");
}

export async function saveMilestone(projectId: string, milestoneId: string | null, form: FormData): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");

  const title = formText(form, "title");
  const description = formText(form, "description");
  const dueDate = parseDay(formText(form, "dueDate"));
  if (!title) return fail("milestoneTitle", "title");
  if (title.length > 120) return fail("titleLong", "title");
  if (description.length > 500) return fail("under500", "description");
  if (dueDate === undefined) return fail("dateInvalid", "dueDate");
  const data = { title, description: description || null, dueDate };

  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id: String(projectId) }, data: { updatedAt: new Date() } });
    if (!count) return false;
    if (milestoneId) {
      const updated = await tx.milestone.updateMany({ where: { id: String(milestoneId), projectId }, data });
      return updated.count > 0;
    }
    const last = await tx.milestone.aggregate({ where: { projectId }, _max: { position: true } });
    await tx.milestone.create({ data: { ...data, projectId, position: (last._max.position ?? -1) + 1 } });
    return true;
  });
  return saved ? done() : fail("missing");
}

export async function setMilestoneStatus(projectId: string, milestoneId: string, status: MilestoneStatus): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");
  if (!Object.hasOwn(MilestoneStatus, status)) return fail("pickStatus");
  const id = String(milestoneId);
  const project = String(projectId);
  const [{ count }] = await prisma.$transaction([
    prisma.milestone.updateMany({ where: { id, projectId: project }, data: { status } }),
    prisma.project.updateMany({ where: { id: project }, data: { updatedAt: new Date() } }),
  ]);
  if (!count) return fail("missing");
  if (status === "UPCOMING") {
    await prisma.notification.deleteMany({ where: { projectId: project, kind: "MILESTONE", targetId: id, readAt: null } });
  } else {
    const milestone = await prisma.milestone.findUnique({ where: { id }, select: { title: true } });
    await tell(clientIds(project), { projectId: project, kind: "MILESTONE", targetId: id, subject: milestone?.title, status });
  }
  return done();
}

export async function setRequestStatus(requestId: string, status: RequestStatus): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");
  if (!Object.hasOwn(RequestStatus, status)) return fail("pickStatus");
  const id = String(requestId);
  const request = await prisma.request.findUnique({
    where: { id },
    select: { title: true, projectId: true, project: { select: { name: true, client: { select: { name: true, email: true, locale: true } } } } },
  });
  if (!request) return fail("missing");

  const [{ count }] = await prisma.$transaction([
    prisma.request.updateMany({ where: { id, status: { not: status } }, data: { status, doneAt: status === "DONE" ? new Date() : null } }),
    prisma.project.updateMany({ where: { requests: { some: { id } } }, data: { updatedAt: new Date() } }),
  ]);
  if (count && status === "DONE") {
    await tell(clientIds(request.projectId), { projectId: request.projectId, kind: "REQUEST_DONE", targetId: id, subject: request.title });
    const { name: projectName, client } = request.project;
    const { locale, ...to } = client;
    after(() =>
      sendMail({ to, ...requestDoneEmail({ name: to.name, projectName, title: request.title }, toLang(locale)) }).catch((error) => console.error(error)),
    );
  }
  return done();
}

export async function deleteMilestone(projectId: string, milestoneId: string): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");
  const [{ count }] = await prisma.$transaction([
    prisma.milestone.deleteMany({ where: { id: String(milestoneId), projectId: String(projectId) } }),
    prisma.project.updateMany({ where: { id: String(projectId) }, data: { updatedAt: new Date() } }),
  ]);
  return count ? done() : fail("missing");
}

export async function reorderMilestones(projectId: string, ids: string[]): Promise<ManageResult> {
  if (!(await isStudio())) return fail("studioOnly");
  if (!Array.isArray(ids)) return fail("missing");
  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id: String(projectId) }, data: { updatedAt: new Date() } });
    if (!count) return false;
    const current = await tx.milestone.findMany({ where: { projectId }, select: { id: true } });
    const known = new Set(current.map((milestone) => milestone.id));
    if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) return false;
    for (const [position, id] of ids.entries()) await tx.milestone.update({ where: { id }, data: { position } });
    return true;
  });
  return saved ? done() : fail("milestonesChanged");
}
