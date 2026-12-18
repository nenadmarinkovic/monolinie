"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { formText } from "@/lib/brief-validation";
import { getActionText } from "@/lib/lang";
import { notifyMessage } from "@/lib/message-notify";
import { studioIds, tell } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { ACTIONS, PROJECT_REQUESTS, REVIEW } from "@/text/portal";

export type ReviewResult = { ok: true } | { ok: false; message: string };

export async function answerReview(projectId: string, form: FormData): Promise<ReviewResult> {
  const t = await getActionText(ACTIONS);
  const r = await getActionText(REVIEW);
  const q = await getActionText(PROJECT_REQUESTS);
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: t.signedOut };

  const id = String(projectId);
  const approve = formText(form, "decision") === "approve";
  const note = formText(form, "note");
  if (!approve && !note) return { ok: false, message: t.describeChanges };
  if (note.length > 5000) return { ok: false, message: t.under5000 };

  const sent = await prisma.$transaction(async (tx) => {
    const project = await tx.project.findFirst({
      where: { id, clientId: user.id, status: "REVIEW" },
      select: { milestones: { where: { status: "IN_PROGRESS" }, orderBy: { position: "asc" }, take: 1, select: { id: true, title: true } } },
    });
    if (!project) return null;
    const milestone = project.milestones[0] ?? null;
    await tx.project.update({ where: { id }, data: { status: "ACTIVE", statusAt: new Date() } });
    if (approve && milestone) await tx.milestone.update({ where: { id: milestone.id }, data: { status: "DONE" } });
    if (!approve) {
      await tx.request.create({ data: { projectId: id, title: q.changesTitle(milestone?.title ?? null).slice(0, 120), description: note, priority: "NORMAL" } });
    }
    const head = approve ? r.approvedMessage(milestone?.title ?? null) : r.changesMessage;
    const body = note ? `${head}\n\n${note}` : head;
    const created = await tx.message.create({ data: { projectId: id, authorId: user.id, body }, select: { createdAt: true } });
    await tx.messageRead.upsert({
      where: { userId_projectId: { userId: user.id, projectId: id } },
      create: { userId: user.id, projectId: id, readAt: created.createdAt },
      update: { readAt: created.createdAt },
    });
    return { body, sentAt: created.createdAt, milestone: milestone?.title ?? null };
  });
  if (!sent) return { ok: false, message: t.notInReview };

  await tell(studioIds(), { projectId: id, kind: approve ? "APPROVED" : "CHANGES", subject: sent.milestone, actor: user.name });

  after(() => notifyMessage(user, id, sent.body, [], sent.sentAt).catch((error) => console.error(error)));
  revalidatePath("/[lang]/(portal)/portal", "layout");
  return { ok: true };
}
