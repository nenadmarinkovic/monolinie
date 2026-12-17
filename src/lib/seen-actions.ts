"use server";

import { revalidatePath } from "next/cache";
import { SeenSection } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function markSeen(section: SeenSection, latest: number) {
  const user = await getCurrentUser();
  if (!user || !Object.hasOwn(SeenSection, section) || !Number.isFinite(latest) || latest <= 0) return;

  const seenAt = new Date(Math.min(latest, Date.now()));
  const key = { userId: user.id, section };
  const seen = await prisma.seen.findUnique({ where: { userId_section: key } });
  if (seen && seen.seenAt >= seenAt) return;
  await prisma.seen.upsert({ where: { userId_section: key }, create: { ...key, seenAt }, update: { seenAt } });
  revalidatePath("/[lang]/(portal)/portal", "layout");
}
