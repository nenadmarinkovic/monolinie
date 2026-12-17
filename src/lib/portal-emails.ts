import "server-only";
import { escape } from "@/lib/auth-emails";

const PREVIEW_LENGTH = 600;

type Portal = {
  subject: string;
  heading: string;
  name: string;
  before: string;
  projectName: string;
  after: string;
  quote: string;
  action: string;
  url: string;
};

export function portalURL(path: string) {
  return `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}${path}`;
}

function portalEmail({ subject, heading, name, before, projectName, after, quote, action, url }: Portal) {
  const preview = quote.length > PREVIEW_LENGTH ? `${quote.slice(0, PREVIEW_LENGTH).trimEnd()}…` : quote;
  const text = [`Hi ${name},`, "", `${before}${projectName}${after}`, "", preview, "", `${action} in the portal:`, "", url, "", "Monolinie"].join("\n");
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:40px 24px;background:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#141414">
<div style="max-width:520px;margin:0 auto">
<p style="font-size:15px;margin:0 0 32px;font-weight:600">Monolinie</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.25;margin:0 0 20px">${escape(heading)}</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 16px">Hi ${escape(name)},</p>
<p style="font-size:16px;line-height:1.55;margin:0 0 16px">${escape(before)}<strong>${escape(projectName)}</strong>${escape(after)}</p>
<p style="font-size:16px;line-height:1.55;margin:0 0 28px;padding:16px 20px;background:#ffffff;border-radius:16px;white-space:pre-line">${escape(preview)}</p>
<a href="${url}" style="display:inline-block;background:#141414;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:14px 26px;border-radius:999px">${escape(action)}</a>
</div>
</body></html>`;
  return { subject, text, html };
}

export function newMessageEmail(
  { name, author, projectName, body }: { name: string; author: string; projectName: string; body: string },
  url: string,
) {
  return portalEmail({
    subject: `New message about ${projectName}`,
    heading: "New message",
    name,
    before: `${author} wrote about `,
    projectName,
    after: ":",
    quote: body,
    action: "Read and reply",
    url,
  });
}

export function newBriefEmail({
  name,
  author,
  projectName,
  facts,
  summary,
  projectId,
}: {
  name: string;
  author: string;
  projectName: string;
  facts: string;
  summary: string;
  projectId: string;
}) {
  return portalEmail({
    subject: `New brief: ${projectName}`,
    heading: "New brief",
    name,
    before: `${author} sent a brief for `,
    projectName,
    after: ":",
    quote: `${facts}\n\n${summary}`,
    action: "Open project",
    url: portalURL(`/portal/projects/${projectId}`),
  });
}

export function newRequestEmail({
  name,
  author,
  projectName,
  title,
  description,
}: {
  name: string;
  author: string;
  projectName: string;
  title: string;
  description: string;
}) {
  return portalEmail({
    subject: `New request for ${projectName}`,
    heading: "New request",
    name,
    before: `${author} sent a request for `,
    projectName,
    after: ":",
    quote: description ? `${title}\n\n${description}` : title,
    action: "Open requests",
    url: portalURL("/portal/requests"),
  });
}

export function requestDoneEmail({ name, projectName, title }: { name: string; projectName: string; title: string }) {
  return portalEmail({
    subject: `Request done: ${title}`,
    heading: "Your request is done",
    name,
    before: "This request for ",
    projectName,
    after: " is done:",
    quote: title,
    action: "Open requests",
    url: portalURL("/portal/requests"),
  });
}

export function newInvoiceEmail({
  name,
  projectName,
  number,
  amount,
  due,
}: {
  name: string;
  projectName: string;
  number: string;
  amount: string;
  due: string;
}) {
  return portalEmail({
    subject: `Invoice ${number} for ${projectName}`,
    heading: "New invoice",
    name,
    before: "There’s a new invoice for ",
    projectName,
    after: ":",
    quote: `Invoice ${number}\n${amount}, due ${due}`,
    action: "Open invoices",
    url: portalURL("/portal/invoices"),
  });
}
