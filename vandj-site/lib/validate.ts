export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const clean = (v: unknown, max = 255) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
export const cleanText = (v: unknown, max = 5000) => String(v ?? "").trim().slice(0, max);

export type Attribution = { utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_term?: string; utm_content?: string; landing?: string; referrer?: string };

export function cleanAttribution(a: unknown): Attribution {
  if (!a || typeof a !== "object") return {};
  const out: Attribution = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "landing", "referrer"] as const) {
    const v = clean((a as Record<string, unknown>)[k], 300);
    if (v) out[k] = v;
  }
  return out;
}

export const attributionText = (a: Attribution) =>
  Object.keys(a).length ? "\n\nLead source\n" + Object.entries(a).map(([k, v]) => `  ${k}: ${v}`).join("\n") : "";
