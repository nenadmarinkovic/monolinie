import "server-only";

type Mail = {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
};

function sender() {
  const raw = process.env.MAIL_FROM || "Monolinie <hello@monolinie.com>";
  const match = raw.match(/^\s*(.*?)\s*<(.+)>\s*$/);
  return match ? { name: match[1] || undefined, email: match[2] } : { email: raw.trim() };
}

export async function sendMail({ to, subject, html, text }: Mail) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") throw new Error("BREVO_API_KEY is not set.");
    console.info(`\n[mail] To: ${to.email}\n[mail] Subject: ${subject}\n${text}\n`);
    return;
  }
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: sender(), to: [to], subject, htmlContent: html, textContent: text }),
  });
  if (!response.ok) {
    throw new Error(`Brevo rejected the email (${response.status}): ${await response.text()}`);
  }
}
