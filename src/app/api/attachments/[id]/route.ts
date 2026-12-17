import { viewableType } from "@/lib/attachment-meta";
import { discardFile, findFile } from "@/lib/attachments";
import { disposition } from "@/lib/download";
import { getCurrentUser } from "@/lib/session";
import { getFile } from "@/lib/storage";

export async function GET(request: Request, { params }: RouteContext<"/api/attachments/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  const { id } = await params;
  const file = await findFile(id, user);
  if (!file) return new Response(null, { status: 404 });

  const etag = `"${file.id}"`;
  const caching = { ETag: etag, "Cache-Control": "private, no-cache" };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: caching });

  const data = await getFile(file.id);
  if (!data) return new Response(null, { status: 404 });
  const type = viewableType(file.name);
  return new Response(data, {
    headers: {
      ...caching,
      "Content-Type": type ?? "application/octet-stream",
      "Content-Disposition": disposition(type ? "inline" : "attachment", file.name),
      "X-Content-Type-Options": "nosniff",
      ...(type !== "application/pdf" && { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; sandbox" }),
    },
  });
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/attachments/[id]">) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  await discardFile((await params).id, user.id);
  return new Response(null, { status: 204 });
}
