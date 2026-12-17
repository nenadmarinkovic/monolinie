import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { toDay } from "@/lib/project-meta";
import { scope } from "@/lib/projects";
import { latestUnseen } from "@/lib/seen";
import { requireUser } from "@/lib/session";

export const getInvoices = cache(async () => {
  const user = await requireUser();
  const client = { select: { name: true, company: true } };
  const [projects, rows] = await Promise.all([
    prisma.project.findMany({ where: scope(user), orderBy: { updatedAt: "desc" }, select: { id: true, name: true, client } }),
    prisma.invoice.findMany({
      where: { project: scope(user) },
      orderBy: [{ dueDate: "asc" }, { number: "asc" }],
      select: {
        id: true,
        number: true,
        cents: true,
        dueDate: true,
        status: true,
        paidAt: true,
        createdAt: true,
        project: { select: { id: true, name: true, client } },
      },
    }),
  ]);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Vienna" }).format(new Date());
  const latest = await latestUnseen(
    "INVOICES",
    rows.map((row) => (user.role === "CLIENT" ? row.createdAt : null)),
  );
  const invoices = rows.map((row) => ({ ...row, overdue: row.status === "OPEN" && toDay(row.dueDate)! < today }));
  return {
    user,
    projects,
    latest,
    invoices: [...invoices.filter((invoice) => invoice.status === "OPEN"), ...invoices.filter((invoice) => invoice.status === "PAID").reverse()],
  };
});
