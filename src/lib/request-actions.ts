"use server";

import { revalidatePath } from "next/cache";
import { formText } from "@/lib/brief-validation";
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

  revalidatePath("/(portal)/portal", "layout");
  return { ok: true };
}
