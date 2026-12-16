"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BRIEF_TTL_DAYS, BUDGETS, briefEmail, createToken, hashToken } from "@/lib/briefs";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { TYPE } from "@/lib/project-meta";
import { getCurrentUser } from "@/lib/session";
import type { ProjectType } from "@/generated/prisma/enums";

export type BriefField = "name" | "email" | "company" | "projectName" | "type" | "summary" | "goals" | "budget" | "deadline";

export type BriefState =
  | { status: "idle" }
  | { status: "error"; message?: string; errors: Partial<Record<BriefField, string>> }
  | { status: "sent"; email: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 60 * 60 * 1000;

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitBrief(_: BriefState, form: FormData): Promise<BriefState> {
  const email = text(form, "email").toLowerCase();
  if (text(form, "website")) return { status: "sent", email };

  const name = text(form, "name");
  const company = text(form, "company");
  const projectName = text(form, "projectName");
  const type = text(form, "type");
  const summary = text(form, "summary");
  const goals = text(form, "goals");
  const budget = text(form, "budget");
  const deadlineRaw = text(form, "deadline");
  const deadline = deadlineRaw ? new Date(`${deadlineRaw}T00:00:00Z`) : null;

  const errors: Partial<Record<BriefField, string>> = {};
  if (!name) errors.name = "Tell us your name.";
  else if (name.length > 120) errors.name = "That name is too long.";
  if (!EMAIL.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (company.length > 120) errors.company = "That company name is too long.";
  if (!projectName) errors.projectName = "Give the project a working title.";
  else if (projectName.length > 120) errors.projectName = "Keep the title under 120 characters.";
  if (!Object.hasOwn(TYPE, type)) errors.type = "Pick what you need.";
  if (summary.length < 20) errors.summary = "Tell us a little more, at least a sentence or two.";
  else if (summary.length > 5000) errors.summary = "Keep it under 5,000 characters.";
  if (goals.length > 5000) errors.goals = "Keep it under 5,000 characters.";
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) errors.budget = "Pick a budget range.";
  if (deadline && (Number.isNaN(deadline.getTime()) || deadline.getTime() < Date.now() - 24 * HOUR)) {
    errors.deadline = "Pick a date in the future.";
  }
  if (Object.keys(errors).length) return { status: "error", errors };

  const requestHeaders = await headers();
  const ipAddress = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || null;
  const since = new Date(Date.now() - HOUR);

  await prisma.brief.deleteMany({ where: { confirmedAt: null, expiresAt: { lt: new Date() } } });
  const [byEmail, byIp] = await Promise.all([
    prisma.brief.count({ where: { email, createdAt: { gte: since } } }),
    ipAddress ? prisma.brief.count({ where: { ipAddress, createdAt: { gte: since } } }) : 0,
  ]);
  if (byEmail >= 3 || byIp >= 10) {
    return { status: "error", message: "You’ve sent a few briefs already. Please try again in an hour.", errors: {} };
  }

  const { token, tokenHash } = createToken();
  const brief = await prisma.brief.create({
    data: {
      tokenHash,
      email,
      name,
      company: company || null,
      projectName,
      type: type as ProjectType,
      summary,
      goals: goals || null,
      budget: budget || null,
      deadline,
      ipAddress,
      expiresAt: new Date(Date.now() + BRIEF_TTL_DAYS * 24 * HOUR),
    },
    select: { id: true },
  });

  const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const mail = briefEmail({ name, projectName, type: type as ProjectType }, `${baseURL}/welcome/${token}`);
  try {
    await sendMail({ to: { email, name }, ...mail });
  } catch (error) {
    console.error(error);
    await prisma.brief.delete({ where: { id: brief.id } });
    return { status: "error", message: "We couldn’t send the confirmation email. Please try again in a moment.", errors: {} };
  }

  return { status: "sent", email };
}

export type ProfileState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "created"; email: string; projectId: string };

async function claimBrief(token: string) {
  const tokenHash = hashToken(token);
  const claimed = await prisma.brief.updateMany({
    where: { tokenHash, confirmedAt: null, expiresAt: { gt: new Date() } },
    data: { confirmedAt: new Date() },
  });
  if (claimed.count !== 1) return null;
  return prisma.brief.findUniqueOrThrow({ where: { tokenHash } });
}

function projectData(brief: NonNullable<Awaited<ReturnType<typeof claimBrief>>>, clientId: string) {
  return {
    name: brief.projectName,
    summary: brief.summary,
    goals: brief.goals,
    type: brief.type,
    budget: brief.budget,
    deadline: brief.deadline,
    clientId,
  };
}

export async function createProfile(token: string, _: ProfileState, form: FormData): Promise<ProfileState> {
  const name = text(form, "name");
  const company = text(form, "company");
  const password = typeof form.get("password") === "string" ? String(form.get("password")) : "";
  const confirm = typeof form.get("confirm") === "string" ? String(form.get("confirm")) : "";

  if (!name || name.length > 120) return { status: "error", message: "Tell us your name." };
  if (company.length > 120) return { status: "error", message: "That company name is too long." };
  const context = await auth.$context;
  const { minPasswordLength, maxPasswordLength } = context.password.config;
  if (password.length < minPasswordLength) return { status: "error", message: `Use at least ${minPasswordLength} characters for your password.` };
  if (password.length > maxPasswordLength) return { status: "error", message: "That password is too long." };
  if (password !== confirm) return { status: "error", message: "The passwords don’t match." };

  const brief = await claimBrief(token);
  if (!brief) return { status: "error", message: "This link has expired or was already used." };

  const hash = await context.password.hash(password);
  try {
    const project = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name, email: brief.email, emailVerified: true, company: company || null },
      });
      await tx.account.create({
        data: { accountId: user.id, providerId: "credential", userId: user.id, password: hash },
      });
      const project = await tx.project.create({ data: projectData(brief, user.id), select: { id: true } });
      await tx.brief.update({ where: { id: brief.id }, data: { projectId: project.id } });
      return project;
    });
    return { status: "created", email: brief.email, projectId: project.id };
  } catch (error) {
    console.error(error);
    await prisma.brief.update({ where: { id: brief.id }, data: { confirmedAt: null } });
    return { status: "error", message: "We couldn’t create your profile. Please try again." };
  }
}

export async function addToExistingAccount(token: string) {
  const brief = await claimBrief(token);
  if (!brief) redirect(`/welcome/${token}`);

  const user = await prisma.user.findUnique({ where: { email: brief.email }, select: { id: true } });
  if (!user) {
    await prisma.brief.update({ where: { id: brief.id }, data: { confirmedAt: null } });
    redirect(`/welcome/${token}`);
  }

  const project = await prisma.$transaction(async (tx) => {
    const project = await tx.project.create({ data: projectData(brief, user.id), select: { id: true } });
    await tx.brief.update({ where: { id: brief.id }, data: { projectId: project.id } });
    return project;
  });

  const target = `/portal/projects/${project.id}`;
  const current = await getCurrentUser();
  redirect(current?.id === user.id ? target : `/login?next=${encodeURIComponent(target)}`);
}
