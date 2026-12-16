"use server";

import { redirect } from "next/navigation";
import { type ProjectField, validateProject } from "@/lib/brief-validation";
import { prisma } from "@/lib/prisma";
import { canEditProject } from "@/lib/project-meta";
import { requireUser } from "@/lib/session";

export type ProjectFormState =
  | { status: "idle" }
  | { status: "error"; message?: string; errors: Partial<Record<ProjectField, string>> };

const HOUR = 60 * 60 * 1000;

export async function createProject(_: ProjectFormState, form: FormData): Promise<ProjectFormState> {
  const user = await requireUser();
  if (user.role !== "CLIENT") return { status: "error", message: "Only client accounts can start a project here.", errors: {} };

  const { input, errors } = validateProject(form);
  if (Object.keys(errors).length) return { status: "error", errors };

  const recent = await prisma.project.count({
    where: { clientId: user.id, createdAt: { gte: new Date(Date.now() - HOUR) } },
  });
  if (recent >= 5) {
    return { status: "error", message: "You’ve started a few projects already. Please try again in an hour.", errors: {} };
  }

  const project = await prisma.project.create({
    data: {
      name: input.projectName,
      type: input.type,
      typeOther: input.typeOther,
      summary: input.summary,
      goals: input.goals,
      budget: input.budget,
      deadline: input.deadline,
      status: "REQUESTED",
      clientId: user.id,
    },
    select: { id: true },
  });

  redirect(`/portal/projects/${project.id}`);
}

export async function updateProject(id: string, _: ProjectFormState, form: FormData): Promise<ProjectFormState> {
  const user = await requireUser();
  const project = await prisma.project.findUnique({ where: { id }, select: { clientId: true, status: true, deadline: true } });
  if (!project || (user.role !== "ADMIN" && project.clientId !== user.id)) {
    return { status: "error", message: "This project doesn’t exist or isn’t yours.", errors: {} };
  }
  if (!canEditProject(user, project)) {
    return {
      status: "error",
      message: "The scope of this project is agreed, so it can’t be edited here. Ask the studio for changes instead.",
      errors: {},
    };
  }

  const { input, errors } = validateProject(form, { keepDeadline: project.deadline });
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
      deadline: input.deadline,
    },
  });

  redirect(`/portal/projects/${id}`);
}
