import { toLang } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { scope } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { INVOICES } from "@/text/portal";

export async function GET(_: Request, { params }: RouteContext<"/[lang]/portal/invoices/[id]">) {
  const { id, lang } = await params;
  const t = INVOICES[toLang(lang)];
  const user = await getCurrentUser();
  if (!user) return new Response(t.signIn, { status: 401 });

  const invoice = await prisma.invoice.findFirst({ where: { id, project: scope(user) }, select: { number: true, file: true } });
  if (!invoice) return new Response(t.notFound, { status: 404 });

  const name = t.file(invoice.number);
  return new Response(invoice.file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name.replace(/[^\w .-]/g, "-")}"; filename*=UTF-8''${encodeURIComponent(name.replace(/[/\\]/g, "-"))}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
