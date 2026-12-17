import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { TYPE, typeLabel } from "@/lib/project-meta";
import { notifyNewProject } from "@/lib/project-notify";

export const BRIEF_TTL_DAYS = 7;

export const BRIEF_COOKIE = "monolinie.brief";

export const BUDGETS = ["Under €5k", "€5k–15k", "€15k–40k", "€40k+"] as const;

export function createToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function findBrief(token: string) {
  const brief = await prisma.brief.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      email: true,
      name: true,
      company: true,
      projectName: true,
      type: true,
      expiresAt: true,
      confirmedAt: true,
      projectId: true,
    },
  });
  if (!brief) return { state: "missing" as const };
  if (brief.confirmedAt) return { state: "confirmed" as const, brief };
  if (brief.expiresAt < new Date()) return { state: "expired" as const };
  const existing = await prisma.user.findUnique({ where: { email: brief.email }, select: { id: true } });
  return { state: existing ? ("existing" as const) : ("new" as const), brief };
}

export async function claimBrief(token: string) {
  const tokenHash = hashToken(token);
  const claimed = await prisma.brief.updateMany({
    where: { tokenHash, confirmedAt: null, expiresAt: { gt: new Date() } },
    data: { confirmedAt: new Date() },
  });
  if (claimed.count !== 1) return null;
  return prisma.brief.findUniqueOrThrow({ where: { tokenHash } });
}

export function projectData(brief: NonNullable<Awaited<ReturnType<typeof claimBrief>>>, clientId: string) {
  return {
    name: brief.projectName,
    summary: brief.summary,
    goals: brief.goals,
    type: brief.type,
    typeOther: brief.typeOther,
    budget: brief.budget,
    deadline: brief.deadline,
    clientId,
  };
}

export async function isPendingBriefFor(token: string, email: string) {
  const brief = await prisma.brief.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { email: true, confirmedAt: true, expiresAt: true },
  });
  return Boolean(brief && !brief.confirmedAt && brief.expiresAt > new Date() && brief.email === email.toLowerCase());
}

export async function attachBriefToNewUser(token: string, userId: string, email: string) {
  if (!(await isPendingBriefFor(token, email))) return;
  const brief = await claimBrief(token);
  if (!brief) return;
  const project = await prisma.$transaction(async (tx) => {
    const project = await tx.project.create({ data: projectData(brief, userId), select: { id: true } });
    await tx.brief.update({ where: { id: brief.id }, data: { projectId: project.id } });
    if (brief.company) await tx.user.update({ where: { id: userId }, data: { company: brief.company } });
    return project;
  });
  notifyNewProject(project.id);
}

export function briefEmail(
  { name, projectName, type, typeOther }: { name: string; projectName: string; type: keyof typeof TYPE; typeOther: string | null },
  url: string,
) {
  const subject = `Confirm your project: ${projectName}`;
  const text = [
    `Hi ${name},`,
    "",
    `Thanks for your brief about ${projectName} (${typeLabel({ type, typeOther }).toLowerCase()}).`,
    "Confirm your email to open the project in the Monolinie client portal, where you can follow progress and talk to the studio:",
    "",
    url,
    "",
    `The link works for ${BRIEF_TTL_DAYS} days. If you didn’t send this brief, ignore this email and nothing will be created.`,
    "",
    "Monolinie",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:40px 24px;background:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#141414">
<div style="max-width:520px;margin:0 auto">
<p style="font-size:15px;margin:0 0 32px;font-weight:600">Monolinie</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.25;margin:0 0 20px">Confirm your project</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 16px">Hi ${escape(name)},</p>
<p style="font-size:16px;line-height:1.55;margin:0 0 28px">Thanks for your brief about <strong>${escape(projectName)}</strong>. Confirm your email to open the project in the client portal, where you can follow progress and talk to the studio.</p>
<a href="${url}" style="display:inline-block;background:#141414;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:14px 26px;border-radius:999px">Confirm and open project</a>
<p style="font-size:14px;line-height:1.55;color:#6b6b6b;margin:32px 0 0">The link works for ${BRIEF_TTL_DAYS} days. If you didn’t send this brief, ignore this email and nothing will be created.</p>
</div>
</body></html>`;
  return { subject, text, html };
}

function escape(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
