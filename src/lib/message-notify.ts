import "server-only";
import { toLang } from "@/lib/i18n";
import { sendMail } from "@/lib/mail";
import { newMessageEmail, portalURL } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import type { CurrentUser } from "@/lib/session";

export async function notifyMessage(author: CurrentUser, projectId: string, body: string, files: string[], sentAt: Date) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { name: true, client: { select: { id: true, name: true, email: true, locale: true } } },
  });
  if (!project) return;

  const recipients =
    author.role === "ADMIN"
      ? [project.client]
      : await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, name: true, email: true, locale: true } });
  const url = portalURL(`/portal/messages?project=${projectId}`);

  await Promise.all(
    recipients.map(async ({ id, name, email, locale }) => {
      const read = await prisma.messageRead.findUnique({ where: { userId_projectId: { userId: id, projectId } } });
      const waiting = await prisma.message.count({
        where: { projectId, authorId: { not: id }, createdAt: { lt: sentAt, ...(read && { gt: read.readAt }) } },
      });
      if (waiting > 0) return;
      await sendMail({
        to: { email, name },
        ...newMessageEmail({ name, author: author.name, projectName: project.name, body, files }, url, toLang(locale)),
      });
    }),
  );
}
