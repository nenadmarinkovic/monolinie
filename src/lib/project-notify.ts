import "server-only";
import { after } from "next/server";
import { toLang } from "@/lib/i18n";
import { sendMail } from "@/lib/mail";
import { newBriefEmail } from "@/lib/portal-emails";
import { studioIds, tell } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { formatDate, typeLabel } from "@/lib/project-meta";
import { EMAILS } from "@/text/emails";
import { BUDGET_LABELS } from "@/text/labels";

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
    prisma.user.findMany({ where: { role: "ADMIN" }, select: { name: true, email: true, locale: true } }),
  ]);
  if (!project) return;

  const { name, company } = project.client;
  await tell(studioIds(), { projectId, kind: "BRIEF", actor: name });
  await Promise.all(
    studio.map(({ locale, ...to }) => {
      const lang = toLang(locale);
      const facts = [
        typeLabel(project, lang),
        project.budget && (BUDGET_LABELS[lang][project.budget] ?? project.budget),
        project.deadline && EMAILS[lang].brief.launch(formatDate(project.deadline, lang)),
      ];
      const brief = {
        name: to.name,
        author: company ? `${name} (${company})` : name,
        projectName: project.name,
        facts: facts.filter(Boolean).join(" · "),
        summary: project.summary,
        projectId,
      };
      return sendMail({ to, ...newBriefEmail(brief, lang) });
    }),
  );
}
