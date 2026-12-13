"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRateCard } from "@/lib/useRateCard";
import { defaultSelections, estimate, money } from "@/lib/pricing";
import { b } from "@/lib/ui";
import { track } from "@/lib/analytics";

// The home page's signature element: a live "project spec" sheet that prices a project as you pick it.
const QUICK = [
  { id: "staticsite", label: "Small business site" },
  { id: "marketing", label: "Marketing website" },
  { id: "ecommerce", label: "Online store" },
  { id: "webapp", label: "Web app or SaaS" },
  { id: "mobile", label: "Mobile app" },
  { id: "rebrand_static", label: "Redesign" },
];

export function HeroEstimator() {
  const { card } = useRateCard();
  const [type, setType] = useState("ecommerce");
  const [pages, setPages] = useState(5);
  const pt = card.projectTypes.find((p) => p.id === type);

  const est = useMemo(() => {
    if (!pt) return null;
    return estimate({ projectTypeId: type, complexity: pt.complexity, timeline: pt.timeline, pagesCount: pages, selections: defaultSelections(card, type) }, card);
  }, [card, type, pages, pt]);

  const href = `/pricing-calculator?type=${type}${pt?.pagesBased ? `&pages=${pages}` : ""}&step=2`;

  return (
    <div className="relative min-w-0 rounded-[28px] bg-white p-6 text-ink shadow-sheet md:p-8">
      <div className="flex items-baseline justify-between border-b border-dashed border-line pb-4">
        <p className="font-display text-[20px] font-bold">Project spec</p>
        <p className="text-[13px] text-slate">Live estimate</p>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-3 text-[14px] font-semibold text-ink">What are you building?</legend>
        <div className="grid grid-cols-2 gap-2">
          {QUICK.filter((q) => card.projectTypes.some((p) => p.id === q.id)).map((q) => (
            <label key={q.id} className={`flex min-h-[46px] cursor-pointer items-center rounded-xl border px-3.5 text-[14px] font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-spec ${type === q.id ? "border-spec bg-spec-soft text-ink" : "border-line text-slate hover:border-ink/40"}`}>
              <input type="radio" name="hero-type" value={q.id} checked={type === q.id} onChange={() => { setType(q.id); track("hero_estimator_change", { type: q.id }); }} className="sr-only" />
              {q.label}
            </label>
          ))}
        </div>
      </fieldset>

      {pt?.pagesBased && (
        <div className="mt-5">
          <label htmlFor="hero-pages" className="flex justify-between text-[14px] font-semibold">
            <span>Number of pages</span><span>{pages}</span>
          </label>
          <input id="hero-pages" type="range" min={1} max={30} value={pages} onChange={(e) => setPages(+e.target.value)} className="mt-2 w-full accent-[#16707B]" />
        </div>
      )}

      {/* Dimension line: the estimate is "measured" between two ticks, like a drawing annotation. */}
      <div className="mt-6" aria-live="polite">
        <p className="text-[13px] text-slate">Estimated investment</p>
        <div className="mt-2 flex items-center gap-3">
          <span className="h-6 w-[1.5px] shrink-0 bg-signal-dark" /><span className="h-[1.5px] min-w-3 flex-1 bg-signal-dark" />
          <span className="whitespace-nowrap font-display text-[26px] font-extrabold tracking-tight sm:text-[32px] xl:text-[36px]">
            {est ? `${money(est.low)} – ${money(est.high)}` : "—"}
          </span>
          <span className="h-[1.5px] min-w-3 flex-1 bg-signal-dark" /><span className="h-6 w-[1.5px] shrink-0 bg-signal-dark" />
        </div>
        <p className="mt-2 text-[13px] leading-snug text-slate">
          {est ? `${est.selectedCount} typical features, ${est.complexityName.toLowerCase()} complexity. ` : ""}Calculated from our real rate card.
        </p>
      </div>

      <Link href={href} onClick={() => track("calculator_started", { from: "hero", type })} className={b("blue", "mt-6 w-full")}>
        Customize this estimate
      </Link>
    </div>
  );
}
