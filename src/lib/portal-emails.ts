import "server-only";
import { emailHtml, escape } from "@/lib/email-html";
import type { Lang } from "@/lib/i18n";
import { EMAILS } from "@/text/emails";

const PREVIEW_LENGTH = 600;

type Portal = {
  lang: Lang;
  subject: string;
  heading: string;
  name: string;
  before: string;
  projectName: string;
  after: string;
  quote: string;
  files?: string[];
  action: string;
  url: string;
};

type Client = { name: string; author: string; projectName: string };

export function portalURL(path: string) {
  return `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}${path}`;
}

function portalEmail({ lang, subject, heading, name, before, projectName, after, quote, files = [], action, url }: Portal) {
  const { hi, inPortal, files: attached } = EMAILS[lang];
  const shortened = quote.length > PREVIEW_LENGTH ? `${quote.slice(0, PREVIEW_LENGTH).trimEnd()}…` : quote;
  const preview = [shortened, files.length > 0 && attached(files)].filter(Boolean).join("\n\n");
  return {
    subject,
    text: [hi(name), "", `${before}${projectName}${after}`, "", preview, "", inPortal(action), "", url, "", "Monolinie"].join("\n"),
    html: emailHtml({
      lang,
      heading,
      body: [escape(hi(name)), `${escape(before)}<strong>${escape(projectName)}</strong>${escape(after)}`],
      quote: preview,
      action,
      url,
    }),
  };
}

export function newMessageEmail({ name, author, projectName, body, files }: Client & { body: string; files: string[] }, url: string, lang: Lang) {
  const t = EMAILS[lang].message;
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, before: t.before(author), projectName, quote: body, files, url });
}

export function newBriefEmail(
  { name, author, projectName, facts, summary, projectId }: Client & { facts: string; summary: string; projectId: string },
  lang: Lang,
) {
  const t = EMAILS[lang].brief;
  const url = portalURL(`/portal/projects/${projectId}`);
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, before: t.before(author), projectName, quote: `${facts}\n\n${summary}`, url });
}

export function newRequestEmail({ name, author, projectName, title, description, files }: Client & { title: string; description: string; files: string[] }, lang: Lang) {
  const t = EMAILS[lang].request;
  const quote = description ? `${title}\n\n${description}` : title;
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, before: t.before(author), projectName, quote, files, url: portalURL("/portal/requests") });
}

export function requestDoneEmail({ name, projectName, title, note, requestId }: { name: string; projectName: string; title: string; note: string; requestId: string }, lang: Lang) {
  const t = EMAILS[lang].done;
  const quote = note ? `${title}\n\n${note}` : title;
  return portalEmail({ ...t, lang, subject: t.subject(title), name, projectName, quote, url: portalURL(note ? `/portal/requests?request=${requestId}` : "/portal/requests") });
}

export function newCommentEmail(
  { name, author, projectName, title, body, files, requestId }: Client & { title: string; body: string; files: string[]; requestId: string },
  lang: Lang,
) {
  const t = EMAILS[lang].comment;
  const url = portalURL(`/portal/requests?request=${requestId}`);
  return portalEmail({ ...t, lang, subject: t.subject(title), name, before: t.before(author, title), projectName, quote: body, files, url });
}

export function projectDeletedEmail({ name, author, projectName, reason }: Client & { reason: string }, lang: Lang) {
  const t = EMAILS[lang].deleted;
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, before: t.before(author), projectName, quote: reason || t.none, url: portalURL("/portal/projects") });
}

export type Stage = "PROPOSAL" | "REVIEW" | "ACTIVE" | "COMPLETED" | "PAUSED" | "UPDATED";

export function stageEmail({ name, projectName, projectId, quote }: { name: string; projectName: string; projectId: string; quote: string }, stage: Stage, lang: Lang) {
  const t = EMAILS[lang].stage[stage];
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, projectName, quote, url: portalURL(`/portal/projects/${projectId}`) });
}

export function acceptedEmail({ name, author, projectName, projectId, quote }: Client & { projectId: string; quote: string }, lang: Lang) {
  const t = EMAILS[lang].accepted;
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, before: t.before(author), projectName, quote, url: portalURL(`/portal/projects/${projectId}`) });
}

export function declinedEmail({ name, author, projectName, projectId, quote }: Client & { projectId: string; quote: string }, lang: Lang) {
  const t = EMAILS[lang].declined;
  return portalEmail({ ...t, lang, subject: t.subject(projectName), name, before: t.before(author), projectName, quote, url: portalURL(`/portal/projects/${projectId}`) });
}

export function paymentEmail({ name, author, projectName, number, quote }: Client & { number: string; quote: string }, lang: Lang) {
  const t = EMAILS[lang].payment;
  return portalEmail({ ...t, lang, subject: t.subject(number), name, before: t.before(author), projectName, quote, url: portalURL("/portal/invoices") });
}

export function newInvoiceEmail(
  { name, projectName, number, amount, due }: { name: string; projectName: string; number: string; amount: string; due: string },
  lang: Lang,
) {
  const t = EMAILS[lang].invoice;
  return portalEmail({ ...t, lang, subject: t.subject(number, projectName), name, projectName, quote: t.line(number, amount, due), url: portalURL("/portal/invoices") });
}
