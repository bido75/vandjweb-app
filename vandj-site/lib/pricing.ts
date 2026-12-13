// Instant-estimate pricing. Mirrors quote-platform/backend/pricing.py (fixed-price mode),
// so the website's range matches what the team sees in the admin quote builder.
export type Phase = { id: string; name: string; blurb: string };
export type Item = { id: string; phaseId: string; name: string; explanation: string; fixedPrice: number; perPage: boolean };
export type ProjectType = {
  id: string; name: string; description: string; pagesBased: boolean;
  complexity: string; timeline: string; defaultItems: string[];
};
export type Multiplier = { id: string; name: string; multiplier: number; blurb: string };
export type RateCard = {
  companyName: string; currency: string; roundTo: number; showRange: boolean; depositPct: number;
  phases: Phase[]; items: Item[]; projectTypes: ProjectType[];
  complexityMultipliers: Multiplier[]; timelineMultipliers: Multiplier[];
};
export type EstimateInput = {
  projectTypeId: string; complexity: string; timeline: string; pagesCount: number; selections: Record<string, boolean>;
};

const SYMBOLS: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", CAD: "CA$", AUD: "A$" };

// Python's round-half-up used by pricing.py (floor(n + 0.5)), not JS banker-free Math.round quirks.
const roundHalfUp = (n: number) => Math.floor(n + 0.5);
export const roundTo = (n: number, step = 10) => roundHalfUp(n / (step || 1)) * (step || 1);
export const money = (n: number, currency = "USD") =>
  (SYMBOLS[currency] ?? currency + " ") + roundHalfUp(n).toLocaleString("en-US");

export function estimate(input: EstimateInput, card: RateCard) {
  const pages = Math.max(1, Math.min(500, Math.floor(input.pagesCount) || 1));
  const cm = card.complexityMultipliers.find((m) => m.id === input.complexity) ?? { multiplier: 1, name: "" };
  const tm = card.timelineMultipliers.find((m) => m.id === input.timeline) ?? { multiplier: 1, name: "" };
  let subtotal = 0;
  const phases = card.phases
    .map((ph) => {
      const items = card.items
        .filter((i) => i.phaseId === ph.id && input.selections[i.id])
        .map((i) => ({ ...i, price: i.fixedPrice * (i.perPage ? pages : 1) }));
      const phaseTotal = items.reduce((a, i) => a + i.price, 0);
      subtotal += phaseTotal;
      return { ...ph, items, subtotal: phaseTotal };
    })
    .filter((p) => p.items.length);
  const raw = subtotal * cm.multiplier * tm.multiplier;
  const step = card.roundTo || 10;
  const total = roundTo(raw, step);
  const low = roundTo(raw * 0.9, step);
  const high = roundTo(raw * 1.1, step);
  const deposit = roundTo((total * (card.depositPct || 0)) / 100, step);
  const factor = cm.multiplier * tm.multiplier;
  return {
    pages, phases, subtotal, total, low, high, deposit,
    // Phase amounts shown after multipliers, so the breakdown adds up to the headline number.
    phaseDisplay: phases.map((p) => ({ id: p.id, name: p.name, amount: p.subtotal * factor, count: p.items.length })),
    complexityName: cm.name, timelineName: tm.name,
    selectedCount: Object.values(input.selections).filter(Boolean).length,
  };
}

export function defaultSelections(card: RateCard, projectTypeId: string): Record<string, boolean> {
  const pt = card.projectTypes.find((p) => p.id === projectTypeId);
  return Object.fromEntries((pt?.defaultItems ?? []).map((id) => [id, true]));
}
