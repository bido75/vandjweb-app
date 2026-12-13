import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { consentFromForm, forwardMarketingConsent } from "@/lib/marketing";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`marketing-subscribe:${ip}`, 5, 60_000) || !rateLimit(`marketing-subscribe-day:${ip}`, 20, 86_400_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
  }
  const data = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const source = data.source === "website-subscribe-popup" ? "website-subscribe-popup" : "website-subscribe-page";
  const result = await forwardMarketingConsent(consentFromForm(data, source), {
    ip, userAgent: req.headers.get("user-agent") || "",
  });
  return NextResponse.json(result, { status: result.ok ? 201 : Number(result.status || 502) });
}
