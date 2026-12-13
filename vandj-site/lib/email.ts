// Transactional email via Resend's HTTP API (no SDK needed).
// Without RESEND_API_KEY, messages are logged to the server console so local development still works.
import { site } from "@/lib/site";

type Mail = { to: string | string[]; subject: string; text: string; replyTo?: string };

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

export async function sendEmail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || `${site.name} <no-reply@vandjwebdesign.com>`;
  if (!key) {
    console.info(`[email:dev] To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: Array.isArray(mail.to) ? mail.to : [mail.to],
        subject: mail.subject,
        text: mail.text,
        reply_to: mail.replyTo,
      }),
    });
    if (!res.ok) console.error("Email send failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Email send error", e);
    return false;
  }
}

export const teamInbox = () => process.env.LEADS_TO_EMAIL || site.email;

export function signature() {
  return `\n\n—\n${site.name}\n${site.city}, ${site.region}\n${site.phoneDisplay} · ${site.email}\n${site.url}`;
}
