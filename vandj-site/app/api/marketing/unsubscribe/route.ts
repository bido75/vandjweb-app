import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { forwardMarketingUnsubscribe } from "@/lib/marketing";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`marketing-unsubscribe:${ip}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
  }
  const data = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await forwardMarketingUnsubscribe(data, { ip, userAgent: req.headers.get("user-agent") || "" });
  return NextResponse.json(result, { status: result.ok ? 200 : Number(result.status || 502) });
}
