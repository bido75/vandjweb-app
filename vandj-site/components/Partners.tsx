"use client";
import { affiliateDisclosure, partners } from "@/content/partners";
import { track } from "@/lib/analytics";
import { Icon } from "./Icon";

// "Recommended partners" block. Links are marked rel="sponsored" as Google requires for affiliate links.
export function RecommendedPartners() {
  if (!partners.length) return null;
  return (
    <div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((p) => (
          <a key={p.id} href={p.url} target="_blank" rel="sponsored noopener noreferrer"
            data-partner-link={p.id}
            onClick={() => track("partner_click", { partner: p.id })}
            className="group flex flex-col rounded-2xl border border-line bg-white p-6 transition-colors hover:border-spec">
            <span className="text-[13px] font-semibold text-slate">Best for: {p.bestFor}</span>
            <span className="mt-1 flex items-center gap-2 font-display text-[20px] font-bold text-ink group-hover:text-spec">
              {p.name} <Icon name="arrowUpRight" className="h-4 w-4" />
            </span>
            <span className="mt-2 text-[14.5px] leading-relaxed text-slate">{p.description}</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-slate">{affiliateDisclosure}</p>
    </div>
  );
}
