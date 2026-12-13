// Server-side rate card for the assistant: the live quote-platform estimator when reachable
// (cached 5 minutes, like the calculator), otherwise the bundled snapshot.
import snapshot from "@/content/rate-card.snapshot.json";
import type { RateCard } from "@/lib/pricing";

let cache: { card: RateCard; at: number } | null = null;

export async function getRateCard(): Promise<RateCard> {
  if (cache && Date.now() - cache.at < 300_000) return cache.card;
  const base = process.env.QUOTE_API_URL || process.env.NEXT_PUBLIC_QUOTE_API_URL;
  if (base) {
    try {
      const res = await fetch(`${base.replace(/\/$/, "")}/api/public/estimator`, { signal: AbortSignal.timeout(4000), cache: "no-store" });
      if (res.ok) {
        const card = (await res.json()) as RateCard;
        if (card?.items?.length && card?.projectTypes?.length) {
          cache = { card, at: Date.now() };
          return card;
        }
      }
    } catch { /* fall back to the snapshot */ }
  }
  return snapshot as RateCard;
}

