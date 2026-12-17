"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { formText } from "@/lib/brief-validation";
import { sendMail } from "@/lib/mail";
import { newRequestEmail } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export type RequestField = "projectId" | "title" | "description";
export type RequestResult = { ok: true } | { ok: false; message: string; field?: RequestField };

export async function createRequest(form: FormData): Promise<RequestResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "You’re signed out. Sign in and try again." };
  if (user.role !== "CLIENT") return { ok: false, message: "Only clients can add requests." };

  const projectId = formText(form, "projectId");
  const title = formText(form, "title");
  const description = formText(form, "description");
  if (!projectId) return { ok: false, field: "projectId", message: "Pick a project." };
  if (!title) return { ok: false, field: "title", message: "Describe the request in a few words." };
  if (title.length > 120) return { ok: false, field: "title", message: "Keep it under 120 characters." };
  if (description.length > 5000) return { ok: false, field: "description", message: "Keep it under 5,000 characters." };

  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.project.updateMany({ where: { id: projectId, clientId: user.id }, data: { updatedAt: new Date() } });
    if (!count) return false;
    await tx.request.create({ data: { projectId, title, description: description || null } });
    return true;
  });
  if (!saved) return { ok: false, message: "That project no longer exists. Reload the page and try again." };

  after(() => notifyStudio({ projectId, author: user.name, title, description }).catch((error) => console.error(error)));
  revalidatePath("/(portal)/portal", "layout");
  return { ok: true };
}

async function notifyStudio({ projectId, ...request }: { projectId: string; author: string; title: string; description: string }) {
  const [project, studio] = await Promise.all([
    prisma.project.findUnique({ where: { id: projectId }, select: { name: true } }),
    prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true } }),
  ]);
  if (!project) return;
  await Promise.all(studio.map((to) => sendMail({ to, ...newRequestEmail({ ...request, name: to.name, projectName: project.name }) })));
}
