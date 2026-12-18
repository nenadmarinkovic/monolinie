"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { InvoiceStatus } from "@/generated/prisma/enums";
import { formText } from "@/lib/brief-validation";
import { formatMoney, MAX_PDF_MB, parseAmount } from "@/lib/invoice-meta";
import { toLang } from "@/lib/i18n";
import { getActionText } from "@/lib/lang";
import { sendMail } from "@/lib/mail";
import type { ManageResult } from "@/lib/manage-actions";
import { newInvoiceEmail, paymentEmail } from "@/lib/portal-emails";
import { clientIds, studioIds, tell } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { formatDate, parseDay } from "@/lib/project-meta";
import { getCurrentUser } from "@/lib/session";
import { ACTIONS } from "@/text/portal";

export type InvoiceField = "projectId" | "number" | "amount" | "dueDate" | "file" | "description";
export type InvoiceResult = { ok: true } | { ok: false; message: string; field?: InvoiceField };

async function isStudio() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

function done() {
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true as const };
}

export async function createInvoice(form: FormData): Promise<InvoiceResult> {
  const t = await getActionText(ACTIONS);
  if (!(await isStudio())) return { ok: false, message: t.studioOnly };

  const projectId = formText(form, "projectId");
  const number = formText(form, "number");
  const cents = parseAmount(formText(form, "amount"));
  const dueDate = parseDay(formText(form, "dueDate"));
  const description = formText(form, "description");
  const upload = form.get("file");
  if (description.length > 200) return { ok: false, field: "description", message: t.under200 };
  if (!projectId) return { ok: false, field: "projectId", message: t.pickProject };
  if (!number) return { ok: false, field: "number", message: t.invoiceNumber };
  if (number.length > 40) return { ok: false, field: "number", message: t.under40 };
  if (cents === null) return { ok: false, field: "amount", message: t.invoiceAmount };
  if (!dueDate) return { ok: false, field: "dueDate", message: t.invoiceDue };
  if (!(upload instanceof File) || upload.size === 0) return { ok: false, field: "file", message: t.invoiceFile };
  if (upload.size > MAX_PDF_MB * 1024 * 1024) return { ok: false, field: "file", message: t.fileLarge(MAX_PDF_MB) };
  const file = new Uint8Array(await upload.arrayBuffer());
  if (!new TextDecoder("latin1").decode(file.subarray(0, 1024)).includes("%PDF-")) return { ok: false, field: "file", message: t.notPdf };

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { name: true, client: { select: { name: true, email: true, locale: true } } },
  });
  if (!project) return { ok: false, message: t.missing };

  let invoiceId: string;
  try {
    const [invoice] = await prisma.$transaction([
      prisma.invoice.create({ data: { projectId, number, cents, dueDate, file, description: description || null }, select: { id: true } }),
      prisma.project.update({ where: { id: projectId }, data: { updatedAt: new Date() }, select: { id: true } }),
    ]);
    invoiceId = invoice.id;
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return { ok: false, field: "number", message: t.numberUsed };
    throw error;
  }

  await tell(clientIds(projectId), { projectId, kind: "INVOICE", targetId: invoiceId, subject: number });
  const { locale, ...to } = project.client;
  const lang = toLang(locale);
  after(() =>
    sendMail({
      to,
      ...newInvoiceEmail({ name: to.name, projectName: project.name, number, amount: formatMoney(cents, lang), due: formatDate(dueDate, lang) }, lang),
    }).catch((error) => console.error(error)),
  );
  return done();
}

export async function setInvoiceStatus(invoiceId: string, status: InvoiceStatus): Promise<ManageResult> {
  const t = await getActionText(ACTIONS);
  if (!(await isStudio())) return { ok: false, message: t.studioOnly };
  if (!Object.hasOwn(InvoiceStatus, status)) return { ok: false, message: t.pickStatus };
  const id = String(invoiceId);
  const { count } = await prisma.invoice.updateMany({
    where: { id, status: { not: status } },
    data: { status, paidAt: status === "PAID" ? new Date() : null, ...(status === "OPEN" && { reportedAt: null }) },
  });
  const invoice = await prisma.invoice.findUnique({ where: { id }, select: { number: true, projectId: true } });
  if (!invoice) return { ok: false, message: t.missing };
  if (count && status === "PAID") {
    await tell(clientIds(invoice.projectId), { projectId: invoice.projectId, kind: "INVOICE", targetId: id, subject: invoice.number, status });
  }
  return done();
}

export async function deleteInvoice(invoiceId: string): Promise<ManageResult> {
  const t = await getActionText(ACTIONS);
  if (!(await isStudio())) return { ok: false, message: t.studioOnly };
  const { count } = await prisma.invoice.deleteMany({ where: { id: String(invoiceId) } });
  return count ? done() : { ok: false, message: t.missing };
}

export async function reportPayment(invoiceId: string): Promise<ManageResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };
  const id = String(invoiceId);
  const { count } = await prisma.invoice.updateMany({
    where: { id, status: "OPEN", reportedAt: null, project: { clientId: user.id } },
    data: { reportedAt: new Date() },
  });
  if (!count) return { ok: false, message: t.alreadyReported };
  const invoice = await prisma.invoice.findUnique({ where: { id }, select: { number: true, cents: true, projectId: true, project: { select: { name: true } } } });
  if (!invoice) return done();
  await tell(studioIds(), { projectId: invoice.projectId, kind: "PAYMENT", targetId: id, subject: invoice.number, actor: user.name });
  after(async () => {
    const studio = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true, locale: true } });
    await Promise.all(
      studio.map(({ locale, ...to }) => {
        const lang = toLang(locale);
        const quote = `${invoice.number}\n${formatMoney(invoice.cents, lang)}`;
        return sendMail({ to, ...paymentEmail({ name: to.name, author: user.name, projectName: invoice.project.name, number: invoice.number, quote }, lang) });
      }),
    ).catch((error) => console.error(error));
  });
  return done();
}

export async function paymentMissing(invoiceId: string): Promise<ManageResult> {
  const t = await getActionText(ACTIONS);
  if (!(await isStudio())) return { ok: false, message: t.studioOnly };
  const id = String(invoiceId);
  const { count } = await prisma.invoice.updateMany({ where: { id, status: "OPEN", reportedAt: { not: null } }, data: { reportedAt: null } });
  if (!count) return done();
  const invoice = await prisma.invoice.findUnique({ where: { id }, select: { number: true, projectId: true } });
  if (invoice) await tell(clientIds(invoice.projectId), { projectId: invoice.projectId, kind: "PAYMENT_MISSING", targetId: id, subject: invoice.number });
  return done();
}
