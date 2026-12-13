import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendEmail, signature, teamInbox } from "@/lib/email";
import { EMAIL_RE, attributionText, clean, cleanAttribution, cleanText } from "@/lib/validate";
import { site } from "@/lib/site";
import { consentFromForm, forwardMarketingConsent } from "@/lib/marketing";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`contact:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a minute and try again." }, { status: 429 });
  }
  const d = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (d.website) return NextResponse.json({ ok: true }); // honeypot

  const m = {
    name: clean(d.name, 120),
    email: clean(d.email).toLowerCase(),
    phone: clean(d.phone, 60),
    company: clean(d.company, 160),
    service: clean(d.service, 120),
    budget: clean(d.budget, 60),
    preferred: clean(d.preferred, 20),
    message: cleanText(d.message),
  };
  const fields: Record<string, string> = {};
  if (m.name.length < 2) fields.name = "Enter your full name.";
  if (!EMAIL_RE.test(m.email)) fields.email = "Enter a valid email address, like you@company.com.";
  if (m.preferred === "phone" && m.phone.length < 7) fields.phone = "Add a phone number so we can call you back.";
  if (m.message.length < 10) fields.message = "Tell us a little about what you need.";
  if (Object.keys(fields).length) return NextResponse.json({ error: "Check the highlighted fields.", fields }, { status: 400 });

  const text = [
    "New contact form message from the website", "",
    `Name: ${m.name}`, m.company && `Company: ${m.company}`, `Email: ${m.email}`, m.phone && `Phone: ${m.phone}`,
    m.service && `Interested in: ${m.service}`, m.budget && `Budget: ${m.budget}`, m.preferred && `Prefers: ${m.preferred}`,
    "", m.message,
  ].filter(Boolean).join("\n") + attributionText(cleanAttribution(d.attribution));

  const sent = await sendEmail({ to: teamInbox(), subject: `Website message: ${m.service || "General"} (${m.name})`, text, replyTo: m.email });
  if (!sent && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: `We could not send your message. Please call ${site.phoneDisplay} or email ${site.email}.` }, { status: 502 });
  }
  await sendEmail({
    to: m.email,
    replyTo: teamInbox(),
    subject: `Thanks for contacting ${site.name}`,
    text: `Hi ${m.name.split(" ")[0]},\n\nThanks for your message. We will get back to you within one business day${m.preferred === "phone" ? " by phone" : ""}.\n\nIf it is urgent, call ${site.phoneDisplay}.` + signature(),
  });
  const marketing = await forwardMarketingConsent(consentFromForm(d, "website-contact-form"), {
    ip, userAgent: req.headers.get("user-agent") || "",
  });
  return NextResponse.json({ ok: true, marketingSaved: marketing.ok });
}
