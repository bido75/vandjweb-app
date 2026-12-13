// Price guard: every dollar amount in a reply must come from a tool result or from
// something the visitor said. Anything else is treated as invented.
const MONEY = /\$\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?/g;

export function dollarAmounts(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(MONEY)) {
    out.push(Math.round(parseFloat(`${m[1].replace(/,/g, "")}.${m[2] ?? "0"}`) * 100) / 100);
  }
  return out;
}

export function unsupportedPrices(reply: string, allowed: Iterable<number>, allowedText: string): number[] {
  const ok = new Set<number>([...allowed].map((n) => Math.round(n * 100) / 100));
  for (const n of dollarAmounts(allowedText)) ok.add(n);
  return [...new Set(dollarAmounts(reply))].filter((n) => !ok.has(n));
}

