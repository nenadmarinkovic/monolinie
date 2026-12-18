"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { formText } from "@/lib/brief-validation";
import { toLang } from "@/lib/i18n";
import { formatMoney, parseAmount } from "@/lib/invoice-meta";
import { getActionText } from "@/lib/lang";
import { sendMail } from "@/lib/mail";
import { setProjectStatus } from "@/lib/manage-actions";
import { studioIds, tell } from "@/lib/notifications";
import { acceptedEmail } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { parseDay } from "@/lib/project-meta";
import { getCurrentUser } from "@/lib/session";
import { ACTIONS } from "@/text/portal";

export type ProposalField = "price" | "proposal" | "deadline";
export type ProposalResult = { ok: true } | { ok: false; message: string; field?: ProposalField };

function refresh(): ProposalResult {
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}

export async function saveProposal(projectId: string, form: FormData, send: boolean): Promise<ProposalResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") return { ok: false, message: t.studioOnly };

  const id = String(projectId);
  const amount = formText(form, "price");
  const price = amount ? parseAmount(amount) : null;
  const proposal = formText(form, "proposal");
  const deadline = parseDay(formText(form, "deadline"));
  if (amount && price === null) return { ok: false, field: "price", message: t.invoiceAmount };
  if (send && price === null) return { ok: false, field: "price", message: t.proposalPrice };
  if (send && !proposal) return { ok: false, field: "proposal", message: t.proposalScope };
  if (proposal.length > 5000) return { ok: false, field: "proposal", message: t.under5000 };
  if (deadline === undefined) return { ok: false, field: "deadline", message: t.dateInvalid };

  const { count } = await prisma.project.updateMany({ where: { id }, data: { price, proposal: proposal || null, deadline } });
  if (!count) return { ok: false, message: t.missing };
  if (send) {
    const result = await setProjectStatus(id, "PROPOSAL");
    if (!result.ok) return { ok: false, message: result.message };
  }
  return refresh();
}

export async function acceptProposal(projectId: string): Promise<ProposalResult> {
  const t = await getActionText(ACTIONS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(projectId);
  const now = new Date();
  const project = await prisma.project.findFirst({ where: { id, clientId: user.id, status: "PROPOSAL" }, select: { name: true, price: true, startDate: true } });
  if (!project) return { ok: false, message: t.notProposal };
  await prisma.project.update({ where: { id }, data: { status: "ACTIVE", statusAt: now, acceptedAt: now, startDate: project.startDate ?? now } });

  await tell(studioIds(), { projectId: id, kind: "ACCEPTED", actor: user.name });
  after(async () => {
    const studio = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true, locale: true } });
    await Promise.all(
      studio.map(({ locale, ...to }) => {
        const lang = toLang(locale);
        const quote = project.price ? formatMoney(project.price, lang) : "";
        return sendMail({ to, ...acceptedEmail({ name: to.name, author: user.name, projectName: project.name, projectId: id, quote }, lang) });
      }),
    ).catch((error) => console.error(error));
  });
  return refresh();
}
