import "server-only";
import { prisma } from "@/lib/prisma";

export async function getActivity(project: { id: string; createdAt: Date; client: { name: string } }) {
  const rows = await prisma.activity.findMany({
    where: { projectId: project.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, kind: true, subject: true, status: true, actor: true, createdAt: true },
  });
  if (!rows.some((row) => row.kind === "BRIEF")) {
    rows.push({
      id: "brief",
      kind: "BRIEF",
      subject: null,
      status: null,
      actor: project.client.name.split(" ")[0] || project.client.name,
      createdAt: project.createdAt,
    });
  }
  return rows;
}
