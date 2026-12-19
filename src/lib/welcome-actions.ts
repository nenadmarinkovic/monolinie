"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function dismissWelcome() {
  const user = await getCurrentUser();
  if (!user) return;
  const key = { userId: user.id, section: "WELCOME" as const };
  await prisma.seen.upsert({
    where: { userId_section: key },
    create: { ...key, seenAt: new Date() },
    update: {},
  });
  revalidatePath("/[lang]/(portal)/portal", "layout");
}
