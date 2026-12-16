import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { type CurrentUser, requireUser } from "@/lib/session";

function scope(user: CurrentUser) {
  return user.role === "ADMIN" ? {} : { clientId: user.id };
}

export async function getProjects() {
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: scope(user),
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      summary: true,
      type: true,
      typeOther: true,
      status: true,
      deadline: true,
      client: { select: { name: true, company: true } },
      milestones: { select: { status: true } },
    },
  });
  return { user, projects };
}

export async function getProject(id: string) {
  const user = await requireUser();
  const project = await prisma.project.findFirst({
    where: { id, ...scope(user) },
    include: {
      client: { select: { name: true, company: true, email: true } },
      milestones: { orderBy: { position: "asc" } },
    },
  });
  if (!project) notFound();
  return { user, project };
}

export async function getProjectName(id: string) {
  const user = await requireUser();
  const project = await prisma.project.findFirst({ where: { id, ...scope(user) }, select: { name: true } });
  return project?.name ?? null;
}

export const getOverview = cache(async () => {
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: scope(user),
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      type: true,
      typeOther: true,
      status: true,
      deadline: true,
      updatedAt: true,
      client: { select: { name: true, company: true } },
      milestones: {
        orderBy: { position: "asc" },
        select: { id: true, title: true, status: true, dueDate: true },
      },
    },
  });
  return { user, projects };
});
