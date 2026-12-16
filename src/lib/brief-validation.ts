import "server-only";
import { BUDGETS } from "@/lib/briefs";
import { TYPE } from "@/lib/project-meta";
import type { ProjectType } from "@/generated/prisma/enums";

export type ProjectField = "projectName" | "type" | "summary" | "goals" | "budget" | "deadline";

export type ProjectInput = {
  projectName: string;
  type: ProjectType;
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

export function validateProject(
  form: FormData,
  options: { keepDeadline?: Date | null } = {},
): { input: ProjectInput; errors: Partial<Record<ProjectField, string>> } {
  const projectName = formText(form, "projectName");
  const type = formText(form, "type");
  const summary = formText(form, "summary");
  const goals = formText(form, "goals");
  const budget = formText(form, "budget");
  const deadlineRaw = formText(form, "deadline");
  const deadline = deadlineRaw ? new Date(`${deadlineRaw}T00:00:00Z`) : null;

  const errors: Partial<Record<ProjectField, string>> = {};
  if (!projectName) errors.projectName = "Give the project a working title.";
  else if (projectName.length > 120) errors.projectName = "Keep the title under 120 characters.";
  if (!Object.hasOwn(TYPE, type)) errors.type = "Pick what you need.";
  if (summary.length < 20) errors.summary = "Tell us a little more, at least a sentence or two.";
  else if (summary.length > 5000) errors.summary = "Keep it under 5,000 characters.";
  if (goals.length > 5000) errors.goals = "Keep it under 5,000 characters.";
  if (budget && !(BUDGETS as readonly string[]).includes(budget)) errors.budget = "Pick a budget range.";
  const unchanged = deadline && options.keepDeadline && deadline.getTime() === options.keepDeadline.getTime();
  if (deadline && !unchanged && (Number.isNaN(deadline.getTime()) || deadline.getTime() < Date.now() - 24 * HOUR)) {
    errors.deadline = "Pick a date in the future.";
  }

  return {
    input: { projectName, type: type as ProjectType, summary, goals: goals || null, budget: budget || null, deadline },
    errors,
  };
}
