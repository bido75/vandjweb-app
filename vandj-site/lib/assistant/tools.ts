// The assistant's tools. The model can only *ask* for these; the server validates every
// argument and runs them against the site's real data. Prices therefore always come from
// the pricing engine and the hosting plan list, never from the model's memory.
import { services } from "@/content/services";
import { generalFaqs } from "@/content/faqs";
import { posts } from "@/content/blog";
import { caseStudies } from "@/content/portfolio";
import { knowledge } from "@/content/knowledge";
import { HOSTING_STORE, PRICES_CHECKED, hostingGroups, hostingIncluded, hostingPlans, type HostingGroupId } from "@/content/hosting";
import { defaultSelections, estimate, money } from "@/lib/pricing";
import { processLead } from "@/lib/leads";
import { site } from "@/lib/site";
import { getRateCard } from "./ratecard";

export type ToolDef = { type: "function"; function: { name: string; description: string; parameters: Record<string, unknown> } };

export const toolDefs: ToolDef[] = [
  {
    type: "function",
    function: {
      name: "search_site_content",
      description: "Search V and J's own website content: services, what is included, process, FAQs, hosting features, portfolio and blog. Use it before answering any question about what V and J offers or how they work.",
      parameters: { type: "object", properties: { query: { type: "string", description: "What to look for, in a few words." } }, required: ["query"] },
    },
  },
  {
    type: "function",
    function: {
      name: "estimate_project",
      description: "Get a price estimate for a website, store, web app or mobile app from V and J's real rate card. Always use this for any development price question; never state a development price without it.",
      parameters: {
        type: "object",
        properties: {
          projectType: { type: "string", description: "One of the project type ids returned in the error message if unsure. Common ids: staticsite (small informational site), marketing (marketing website), ecommerce (online store), webapp (web app or SaaS), mobile (mobile app), custom (internal tool), api (backend only), rebrand_static, rebrand_webplatform, rebrand_mobile." },
          pages: { type: "integer", description: "Number of pages, for page-based website types. Omit if unknown." },
          complexity: { type: "string", enum: ["simple", "standard", "advanced", "enterprise"] },
          timeline: { type: "string", enum: ["standard", "accelerated", "urgent"] },
        },
        required: ["projectType"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_hosting_plans",
      description: "List V and J's hosting plans with current prices, key features and order links. Use for any hosting, VPS or plan question.",
      parameters: { type: "object", properties: { group: { type: "string", enum: ["shared", "semi", "vps"], description: "Omit to get all plans." } } },
    },
  },
  {
    type: "function",
    function: {
      name: "submit_lead",
      description: "Send the visitor's contact details and project summary to the V and J team. Only call this after the visitor has explicitly agreed to be contacted and has given their name and email in this conversation.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          company: { type: "string" },
          projectName: { type: "string", description: "A short name for the project, like 'Bakery website'." },
          summary: { type: "string", description: "Two or three sentences describing what the visitor wants, in their words." },
          projectType: { type: "string" },
          pages: { type: "integer" },
          visitorConsented: { type: "boolean", description: "True only if the visitor explicitly said yes to being contacted." },
        },
        required: ["name", "email", "projectName", "summary", "visitorConsented"],
      },
    },
  },
];

export type ToolAction = { type: "lead_sent" } | { type: "link"; href: string; label: string };
export type ToolResult = { content: string; prices: number[]; action?: ToolAction };

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
type Doc = { title: string; url: string; text: string };

function corpus(): Doc[] {
  const docs: Doc[] = [];
  for (const s of services) {
    docs.push({ title: s.title, url: `/services/${s.slug}`, text: [s.summary, s.heroSub, ...s.intro, ...s.benefits.map((b) => `${b.title}: ${b.text}`), `Included: ${s.included.join("; ")}`, ...s.process.map((p) => `${p.title}: ${p.text}`)].join(" ") });
    for (const f of s.faqs) docs.push({ title: `${s.navTitle}: ${f.q}`, url: `/services/${s.slug}`, text: `${f.q} ${f.a}` });
  }
  for (const f of generalFaqs) docs.push({ title: f.q, url: "/", text: `${f.q} ${f.a}` });
  for (const k of knowledge) docs.push({ title: k.q, url: k.link || "/contact", text: `${k.q} ${k.a}` });
  for (const h of hostingIncluded) docs.push({ title: `Hosting: ${h.title}`, url: "/hosting", text: h.text });
  for (const c of caseStudies) docs.push({ title: `Portfolio: ${c.title}`, url: `/portfolio/${c.slug}`, text: [c.summary, c.solution, ...c.results, `Built with ${c.tech.join(", ")}`].join(" ") });
  for (const p of posts) docs.push({ title: `Blog: ${p.title}`, url: `/blog/${p.slug}`, text: p.description });
  docs.push({ title: "Contact and location", url: "/contact", text: `${site.name} is based in ${site.city}, ${site.regionName} (${site.county}). Phone ${site.phoneDisplay}, email ${site.email}. Serving ${site.serviceArea.join(", ")}.` });
  return docs;
}
let DOCS: Doc[] | null = null;

