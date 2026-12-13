import { searchSite, runTool, type ToolAction } from "./tools";
import { site } from "@/lib/site";

export type Grounding = { context: string; prices: number[]; actions: ToolAction[]; basic: string | null };
const has = (text: string, ...words: string[]) => words.some((word) => new RegExp(`\\b${word}`, "i").test(text));

export function detectProjectType(text: string): string {
  if (has(text, "redesign", "rebrand", "refresh", "modernize")) return has(text, "app") ? "rebrand_mobile" : "rebrand_static";
  if (has(text, "store", "shop", "ecommerce", "e-commerce", "sell online", "products", "shopify", "woocommerce")) return "ecommerce";
  if (has(text, "mobile", "iphone", "android", "ios", "app store")) return "mobile";
  if (has(text, "web app", "webapp", "saas", "portal", "dashboard", "platform", "booking system", "software")) return "webapp";
  if (has(text, "api", "backend")) return "api";
  if (has(text, "landing", "marketing")) return "marketing";
  return "staticsite";
}

export async function ground(question: string): Promise<Grounding> {
  const priceIntent = has(question, "cost", "price", "pricing", "how much", "quote", "budget", "estimate", "charge", "rate");
  const hostingIntent = has(question, "host", "hosting", "server", "vps", "ssl", "domain", "bandwidth", "uptime", "migrat");
  const nextStepIntent = has(question, "call", "meeting", "talk to", "speak", "appointment", "consult", "book a", "schedule", "get started", "hire", "contact");
  const parts: string[] = [], basics: string[] = [], prices: number[] = [], actions: ToolAction[] = [];

  if (priceIntent && !hostingIntent) {
    const pages = question.match(/(\d{1,3})\s*-?\s*(?:page|pg)/i)?.[1];
    const result = await runTool("estimate_project", JSON.stringify({ projectType: detectProjectType(question), ...(pages ? { pages: Number(pages) } : {}) }), {});
    const estimate = JSON.parse(result.content);
    if (estimate.estimateRange) {
      prices.push(...result.prices); if (result.action) actions.push(result.action);
      parts.push(`PRICE ESTIMATE FROM THE RATE CARD: ${estimate.projectType}: ${estimate.estimateRange}, most likely ${estimate.mostLikely}. Deposit: ${estimate.deposit}. This is an estimate, not a quote.`);
      basics.push(`A typical ${String(estimate.projectType).toLowerCase()} is estimated at ${estimate.estimateRange}, most likely around ${estimate.mostLikely}. This is an estimate from our rate card; the final fixed price is confirmed after a consultation.`);
    }
  }
  if (hostingIntent) {
    const group = has(question, "vps", "root access", "kvm") ? "vps" : has(question, "semi") ? "semi" : "shared";
    const result = await runTool("get_hosting_plans", JSON.stringify({ group }), {});
    const hosting = JSON.parse(result.content);
    prices.push(...result.prices); if (result.action) actions.push(result.action);
    const lines = hosting.plans.slice(0, 4).map((plan: { name: string; pricePerMonth: string; bestFor: string }) => `- ${plan.name}: ${plan.pricePerMonth}/month. ${plan.bestFor}`);
    parts.push(`HOSTING PLANS:\n${lines.join("\n")}`); basics.push(`Here are the closest hosting plans:\n${lines.join("\n")}`);
  }
  const hits = searchSite(question, 3);
  if (hits.length) {
    parts.push(`FROM THE WEBSITE:\n${hits.map((hit) => `- ${hit.title} (${hit.url}): ${hit.text.slice(0, 420)}`).join("\n")}`);
    if (!basics.length) basics.push(`${hits[0].text.slice(0, 280).replace(/\s+\S*$/, "")}… More on [${hits[0].title.replace(/^[^:]+: /, "")}](${hits[0].url}).`);
  }
  if (nextStepIntent) {
    actions.push({ type: "link", href: site.bookingUrl, label: "Book a free call" }, { type: "link", href: "/get-a-quote", label: "Get a free quote" });
    parts.push(`NEXT STEPS: visitors can book a free 30-minute call or request an itemized quote.`);
  }
  return { context: parts.join("\n\n").slice(0, 3500), prices, actions, basic: basics.length ? basics.join("\n\n") : null };
}

export function groundedPrompt(context: string) {
  return `You are the website assistant for ${site.name} in ${site.city}, ${site.regionName}. Answer using ONLY the facts below. Never invent prices, features or promises. Prices are estimates, not quotes. Reply in 2 to 4 short sentences.\n\nFACTS:\n${context || "(nothing relevant found)"}`;
}
