// Quote requests and calculator leads from the website's forms. See lib/leads.ts.
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { processLead } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`lead:${ip}`, 5, 60_000) || !rateLimit(`lead-day:${ip}`, 40, 86_400_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
  }
  const d = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const { status, body } = await processLead(d, { ip, userAgent: req.headers.get("user-agent") || "" });
  return NextResponse.json(body, { status });
}
