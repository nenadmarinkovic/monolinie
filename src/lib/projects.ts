import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ATTACHED } from "@/lib/attachment-meta";
import { prisma } from "@/lib/prisma";
import { type CurrentUser, requireUser } from "@/lib/session";

export function scope(user: CurrentUser) {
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
      createdAt: true,
      statusAt: true,
      declinedAt: true,
      client: { select: { name: true, company: true } },
      milestones: { orderBy: { position: "asc" }, select: { status: true, title: true } },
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

export const getRequests = cache(async () => {
  const user = await requireUser();
  const [projects, requests] = await Promise.all([
    prisma.project.findMany({ where: scope(user), orderBy: { updatedAt: "desc" }, select: { id: true, name: true, status: true } }),
    prisma.request.findMany({
      where: { project: scope(user) },
      orderBy: [{ status: "asc" }, { priority: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        createdAt: true,
        doneAt: true,
        files: ATTACHED,
        comments: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: { id: true, body: true, authorId: true, createdAt: true, author: { select: { name: true } }, files: ATTACHED },
        },
        project: { select: { id: true, name: true, client: { select: { name: true, company: true } } } },
      },
    }),
  ]);
  return { user, projects, requests };
});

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

export async function needsWelcome() {
  const user = await requireUser();
  if (user.role !== "CLIENT") return false;
  const seen = await prisma.seen.findUnique({ where: { userId_section: { userId: user.id, section: "WELCOME" } }, select: { userId: true } });
  return !seen;
}
