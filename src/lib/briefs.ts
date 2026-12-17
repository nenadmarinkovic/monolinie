import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { emailHtml, escape } from "@/lib/email-html";
import { type Lang } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { notifyNewProject } from "@/lib/project-notify";
import { EMAILS } from "@/text/emails";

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
    await tx.user.update({ where: { id: userId }, data: { locale: brief.locale, ...(brief.company && { company: brief.company }) } });
    return project;
  });
  notifyNewProject(project.id);
}

export function briefEmail({ name, projectName }: { name: string; projectName: string }, url: string, lang: Lang) {
  const { hi, confirm: t } = EMAILS[lang];
  const note = t.note(BRIEF_TTL_DAYS);
  return {
    subject: t.subject(projectName),
    text: [hi(name), "", `${t.before}${projectName}${t.after}`, "", url, "", note, "", "Monolinie"].join("\n"),
    html: emailHtml({
      lang,
      heading: t.heading,
      body: [escape(hi(name)), `${escape(t.before)}<strong>${escape(projectName)}</strong>${escape(t.after)}`],
      action: t.action,
      url,
      note,
    }),
  };
}
