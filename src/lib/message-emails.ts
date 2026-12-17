import "server-only";
import { escape } from "@/lib/auth-emails";

const PREVIEW_LENGTH = 600;

export function newMessageEmail(
  { name, author, projectName, body }: { name: string; author: string; projectName: string; body: string },
  url: string,
) {
  const preview = body.length > PREVIEW_LENGTH ? `${body.slice(0, PREVIEW_LENGTH).trimEnd()}…` : body;
  const subject = `New message about ${projectName}`;
  const text = [
    `Hi ${name},`,
    "",
    `${author} wrote about ${projectName}:`,
    "",
    preview,
    "",
    "Read and reply in the portal:",
    "",
    url,
    "",
    "Monolinie",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:40px 24px;background:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#141414">
<div style="max-width:520px;margin:0 auto">
<p style="font-size:15px;margin:0 0 32px;font-weight:600">Monolinie</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.25;margin:0 0 20px">New message</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 16px">Hi ${escape(name)},</p>
<p style="font-size:16px;line-height:1.55;margin:0 0 16px">${escape(author)} wrote about <strong>${escape(projectName)}</strong>:</p>
<p style="font-size:16px;line-height:1.55;margin:0 0 28px;padding:16px 20px;background:#ffffff;border-radius:16px;white-space:pre-line">${escape(preview)}</p>
<a href="${url}" style="display:inline-block;background:#141414;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:14px 26px;border-radius:999px">Read and reply</a>
</div>
</body></html>`;
  return { subject, text, html };
}
