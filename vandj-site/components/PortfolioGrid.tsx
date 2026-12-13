"use client";
import { useState } from "react";
import { caseStudies, tagNames, type PortfolioTag } from "@/content/portfolio";
import { CaseCard, NextProjectCard } from "./Blocks";

export function PortfolioGrid() {
  const [tag, setTag] = useState<PortfolioTag | "all">("all");
  const list = caseStudies.filter((c) => tag === "all" || c.tags.includes(tag));
  const tags = ["all", ...Object.keys(tagNames)] as (PortfolioTag | "all")[];
  return (
    <div>
      <div role="group" aria-label="Filter projects" className="mb-10 flex flex-wrap gap-2">
        {tags.map((t) => (
          <button key={t} aria-pressed={tag === t} onClick={() => setTag(t)}
            className={`rounded-full border px-4 py-2 text-[14.5px] font-semibold ${tag === t ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-spec"}`}>
            {t === "all" ? "All work" : tagNames[t]}
          </button>
        ))}
      </div>
      <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {list.map((c) => <CaseCard key={c.slug} c={c} />)}
        <NextProjectCard />
      </div>
      {!list.length && <p className="mt-6 text-slate">No projects in this category yet. Ask us about similar work we have done.</p>}
    </div>
  );
}
