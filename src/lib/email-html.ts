import "server-only";
import type { Lang } from "@/lib/i18n";

type Email = { lang: Lang; heading: string; body: string[]; quote?: string; action: string; url: string; note?: string };

const PARAGRAPH = "font-size:16px;line-height:1.55;margin:0 0";

export function emailHtml({ lang, heading, body, quote, action, url, note }: Email) {
  const paragraphs = body.map((html, index) => {
    const last = index === body.length - 1 && !quote;
    return `<p style="${PARAGRAPH} ${last ? 28 : 16}px">${html}</p>`;
  });
  if (quote) {
    paragraphs.push(`<p style="${PARAGRAPH} 28px;padding:16px 20px;background:#ffffff;border-radius:16px;white-space:pre-line">${escape(quote)}</p>`);
  }
  return `<!DOCTYPE html>
<html lang="${lang}"><body style="margin:0;padding:40px 24px;background:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#141414">
<div style="max-width:520px;margin:0 auto">
<p style="font-size:15px;margin:0 0 32px;font-weight:600">Monolinie</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.25;margin:0 0 20px">${escape(heading)}</h1>
${paragraphs.join("\n")}
<a href="${url}" style="display:inline-block;background:#141414;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:14px 26px;border-radius:999px">${escape(action)}</a>${
    note ? `\n<p style="font-size:14px;line-height:1.55;color:#6b6b6b;margin:32px 0 0">${escape(note)}</p>` : ""
  }
</div>
</body></html>`;
}

export function escape(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
