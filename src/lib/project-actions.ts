"use server";

import { redirect } from "next/navigation";
import { type ProjectField, validateProject } from "@/lib/brief-validation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export type NewProjectState = { status: "idle" } | { status: "error"; message?: string; errors: Partial<Record<ProjectField, string>> };

const HOUR = 60 * 60 * 1000;

export async function createProject(_: NewProjectState, form: FormData): Promise<NewProjectState> {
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
