"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import type { InvoiceStatus } from "@/generated/prisma/enums";
import { formText } from "@/lib/brief-validation";
import { formatMoney, MAX_PDF_MB, parseAmount } from "@/lib/invoice-meta";
import { sendMail } from "@/lib/mail";
import type { ManageResult } from "@/lib/manage-actions";
import { newInvoiceEmail } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { formatDate, INVOICE, parseDay } from "@/lib/project-meta";
import { getCurrentUser } from "@/lib/session";

export type InvoiceField = "projectId" | "number" | "amount" | "dueDate" | "file";
export type InvoiceResult = { ok: true } | { ok: false; message: string; field?: InvoiceField };

const FORBIDDEN = { ok: false as const, message: "Only the studio can change this." };
const MISSING = { ok: false as const, message: "That no longer exists. Reload the page and try again." };

async function isStudio() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

function done() {
  revalidatePath("/(portal)/portal", "layout");
  return { ok: true as const };
}

export async function createInvoice(form: FormData): Promise<InvoiceResult> {
  if (!(await isStudio())) return FORBIDDEN;

  const projectId = formText(form, "projectId");
  const number = formText(form, "number");
  const cents = parseAmount(formText(form, "amount"));
  const dueDate = parseDay(formText(form, "dueDate"));
  const upload = form.get("file");
  if (!projectId) return { ok: false, field: "projectId", message: "Pick a project." };
  if (!number) return { ok: false, field: "number", message: "Enter the invoice number." };
  if (number.length > 40) return { ok: false, field: "number", message: "Keep it under 40 characters." };
  if (cents === null) return { ok: false, field: "amount", message: "Enter an amount, e.g. 1,500.00." };
  if (!dueDate) return { ok: false, field: "dueDate", message: "Pick a due date." };
  if (!(upload instanceof File) || upload.size === 0) return { ok: false, field: "file", message: "Add the invoice as a PDF." };
  if (upload.size > MAX_PDF_MB * 1024 * 1024) return { ok: false, field: "file", message: `Keep the PDF under ${MAX_PDF_MB} MB.` };
  const file = new Uint8Array(await upload.arrayBuffer());
  if (!new TextDecoder("latin1").decode(file.subarray(0, 1024)).includes("%PDF-")) return { ok: false, field: "file", message: "That file isn’t a PDF." };

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { name: true, client: { select: { name: true, email: true } } },
  });
  if (!project) return MISSING;

  try {
    await prisma.$transaction([
      prisma.invoice.create({ data: { projectId, number, cents, dueDate, file }, select: { id: true } }),
      prisma.project.update({ where: { id: projectId }, data: { updatedAt: new Date() }, select: { id: true } }),
    ]);
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return { ok: false, field: "number", message: "That number is already used." };
    throw error;
  }

  after(() =>
    sendMail({
      to: project.client,
      ...newInvoiceEmail({ name: project.client.name, projectName: project.name, number, amount: formatMoney(cents), due: formatDate(dueDate)! }),
    }).catch((error) => console.error(error)),
  );
  return done();
}

export async function setInvoiceStatus(invoiceId: string, status: InvoiceStatus): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  if (!Object.hasOwn(INVOICE, status)) return { ok: false, message: "Pick a status from the list." };
  const { count } = await prisma.invoice.updateMany({
    where: { id: String(invoiceId) },
    data: { status, paidAt: status === "PAID" ? new Date() : null },
  });
  return count ? done() : MISSING;
}

export async function deleteInvoice(invoiceId: string): Promise<ManageResult> {
  if (!(await isStudio())) return FORBIDDEN;
  const { count } = await prisma.invoice.deleteMany({ where: { id: String(invoiceId) } });
  return count ? done() : MISSING;
}
