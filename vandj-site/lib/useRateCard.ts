"use client";
import { useEffect, useState } from "react";
import snapshot from "@/content/rate-card.snapshot.json";
import type { RateCard } from "@/lib/pricing";

// Starts with the bundled snapshot (instant, works offline), then swaps in live prices
// from the quote platform so the calculator always matches the team's current rate card.
export function useRateCard() {
  const [card, setCard] = useState<RateCard>(snapshot as RateCard);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_QUOTE_API_URL;
    if (!base) return;
    const ctl = new AbortController();
    fetch(`${base.replace(/\/$/, "")}/api/public/estimator`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: RateCard) => { if (d?.items?.length && d?.projectTypes?.length) { setCard(d); setLive(true); } })
      .catch(() => { /* keep snapshot */ });
    return () => ctl.abort();
  }, []);
  return { card, live };
}
