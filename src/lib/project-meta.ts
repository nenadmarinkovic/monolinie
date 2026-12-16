import type { MilestoneStatus, ProjectStatus, ProjectType, RequestStatus } from "@/generated/prisma/enums";

export const STATUS: Record<ProjectStatus, { label: string; className: string }> = {
  REQUESTED: { label: "Requested", className: "bg-muted text-muted-foreground" },
  PROPOSAL: { label: "Proposal", className: "bg-[#c291e0]/18 text-[#6b3d8a] dark:text-[#d9bbef]" },
  ACTIVE: { label: "In progress", className: "bg-[#76b05c]/18 text-[#2f6a1c] dark:text-[#a6d68f]" },
  REVIEW: { label: "In review", className: "bg-[#8faeff]/20 text-[#2d4fb0] dark:text-[#b8cbff]" },
  COMPLETED: { label: "Completed", className: "bg-foreground/8 text-foreground" },
  PAUSED: { label: "Paused", className: "bg-[#f0957a]/18 text-[#a2462b] dark:text-[#f6b8a5]" },
};

export const TYPE: Record<ProjectType, string> = {
  WEBSITE: "Website",
  SHOP: "Online shop",
  PLATFORM: "Platform",
  AUTOMATION: "Automation & AI",
  OTHER: "Other",
};

export function typeLabel({ type, typeOther }: { type: ProjectType; typeOther: string | null }) {
  return type === "OTHER" && typeOther ? typeOther : TYPE[type];
}

export const MILESTONE: Record<MilestoneStatus, string> = {
  UPCOMING: "Upcoming",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

export const REQUEST: Record<RequestStatus, { label: string; className: string }> = {
  OPEN: { label: "Open", className: STATUS.REVIEW.className },
  IN_PROGRESS: { label: "In progress", className: STATUS.ACTIVE.className },
  DONE: { label: "Done", className: STATUS.REQUESTED.className },
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(date: Date | null | undefined) {
  return date ? dateFormat.format(date) : null;
}

export function toDay(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : null;
}

export function parseDay(value: unknown) {
  if (!value) return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || toDay(date) !== value ? undefined : date;
}

export function progress(milestones: { status: MilestoneStatus }[]) {
  const total = milestones.length;
  const done = milestones.filter((m) => m.status === "DONE").length;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export const PREVIEW_DOMAIN = "monolinie.com";

export function previewHost(preview: string) {
  return `${preview}.${PREVIEW_DOMAIN}`;
}

export const CLIENT_EDITABLE: ProjectStatus[] = ["REQUESTED", "PROPOSAL"];

export function canEditProject(user: { id: string; role: "CLIENT" | "ADMIN" }, project: { clientId: string; status: ProjectStatus }) {
  if (user.role === "ADMIN") return true;
  return project.clientId === user.id && CLIENT_EDITABLE.includes(project.status);
}
