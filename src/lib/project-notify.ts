import "server-only";
import { after } from "next/server";
import { sendMail } from "@/lib/mail";
import { newBriefEmail } from "@/lib/portal-emails";
import { prisma } from "@/lib/prisma";
import { formatDate, typeLabel } from "@/lib/project-meta";

export function notifyNewProject(projectId: string) {
  after(() => send(projectId).catch((error) => console.error(error)));
}

async function send(projectId: string) {
  const [project, studio] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
      select: {
        name: true,
        summary: true,
        type: true,
        typeOther: true,
        budget: true,
        deadline: true,
        client: { select: { name: true, company: true } },
      },
    }),
    prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true } }),
  ]);
  if (!project) return;

  const { name, company } = project.client;
  const facts = [typeLabel(project), project.budget, project.deadline && `launch by ${formatDate(project.deadline)}`].filter(Boolean).join(" · ");
  await Promise.all(
    studio.map((to) =>
      sendMail({
        to,
        ...newBriefEmail({
          name: to.name,
          author: company ? `${name} (${company})` : name,
          projectName: project.name,
          facts,
          summary: project.summary,
          projectId,
        }),
      }),
    ),
  );
}
