"use client";
// Analytics events. Works with GA4 (gtag) or Plausible, whichever is configured.
declare global {
  interface Window { gtag?: (...a: unknown[]) => void; plausible?: (e: string, o?: { props?: Record<string, unknown> }) => void; dataLayer?: unknown[] }
}

export function track(event: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
  window.plausible?.(event, { props: params });
}

const KEY = "vj_attribution";
export function captureAttribution() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const p = new URLSearchParams(window.location.search);
    const a: Record<string, string> = { landing: window.location.pathname, referrer: document.referrer.slice(0, 300) };
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
      const v = p.get(k);
      if (v) a[k] = v.slice(0, 300);
    }
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch { /* storage unavailable */ }
}
export function getAttribution(): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