const STOP = new Set("a an and are as at be but by can could do does for from get got has have how i if in into is it its just like looking me my need of on or our please so some that the their them then there these they this to us want was we what when where which who why will with would you your yours".split(" "));
const normalize = (s: string) => s.replace(/\bwi-?fi\b/gi, "wifi").replace(/\be-commerce\b/gi, "ecommerce");
const terms = (s: string) => words(normalize(s)).filter((w) => w.length > 1 && !STOP.has(w));
const SYNONYMS: Record<string, string[]> = {
  laptop: ["computer", "repair"], pc: ["computer"], mac: ["computer"], desktop: ["computer"], virus: ["malware", "repair"],
  wifi: ["network", "wireless"], internet: ["network"], router: ["network"], portal: ["web", "app", "dashboard"],
  dashboard: ["web", "app"], saas: ["web", "app"], software: ["web", "app"], shop: ["store", "ecommerce"],
  shopify: ["store", "ecommerce"], sell: ["store", "ecommerce"], iphone: ["mobile", "app"], android: ["mobile", "app"],
  located: ["location", "based"], location: ["based"], address: ["location"], google: ["seo", "search"],
  rank: ["seo", "search"], ranking: ["seo", "search"], phone: ["voip", "phone"], phones: ["voip"],
};
const stem = (w: string) => w.replace(/(ing|es|s)$/, "") || w;
type Indexed = Doc & { titleTerms: string[]; bodyTerms: string[] };
let INDEX: { docs: Indexed[]; frequency: Map<string, number> } | null = null;

function index() {
  if (INDEX) return INDEX;
  DOCS ??= corpus();
  const docs = DOCS.map((d) => ({ ...d, titleTerms: terms(d.title).map(stem), bodyTerms: terms(d.text).map(stem) }));
  const frequency = new Map<string, number>();
  for (const d of docs) for (const term of new Set([...d.titleTerms, ...d.bodyTerms])) frequency.set(term, (frequency.get(term) ?? 0) + 1);
  INDEX = { docs, frequency };
  return INDEX;
}

