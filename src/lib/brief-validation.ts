import "server-only";
import { BUDGETS } from "@/lib/briefs";
import { getActionText } from "@/lib/lang";
import { ProjectType } from "@/generated/prisma/enums";
import { BRIEF } from "@/text/start";

export type ProjectField = "projectName" | "type" | "typeOther" | "summary" | "goals" | "budget" | "deadline" | "preview";

export type ProjectInput = {
  projectName: string;
  type: ProjectType;
  typeOther: string | null;
  summary: string;
  goals: string | null;
  budget: string | null;
  deadline: Date | null;
};

const HOUR = 60 * 60 * 1000;

export function formText(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function validateProject(
  form: FormData,
  options: { keepDeadline?: Date | null } = {},
): Promise<{ input: ProjectInput; errors: Partial<Record<ProjectField, string>> }> {
  const t = (await getActionText(BRIEF)).errors;
  const projectName = formText(form, "projectName");
  const type = formText(form, "type");
  const typeOther = type === "OTHER" ? formText(form, "typeOther") : "";
  const summary = formText(form, "summary");
  const goals = formText(form, "goals");
  const budget = formText(form, "budget");
  const deadlineRaw = formText(form, "deadline");
  const deadline = deadlineRaw ? new Date(`${deadlineRaw}T00:00:00Z`) : null;

  const errors: Partial<Record<ProjectField, string>> = {};
  if (!projectName) errors.projectName = t.projectName;
  else if (projectName.length > 120) errors.projectName = t.projectNameLong;
  if (!Object.hasOwn(ProjectType, type)) errors.type = t.type;
  else if (type === "OTHER" && !typeOther) errors.typeOther = t.typeOther;
  else if (typeOther.length > 120) errors.typeOther = t.under120;
  if (!summary) errors.summary = t.summary;
  else if (summary.length > 5000) errors.summary = t.under5000;
  if (goals.length > 5000) errors.goals = t.under5000;
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) errors.budget = t.budget;
  const unchanged = deadline && options.keepDeadline && deadline.getTime() === options.keepDeadline.getTime();
  if (deadline && !unchanged && (Number.isNaN(deadline.getTime()) || deadline.getTime() < Date.now() - 24 * HOUR)) {
    errors.deadline = t.deadline;
  }

  return {
    input: { projectName, type: type as ProjectType, typeOther: typeOther || null, summary, goals: goals || null, budget: budget || null, deadline },
    errors,
  };
}
