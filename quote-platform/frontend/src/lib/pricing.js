// Live-preview pricing. Mirrors backend/pricing.py — the server recomputes on save.
export const SYMBOLS = { USD: "$", EUR: "€", GBP: "£", CAD: "CA$", AUD: "A$", NGN: "₦" };

export const fmt = (n, currency = "USD") =>
  (SYMBOLS[currency] ?? currency + " ") + Math.round(n).toLocaleString("en-US");

export const roundTo = (n, step = 10) => Math.round(n / (step || 1)) * (step || 1);

const hrs = (h) => `${Number(h.toFixed(2))}h`;

export function itemPriceDisplay(item, mode, pages, currency) {
  const mult = item.perPage ? pages : 1;
  const fixed = (item.fixedPrice || 0) * mult;
  const hours = (item.estHours || 0) * mult;
  const hourly = (item.hourlyRate || 0) * hours;
  let s =
    mode === "hourly" ? `${fmt(hourly, currency)} (${hrs(hours)})`
    : mode === "both" ? `${fmt(fixed, currency)} / ${hrs(hours)}`
    : fmt(fixed, currency);
  if (item.perPage) s += ` × ${pages} pages`;
  return s;
}

export function buildDocument(q, card) {
  const s = card.settings;
  const cur = s.currency || "USD";
  const step = Number(s.roundTo) || 10;
  const mode = q.mode || "fixed";
  const pages = Math.max(1, parseInt(q.pagesCount) || 1);
  const sel = q.selections || {};
  const cm = card.complexityMultipliers.find((c) => c.id === q.complexity) || { name: "", multiplier: 1 };
  const tm = card.timelineMultipliers.find((t) => t.id === q.timeline) || { name: "", multiplier: 1 };

  let subtotal = 0, totalHours = 0;
  const sections = card.phases.map((ph) => {
    const items = card.items
      .filter((i) => i.phaseId === ph.id && sel[i.id])
      .map((i) => {
        const mult = i.perPage ? pages : 1;
        const fixed = (i.fixedPrice || 0) * mult;
        const hours = (i.estHours || 0) * mult;
        const price = mode === "hourly" ? (i.hourlyRate || 0) * hours : fixed;
        totalHours += hours;
        return { id: i.id, name: i.name, explanation: i.explanation, price, hours, priceDisplay: itemPriceDisplay(i, mode, pages, cur) };
      });
    const st = items.reduce((a, i) => a + i.price, 0);
    subtotal += st;
    return { id: ph.id, name: ph.name, blurb: ph.blurb, items, subtotal: st, subtotalDisplay: fmt(st, cur) };
  }).filter((sec) => sec.items.length);

  const raw = subtotal * cm.multiplier * tm.multiplier;
  const total = roundTo(raw, step);
  const min = roundTo(raw * 0.9, step);
  const max = roundTo(raw * 1.1, step);
  const depositPct = Number(s.depositPct) || 0;
  const deposit = roundTo((total * depositPct) / 100, step);

  return {
    sections, mode, pagesCount: pages,
    subtotal, subtotalDisplay: fmt(subtotal, cur),
    totalHours: Number(totalHours.toFixed(2)),
    complexity: { name: cm.name, multiplier: cm.multiplier },
    timeline: { name: tm.name, multiplier: tm.multiplier },
    total, totalDisplay: fmt(total, cur), min, max,
    showRange: s.showRange !== false,
    rangeDisplay: `${fmt(min, cur)} – ${fmt(max, cur)} estimated range`,
    depositPct, deposit, depositDisplay: `${depositPct}% deposit due to start: ${fmt(deposit, cur)}`,
    validityDays: s.validityDays, terms: s.terms, companyName: s.companyName, currency: cur,
  };
}