export function searchSite(query: string, limit = 4): Doc[] {
  const { docs, frequency } = index();
  const base = terms(query);
  const queryTerms = [...new Set([...base, ...base.flatMap((term) => SYNONYMS[term] ?? SYNONYMS[stem(term)] ?? [])].map(stem))];
  if (!queryTerms.length) return [];
  const averageLength = docs.reduce((total, d) => total + d.bodyTerms.length, 0) / docs.length;
  return docs.map((d) => {
    let score = 0;
    for (const term of queryTerms) {
      const appearances = frequency.get(term) ?? 0;
      if (!appearances) continue;
      const idf = Math.log(1 + (docs.length - appearances + 0.5) / (appearances + 0.5));
      const count = d.bodyTerms.filter((value) => value === term).length;
      const body = (count * 2.2) / (count + 1.2 * (0.25 + 0.75 * (d.bodyTerms.length / averageLength)));
      score += idf * (body + (d.titleTerms.includes(term) ? 2.5 : 0));
    }
    return { d, score };
  }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, limit)
    .map(({ d }) => ({ title: d.title, url: d.url, text: d.text.slice(0, 700) }));
}

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function runTool(name: string, rawArgs: string, ctx: { attribution?: Record<string, string> }): Promise<ToolResult> {
  let args: Record<string, unknown> = {};
  try { args = rawArgs ? JSON.parse(rawArgs) : {}; } catch { return { content: JSON.stringify({ error: "Arguments were not valid JSON." }), prices: [] }; }

  if (name === "search_site_content") {
    const hits = searchSite(str(args.query, 200));
    return { content: JSON.stringify(hits.length ? { results: hits } : { results: [], note: "Nothing matched. Say you are not sure and offer to connect the visitor with the team." }), prices: [] };
  }

  if (name === "estimate_project") {
    const card = await getRateCard();
    const typeId = str(args.projectType, 60);
    const pt = card.projectTypes.find((p) => p.id === typeId);
    if (!pt) {
      return { content: JSON.stringify({ error: "Unknown projectType.", validProjectTypes: card.projectTypes.map((p) => ({ id: p.id, name: p.name, description: p.description })) }), prices: [] };
    }
    const cx = card.complexityMultipliers.some((m) => m.id === args.complexity) ? String(args.complexity) : pt.complexity;
    const tl = card.timelineMultipliers.some((m) => m.id === args.timeline) ? String(args.timeline) : pt.timeline;
    const pages = Math.max(1, Math.min(200, Math.floor(Number(args.pages) || 5)));
    const e = estimate({ projectTypeId: pt.id, complexity: cx, timeline: tl, pagesCount: pages, selections: defaultSelections(card, pt.id) }, card);
    const href = `/pricing-calculator?type=${pt.id}${pt.pagesBased ? `&pages=${pages}` : ""}&cx=${cx}&tl=${tl}&step=2`;
    return {
      content: JSON.stringify({
        projectType: pt.name, pages: pt.pagesBased ? pages : undefined, complexity: e.complexityName, timeline: e.timelineName,
        estimateRange: `${money(e.low)} – ${money(e.high)}`, mostLikely: money(e.total), deposit: `${money(e.deposit)} (${card.depositPct}% to start)`,
        includedPhases: e.phaseDisplay.map((p) => p.name), typicalFeatures: e.selectedCount,
        calculatorLink: href,
        note: "This is an estimate, not a quote. The final fixed price is confirmed after a free consultation.",
      }),
      prices: [e.low, e.high, e.total, e.deposit],
      action: { type: "link", href, label: "Fine-tune this estimate" },
    };
  }

  if (name === "get_hosting_plans") {
    const group = ["shared", "semi", "vps"].includes(String(args.group)) ? (args.group as HostingGroupId) : null;
    const plans = hostingPlans.filter((p) => !group || p.group === group);
    return {
      content: JSON.stringify({
        pricesCheckedOn: PRICES_CHECKED,
        store: HOSTING_STORE,
        groups: hostingGroups.filter((g) => !group || g.id === group).map((g) => ({ id: g.id, name: g.name, bestFor: g.blurb })),
        plans: plans.map((p) => ({
          name: p.name, type: p.group, pricePerMonth: `$${p.monthly.toFixed(2)}`, totalPerYear: p.yearly ? `$${p.yearly.toFixed(2)}` : undefined,
          bestFor: p.tagline, highlights: p.highlights, specs: p.specs, freeTrial: p.freeTrial ? "30-day free trial" : undefined, orderLink: p.orderUrl,
        })),
        includedWithSharedPlans: hostingIncluded.map((h) => h.title),
      }),
      prices: plans.flatMap((p) => [p.monthly, ...(p.yearly ? [p.yearly] : [])]),
      action: { type: "link", href: "/hosting", label: "Compare hosting plans" },
    };
  }

  if (name === "submit_lead") {
    if (args.visitorConsented !== true) {
      return { content: JSON.stringify({ error: "Not sent. Ask the visitor whether they would like the team to contact them, and only call this after they say yes." }), prices: [] };
    }
    const pages = Math.max(1, Math.min(200, Math.floor(Number(args.pages) || 1)));
    const summary = str(args.summary, 2000);
    const result = await processLead({
      kind: "assistant",
      name: str(args.name, 120), email: str(args.email, 255), phone: str(args.phone, 60), company: str(args.company, 160),
      projectName: str(args.projectName, 200), projectTypeId: str(args.projectType, 60), pagesCount: pages,
      description: `Sent by the website assistant with the visitor's permission.\n\n${summary}`,
      attribution: ctx.attribution,
    });
    if (result.status === 200) {
      return { content: JSON.stringify({ sent: true, nextStep: "The team replies within one business day. A confirmation email is on its way." }), prices: [], action: { type: "lead_sent" } };
    }
    return { content: JSON.stringify({ sent: false, problem: result.body.error, fieldsToFix: result.body.fields }), prices: [] };
  }

  return { content: JSON.stringify({ error: `Unknown tool ${name}.` }), prices: [] };
}
