import "server-only";
import { cache } from "react";
import { getUnread } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { toDay } from "@/lib/project-meta";
import { requireUser } from "@/lib/session";

const client = { select: { name: true, company: true } };

export const getTodo = cache(async () => {
  const user = await requireUser();
  const admin = user.role === "ADMIN";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Vienna" }).format(new Date());

  const [unread, projects, requests, invoices] = await Promise.all([
    getUnread(),
    prisma.project.findMany({
      where: { ...scope(user), status: { in: ["REQUESTED", "PROPOSAL", "REVIEW"] } },
      orderBy: { statusAt: { sort: "asc", nulls: "first" } },
      select: {
        id: true,
        name: true,
        status: true,
        statusAt: true,
        declinedAt: true,
        createdAt: true,
        client,
        milestones: { where: { status: "IN_PROGRESS" }, orderBy: { position: "asc" }, take: 1, select: { title: true } },
      },
    }),
    admin
      ? prisma.request.findMany({
          where: { status: "OPEN" },
          orderBy: { createdAt: "asc" },
          select: { id: true, title: true, project: { select: { name: true, client } } },
        })
      : [],
    prisma.invoice.findMany({
      where: { status: "OPEN", project: scope(user) },
      orderBy: { dueDate: "asc" },
      select: { id: true, number: true, cents: true, dueDate: true, reportedAt: true, project: { select: { client } } },
    }),
  ]);

  const names = unread.size
    ? await prisma.project.findMany({ where: { id: { in: [...unread.keys()] }, ...scope(user) }, select: { id: true, name: true, client } })
    : [];

  return {
    admin,
    unread: names.map((project) => ({ project, count: unread.get(project.id) ?? 0 })),
    projects,
    requests,
    invoices: invoices
      .map((invoice) => ({ ...invoice, overdue: toDay(invoice.dueDate)! < today }))
      .filter((invoice) => (admin ? invoice.overdue || invoice.reportedAt : !invoice.reportedAt)),
  };
});

export const getProjectDue = cache(async (projectId: string) => {
  const user = await requireUser();
  const admin = user.role === "ADMIN";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Vienna" }).format(new Date());
  const [invoices, requests] = await Promise.all([
    prisma.invoice.findMany({
      where: { projectId, status: "OPEN", project: scope(user) },
      orderBy: { dueDate: "asc" },
      select: { id: true, number: true, cents: true, dueDate: true, reportedAt: true },
    }),
    admin ? prisma.request.count({ where: { projectId, status: "OPEN" } }) : 0,
  ]);
  return {
    admin,
    requests,
    invoices: invoices
      .map((invoice) => ({ ...invoice, overdue: toDay(invoice.dueDate)! < today }))
      .filter((invoice) => (admin ? invoice.overdue || invoice.reportedAt : !invoice.reportedAt)),
  };
});
