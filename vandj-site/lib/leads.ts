// Shared lead handling for the quote form, the price calculator and the website assistant.
// Forwards to the quote platform (so leads land in the admin Requests inbox), emails the team,
// and auto-replies to the visitor. If the quote platform is unreachable, the team email still
// goes out so no lead is lost.
import { sendEmail, signature, teamInbox } from "@/lib/email";
import { EMAIL_RE, attributionText, clean, cleanAttribution, cleanText } from "@/lib/validate";
import { site } from "@/lib/site";
import { consentFromForm, forwardMarketingConsent } from "@/lib/marketing";

export type Estimate = { projectTypeId: string; complexity: string; timeline: string; pagesCount: number; selections: Record<string, boolean>; low: number; high: number; lines?: string[] };
export type LeadResult = { status: number; body: { ok?: boolean; forwarded?: boolean; marketingSaved?: boolean; error?: string; fields?: Record<string, string> } };

export async function processLead(d: Record<string, unknown>, visitor?: { ip?: string; userAgent?: string }): Promise<LeadResult> {
  if (d.website) return { status: 200, body: { ok: true } }; // honeypot

  const kind = d.kind === "calculator" ? "calculator" : d.kind === "assistant" ? "assistant" : "quote";
  const lead = {
    name: clean(d.name, 120),
    company: clean(d.company, 160),
    email: clean(d.email).toLowerCase(),
    phone: clean(d.phone, 60),
    projectName: clean(d.projectName),
    projectTypeId: clean(d.projectTypeId, 60),
    pagesCount: Math.max(1, Math.min(500, parseInt(String(d.pagesCount ?? 1), 10) || 1)),
    timeline: clean(d.timeline, 30) || "standard",
    description: cleanText(d.description),
  };
  const fields: Record<string, string> = {};
  if (lead.name.length < 2) fields.name = "Enter your full name.";
  if (!EMAIL_RE.test(lead.email)) fields.email = "Enter a valid email address, like you@company.com.";
  if (lead.projectName.length < 3) fields.projectName = "Give your project a short name, like “Bakery website”.";
  if (lead.description.length < 10) fields.description = "Describe your project in a sentence or two.";
  if (Object.keys(fields).length) return { status: 400, body: { error: "Check the highlighted fields.", fields } };

  const estimate = (kind === "calculator" || kind === "assistant") && d.estimate && typeof d.estimate === "object" ? (d.estimate as Estimate) : null;
  const attribution = cleanAttribution(d.attribution);
  const source = kind === "calculator" ? "website-calculator" : kind === "assistant" ? "website-assistant" : "website-quote-form";

  // 1) Forward to the quote platform.
  let forwarded = false;
  const api = process.env.QUOTE_API_URL || process.env.NEXT_PUBLIC_QUOTE_API_URL;
  if (api) {
    try {
      const res = await fetch(`${api.replace(/\/$/, "")}/api/public/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.QUOTE_API_SITE_KEY ? { "X-Site-Key": process.env.QUOTE_API_SITE_KEY } : {}),
        },
        body: JSON.stringify({ ...lead, estimate: estimate ?? undefined, source }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.status === 400) {
        const body = await res.json().catch(() => ({}));
        return { status: 400, body: { error: body.error || "Check the highlighted fields.", fields: body.fields || {} } };
      }
      forwarded = res.ok;
      if (!res.ok) console.error("Quote API responded", res.status);
    } catch (e) {
      console.error("Quote API unreachable", e);
    }
  }

  // 2) Notify the team.
  const range = estimate ? `$${Number(estimate.low).toLocaleString("en-US")} – $${Number(estimate.high).toLocaleString("en-US")}` : "";
  const teamText = [
    `New ${kind === "calculator" ? "price calculator lead" : kind === "assistant" ? "lead from the website assistant" : "quote request"} from the website`,
    forwarded ? "It is also in the quote platform's Requests inbox." : "⚠ It could NOT be saved to the quote platform. Please add it manually.",
    "",
    `Name: ${lead.name}`,
    lead.company && `Company: ${lead.company}`,
    `Email: ${lead.email}`,
    lead.phone && `Phone: ${lead.phone}`,
    `Project: ${lead.projectName}`,
    lead.projectTypeId && `Type: ${lead.projectTypeId}${lead.pagesCount > 1 ? ` (${lead.pagesCount} pages)` : ""}`,
    `Timeline: ${lead.timeline}`,
    range && `Estimated range: ${range} (${estimate?.complexity} complexity)`,
    estimate?.lines?.length ? `Selected features:\n  - ${estimate.lines.slice(0, 60).map((l) => clean(l, 120)).join("\n  - ")}` : "",
    "",
    lead.description,
  ].filter(Boolean).join("\n") + attributionText(attribution);
  const mailed = await sendEmail({ to: teamInbox(), subject: `${range ? `[${range}] ` : ""}${lead.projectName} (${lead.name})`, text: teamText, replyTo: lead.email });

  if (!forwarded && !mailed && process.env.NODE_ENV === "production") {
    return { status: 502, body: { error: `We could not send your request. Please call ${site.phoneDisplay} or email ${site.email}.` } };
  }

  // 3) Auto-reply.
  await sendEmail({
    to: lead.email,
    replyTo: teamInbox(),
    subject: `We received your request: ${lead.projectName}`,
    text:
      `Hi ${lead.name.split(" ")[0]},\n\nThanks for reaching out to ${site.name}. We received your request for “${lead.projectName}” and a member of our team will reply within one business day.` +
      (range ? `\n\nYour calculator estimate was ${range}. This is an estimate, not a binding quote. We will confirm a fixed price after a short, free consultation.` : "") +
      `\n\nIf it is urgent, call us at ${site.phoneDisplay}.` + signature(),
  });

  const consent = consentFromForm(d, source);
  const marketing = await forwardMarketingConsent(consent, visitor);

  return { status: 200, body: { ok: true, forwarded, marketingSaved: marketing.ok } };
}
