import "server-only";
import { emailHtml, escape } from "@/lib/email-html";
import type { Lang } from "@/lib/i18n";
import { EMAILS } from "@/text/emails";

export function signInLinkEmail(name: string, url: string, lang: Lang) {
  const { hi, signIn: t } = EMAILS[lang];
  return {
    subject: t.subject,
    text: [hi(name), "", t.text, "", url, "", t.note, "", "Monolinie"].join("\n"),
    html: emailHtml({ lang, heading: t.heading, body: [escape(hi(name)), t.html], action: t.action, url, note: t.note }),
  };
}
