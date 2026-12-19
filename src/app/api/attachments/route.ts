import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { MAX_FILE_MB, type UploadError } from "@/lib/attachment-meta";
import { discardUnsentFiles } from "@/lib/attachments";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { deleteFile, putFile } from "@/lib/storage";

const MAX_BYTES = MAX_FILE_MB * 1024 * 1024;
const MAX_UNSENT = 40;

function refuse(error: UploadError, status: number) {
  return Response.json({ error }, { status });
}

function cleanName(value: string | null) {
  const name = (value ?? "").toWellFormed().replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/[/\\]/g, "-").trim();
  if (name.length <= 150) return name || "file";
  const extension = name.match(/\.[^.]{1,10}$/)?.[0] ?? "";
  return name.slice(0, 150 - extension.length).toWellFormed() + extension;
}

async function readBody(request: Request) {
  if (!request.body || Number(request.headers.get("content-length")) > MAX_BYTES) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(part.value);
  }
  const data = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return data;
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return refuse("failed", 403);
  const user = await getCurrentUser();
  if (!user) return refuse("signedOut", 401);

  const [project, unsent] = await Promise.all([
    prisma.project.findFirst({ where: scope(user), select: { id: true } }),
    prisma.attachment.count({ where: { uploaderId: user.id, messageId: null, requestId: null, commentId: null } }),
  ]);
  if (!project) return refuse("failed", 403);
  if (unsent >= MAX_UNSENT) return refuse("failed", 429);

  const data = await readBody(request);
  if (!data) return refuse("tooLarge", 413);
  if (!data.byteLength) return refuse("failed", 400);

  const id = randomUUID();
  const name = cleanName(new URL(request.url).searchParams.get("name"));
  try {
    await putFile(id, data);
    await prisma.attachment.create({ data: { id, uploaderId: user.id, name, size: data.byteLength }, select: { id: true } });
  } catch (error) {
    console.error(error);
    await deleteFile(id).catch(() => {});
    return refuse("failed", 500);
  }
  after(() => discardUnsentFiles().catch((error) => console.error(error)));
  return Response.json({ id });
}
