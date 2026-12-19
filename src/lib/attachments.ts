import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { MAX_FILES } from "@/lib/attachment-meta";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import type { CurrentUser } from "@/lib/session";
import { deleteFile } from "@/lib/storage";

const PENDING_MS = 24 * 60 * 60 * 1000;

const UNSENT = { messageId: null, requestId: null, commentId: null };

class FilesGoneError extends Error {}

export function filesGone(error: unknown) {
  if (error instanceof FilesGoneError) return "filesGone" as const;
  throw error;
}

export function attachmentIds(form: FormData) {
  return [...new Set(form.getAll("attachment").filter((id) => typeof id === "string"))];
}

export function tooManyFiles(ids: string[]) {
  return ids.length > MAX_FILES;
}

export async function attachFiles(
  tx: Prisma.TransactionClient,
  ids: string[],
  uploaderId: string,
  target: { messageId: string } | { requestId: string } | { commentId: string },
  start = 0,
) {
  const names: string[] = [];
  for (const [index, id] of ids.entries()) {
    const [file] = await tx.attachment.updateManyAndReturn({
      where: { id, uploaderId, ...UNSENT },
      data: { ...target, position: start + index },
      select: { name: true },
    });
    if (!file) throw new FilesGoneError();
    names.push(file.name);
  }
  return names;
}

export function findFile(id: string, user: CurrentUser) {
  const project = scope(user);
  return prisma.attachment.findFirst({
    where: { id, OR: [{ message: { project } }, { request: { project } }, { comment: { request: { project } } }, { uploaderId: user.id, ...UNSENT }] },
    select: { id: true, name: true },
  });
}

export async function discardFile(id: string, uploaderId: string) {
  const { count } = await prisma.attachment.deleteMany({ where: { id, uploaderId, ...UNSENT } });
  if (count) await deleteFile(id);
}

export async function discardUnsentFiles() {
  const stale = { ...UNSENT, createdAt: { lt: new Date(Date.now() - PENDING_MS) } };
  const files = await prisma.attachment.findMany({ where: stale, take: 50, select: { id: true } });
  for (const { id } of files) {
    const { count } = await prisma.attachment.deleteMany({ where: { id, ...stale } });
    if (count) await deleteFile(id);
  }
}
