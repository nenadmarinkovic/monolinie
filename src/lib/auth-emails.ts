import "server-only";

export function signInLinkEmail(name: string, url: string) {
  const subject = "Your sign-in link for Monolinie";
  const text = [
    `Hi ${name},`,
    "",
    "Use this link to sign in to the Monolinie client portal:",
    "",
    url,
    "",
    "The link works once, for 15 minutes. If you didn’t ask to sign in, you can ignore this email.",
    "",
    "Monolinie",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:40px 24px;background:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#141414">
<div style="max-width:520px;margin:0 auto">
<p style="font-size:15px;margin:0 0 32px;font-weight:600">Monolinie</p>
<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.25;margin:0 0 20px">Sign in to your portal</h1>
<p style="font-size:16px;line-height:1.55;margin:0 0 16px">Hi ${escape(name)},</p>
<p style="font-size:16px;line-height:1.55;margin:0 0 28px">Use the button below to sign in to the Monolinie client portal.</p>
<a href="${url}" style="display:inline-block;background:#141414;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:14px 26px;border-radius:999px">Sign in</a>
<p style="font-size:14px;line-height:1.55;color:#6b6b6b;margin:32px 0 0">The link works once, for 15 minutes. If you didn’t ask to sign in, you can ignore this email.</p>
</div>
</body></html>`;
  return { subject, text, html };
}

export function escape(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
