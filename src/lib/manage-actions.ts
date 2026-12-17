"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { formText } from "@/lib/brief-validation";
import { sendMail } from "@/lib/mail";
import { requestDoneEmail } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { MILESTONE, parseDay, REQUEST, STATUS } from "@/lib/project-meta";
import { getCurrentUser } from "@/lib/session";
import type { MilestoneStatus, ProjectStatus, RequestStatus } from "@/generated/prisma/enums";

export type ManageResult = { ok: true } | { ok: false; message: string; field?: "title" | "description" | "dueDate" };

const MISSING: ManageResult = { ok: false, message: "That no longer exists. Reload the page and try again." };
const FORBIDDEN: ManageResult = { ok: false, message: "Only the studio can change this." };

async function isStudio() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

function done(): ManageResult {
  revalidatePath("/(portal)/portal", "layout");
  return { ok: true };
}

export async function setProjectStatus(projectId: string, status: ProjectStatus): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  if (!Object.hasOwn(STATUS, status)) return { ok: false, message: "Pick a status from the list." };
  const id = String(projectId);
  const { count } = await prisma.project.updateMany({ where: { id, status: { not: status } }, data: { status, statusAt: new Date() } });
  if (count) return done();
  return (await prisma.project.count({ where: { id } })) ? done() : MISSING;
}

export async function setProjectStart(projectId: string, day: string): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  const startDate = parseDay(day);
  if (startDate === undefined) return { ok: false, message: "That date isn’t valid." };
  const { count } = await prisma.project.updateMany({ where: { id: String(projectId) }, data: { startDate } });
  return count ? done() : MISSING;
}

export async function saveMilestone(projectId: string, milestoneId: string | null, form: FormData): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;

  const title = formText(form, "title");
  const description = formText(form, "description");
  const dueDate = parseDay(formText(form, "dueDate"));
  if (!title) return { ok: false, field: "title", message: "Give the milestone a title." };
  if (title.length > 120) return { ok: false, field: "title", message: "Keep the title under 120 characters." };
  if (description.length > 500) return { ok: false, field: "description", message: "Keep it under 500 characters." };
  if (dueDate === undefined) return { ok: false, field: "dueDate", message: "That date isn’t valid." };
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
  return saved ? done() : MISSING;
}

export async function setMilestoneStatus(projectId: string, milestoneId: string, status: MilestoneStatus): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  if (!Object.hasOwn(MILESTONE, status)) return { ok: false, message: "Pick a status from the list." };
  const [{ count }] = await prisma.$transaction([
    prisma.milestone.updateMany({ where: { id: String(milestoneId), projectId: String(projectId) }, data: { status } }),
    prisma.project.updateMany({ where: { id: String(projectId) }, data: { updatedAt: new Date() } }),
  ]);
  return count ? done() : MISSING;
}

export async function setRequestStatus(requestId: string, status: RequestStatus): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  if (!Object.hasOwn(REQUEST, status)) return { ok: false, message: "Pick a status from the list." };
  const id = String(requestId);
  const request = await prisma.request.findUnique({
    where: { id },
    select: { title: true, project: { select: { name: true, client: { select: { name: true, email: true } } } } },
  });
  if (!request) return MISSING;

  const [{ count }] = await prisma.$transaction([
    prisma.request.updateMany({ where: { id, status: { not: status } }, data: { status, doneAt: status === "DONE" ? new Date() : null } }),
    prisma.project.updateMany({ where: { requests: { some: { id } } }, data: { updatedAt: new Date() } }),
  ]);
  if (count && status === "DONE") {
    const { name: projectName, client } = request.project;
    after(() =>
      sendMail({ to: client, ...requestDoneEmail({ name: client.name, projectName, title: request.title }) }).catch((error) => console.error(error)),
    );
  }
  return done();
}

export async function deleteMilestone(projectId: string, milestoneId: string): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  const [{ count }] = await prisma.$transaction([
    prisma.milestone.deleteMany({ where: { id: String(milestoneId), projectId: String(projectId) } }),
    prisma.project.updateMany({ where: { id: String(projectId) }, data: { updatedAt: new Date() } }),
  ]);
  return count ? done() : MISSING;
}

export async function reorderMilestones(projectId: string, ids: string[]): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  if (!Array.isArray(ids)) return MISSING;
  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id: String(projectId) }, data: { updatedAt: new Date() } });
    if (!count) return false;
    const current = await tx.milestone.findMany({ where: { projectId }, select: { id: true } });
    const known = new Set(current.map((milestone) => milestone.id));
    if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) return false;
    for (const [position, id] of ids.entries()) await tx.milestone.update({ where: { id }, data: { position } });
    return true;
  });
  return saved ? done() : { ok: false, message: "The milestones have changed. Reload the page and try again." };
}
