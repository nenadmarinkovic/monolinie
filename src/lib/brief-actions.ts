"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BRIEF_COOKIE, BRIEF_TTL_DAYS, briefEmail, claimBrief, createToken, findBrief, projectData } from "@/lib/briefs";
import { getActionLang, getActionText } from "@/lib/lang";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { notifyNewProject } from "@/lib/project-notify";
import { getCurrentUser } from "@/lib/session";
import { validateProject } from "@/lib/brief-validation";
import { BRIEF_ACTIONS } from "@/text/start";

export type BriefField = "name" | "email" | "company" | "projectName" | "type" | "typeOther" | "summary" | "goals" | "budget" | "deadline";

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

  const lang = await getActionLang();
  const t = BRIEF_ACTIONS[lang];
  const name = text(form, "name");
  const company = text(form, "company");
  const { input, errors: projectErrors } = await validateProject(form);
  const { projectName, type, typeOther, summary, goals, budget, deadline } = input;

  const errors: Partial<Record<BriefField, string>> = { ...projectErrors };
  if (!name) errors.name = t.nameMissing;
  else if (name.length > 120) errors.name = t.nameLong;
  if (!EMAIL.test(email) || email.length > 254) errors.email = t.emailInvalid;
  if (company.length > 120) errors.company = t.companyLong;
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
    return { status: "error", message: t.tooMany, errors: {} };
  }

  const { token, tokenHash } = createToken();
  const brief = await prisma.brief.create({
    data: {
      tokenHash,
      email,
      name,
      company: company || null,
      projectName,
      type,
      typeOther,
      summary,
      goals,
      budget,
      deadline,
      locale: lang,
      ipAddress,
      expiresAt: new Date(Date.now() + BRIEF_TTL_DAYS * 24 * HOUR),
    },
    select: { id: true },
  });

  const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const mail = briefEmail({ name, projectName }, `${baseURL}/welcome/${token}`, lang);
  try {
    await sendMail({ to: { email, name }, ...mail });
  } catch (error) {
    console.error(error);
    await prisma.brief.delete({ where: { id: brief.id } });
    return { status: "error", message: t.mailFailed, errors: {} };
  }

  return { status: "sent", email };
}

export type ProfileState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "created"; email: string; projectId: string };

export async function createProfile(token: string, _: ProfileState, form: FormData): Promise<ProfileState> {
  const lang = await getActionLang();
  const t = BRIEF_ACTIONS[lang];
  const name = text(form, "name");
  const company = text(form, "company");
  const password = typeof form.get("password") === "string" ? String(form.get("password")) : "";
  const confirm = typeof form.get("confirm") === "string" ? String(form.get("confirm")) : "";

  if (!name || name.length > 120) return { status: "error", message: t.nameMissing };
  if (company.length > 120) return { status: "error", message: t.companyLong };
  const context = await auth.$context;
  const { minPasswordLength, maxPasswordLength } = context.password.config;
  if (password.length < minPasswordLength) return { status: "error", message: t.passwordShort(minPasswordLength) };
  if (password.length > maxPasswordLength) return { status: "error", message: t.passwordLong };
  if (password !== confirm) return { status: "error", message: t.passwordMismatch };

  const brief = await claimBrief(token);
  if (!brief) return { status: "error", message: t.expired };

  const hash = await context.password.hash(password);
  try {
    const project = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name, email: brief.email, emailVerified: true, company: company || null, locale: lang },
      });
      await tx.account.create({
        data: { accountId: user.id, providerId: "credential", userId: user.id, password: hash },
      });
      const project = await tx.project.create({ data: projectData(brief, user.id), select: { id: true } });
      await tx.brief.update({ where: { id: brief.id }, data: { projectId: project.id } });
      return project;
    });
    notifyNewProject(project.id);
    return { status: "created", email: brief.email, projectId: project.id };
  } catch (error) {
    console.error(error);
    await prisma.brief.update({ where: { id: brief.id }, data: { confirmedAt: null } });
    return { status: "error", message: t.profileFailed };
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

  notifyNewProject(project.id);

  const target = `/portal/projects/${project.id}`;
  const current = await getCurrentUser();
  redirect(current?.id === user.id ? target : `/login?next=${encodeURIComponent(target)}`);
}

export async function prepareGoogleSignUp(token: string) {
  const result = await findBrief(token);
  if (result.state !== "new") return { ok: false as const, message: (await getActionText(BRIEF_ACTIONS)).expired };
  (await cookies()).set(BRIEF_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 60,
  });
  return { ok: true as const, email: result.brief.email };
}
