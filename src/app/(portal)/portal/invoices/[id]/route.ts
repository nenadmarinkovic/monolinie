import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";

export async function GET(_: Request, { params }: RouteContext<"/portal/invoices/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in to open this invoice.", { status: 401 });

  const { id } = await params;
  const invoice = await prisma.invoice.findFirst({ where: { id, project: scope(user) }, select: { number: true, file: true } });
  if (!invoice) return new Response("Not found", { status: 404 });

  const name = `Invoice ${invoice.number}.pdf`;
  return new Response(invoice.file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name.replace(/[^\w .-]/g, "-")}"; filename*=UTF-8''${encodeURIComponent(name.replace(/[/\\]/g, "-"))}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
