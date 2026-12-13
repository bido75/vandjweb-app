import { site } from "@/lib/site";

export const smsDisclosure = `I agree to receive recurring promotional and service-related text messages from ${site.name} at the number provided. Consent is not a condition of purchase. Message frequency varies. Message and data rates may apply. Reply STOP to unsubscribe or HELP for help.`;
export const emailDisclosure = `I agree to receive promotional and service-related emails from ${site.name}. Consent is not a condition of purchase, and I can unsubscribe at any time.`;

export type MarketingConsent = {
  fullName?: string;
  email?: string;
  phone?: string;
  interestTag?: string;
  source: string;
  sourceUrl?: string;
  smsConsent: boolean;
  emailConsent: boolean;
  website?: string;
};

export function consentFromForm(d: Record<string, unknown>, source: string): MarketingConsent {
  return {
    fullName: String(d.name || d.fullName || ""),
    email: String(d.email || ""),
    phone: String(d.phone || ""),
    interestTag: String(d.service || d.projectTypeId || d.interestTag || ""),
    source,
    sourceUrl: String(d.sourceUrl || ""),
    smsConsent: d.smsConsent === true || d.smsConsent === "on",
    emailConsent: d.emailConsent === true || d.emailConsent === "on",
    website: String(d.website || ""),
  };
}

export async function forwardMarketingConsent(
  consent: MarketingConsent,
  visitor?: { ip?: string; userAgent?: string },
) {
  if (!consent.smsConsent && !consent.emailConsent) return { ok: true, skipped: true };
  const api = process.env.QUOTE_API_URL || process.env.NEXT_PUBLIC_QUOTE_API_URL;
  if (!api) return { ok: false, error: "Marketing preferences are temporarily unavailable." };
  try {
    const res = await fetch(`${api.replace(/\/$/, "")}/api/public/marketing/subscribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.QUOTE_API_SITE_KEY ? { "X-Site-Key": process.env.QUOTE_API_SITE_KEY } : {}),
        ...(visitor?.ip ? { "X-Visitor-IP": visitor.ip } : {}),
        ...(visitor?.userAgent ? { "X-Visitor-User-Agent": visitor.userAgent } : {}),
      },
      body: JSON.stringify(consent),
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, ...body };
  } catch {
    return { ok: false, error: "Marketing preferences are temporarily unavailable." };
  }
}

export async function forwardMarketingUnsubscribe(
  data: Record<string, unknown>,
  visitor?: { ip?: string; userAgent?: string },
) {
  const api = process.env.QUOTE_API_URL || process.env.NEXT_PUBLIC_QUOTE_API_URL;
  if (!api) return { ok: false, status: 503, error: "The preference center is temporarily unavailable." };
  try {
    const res = await fetch(`${api.replace(/\/$/, "")}/api/public/marketing/unsubscribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.QUOTE_API_SITE_KEY ? { "X-Site-Key": process.env.QUOTE_API_SITE_KEY } : {}),
        ...(visitor?.ip ? { "X-Visitor-IP": visitor.ip } : {}),
        ...(visitor?.userAgent ? { "X-Visitor-User-Agent": visitor.userAgent } : {}),
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, ...body };
  } catch {
    return { ok: false, status: 503, error: "The preference center is temporarily unavailable." };
  }
}
