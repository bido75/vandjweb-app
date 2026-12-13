"use client";
import { plansIn, type HostingGroupId, type HostingPlan } from "@/content/hosting";
import { b } from "@/lib/ui";
import { track } from "@/lib/analytics";
import { Icon } from "./Icon";

const usd = (n: number) => `$${n.toFixed(2)}`;

// Plan cards for one hosting group. Ordering happens on the V and J hosting store (vandjwebdesign.net).
export function HostingPlans({ group = "shared" }: { group?: HostingGroupId }) {
  const plans = plansIn(group);
  const cols = plans.length >= 4 ? "md:grid-cols-2 xl:grid-cols-4" : plans.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3";
  return (
    <div className={`grid gap-5 ${cols}`}>
      {plans.map((p) => <PlanCard key={p.id} p={p} />)}
    </div>
  );
}

function PlanCard({ p }: { p: HostingPlan }) {
  const featured = Boolean(p.badge);
  return (
    <div className={`relative flex min-w-0 flex-col rounded-2xl border bg-white p-6 ${featured ? "border-spec shadow-lift" : "border-line"}`}>
      {p.badge && <span className="absolute -top-3 left-6 rounded-full bg-signal px-3 py-1 text-[12.5px] font-bold text-navy">{p.badge}</span>}
      <h3 className="font-display text-[22px] font-bold text-ink">{p.name}</h3>
      <p className="mt-1 min-h-[44px] text-[14.5px] text-slate">{p.tagline}</p>
      <p className="mt-4">
        <span className="font-display text-[36px] font-extrabold tracking-tight text-ink">{usd(p.monthly)}</span>
        <span className="text-slate"> /month</span>
      </p>
      <p className="min-h-[20px] text-[13px] text-slate">{p.yearly ? `${usd(p.yearly)} total per year` : ""}</p>
      {p.specs && (
        <dl className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-paper p-3 text-[13.5px]">
          {p.specs.map((s) => (
            <div key={s.label}><dt className="text-slate">{s.label}</dt><dd className="font-semibold text-ink">{s.value}</dd></div>
          ))}
        </dl>
      )}
      <ul className="mt-4 flex-1 space-y-2 text-[14.5px]">
        {p.highlights.map((h) => (
          <li key={h} className="flex gap-2.5"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />{h}</li>
        ))}
      </ul>
      <a href={p.orderUrl} rel="noopener" onClick={() => track("hosting_order_click", { plan: p.id, group: p.group })}
        className={b(featured ? "primary" : "blue", "mt-6 w-full")}>
        {p.freeTrial ? "Start 30-day free trial" : "Order now"}
      </a>
      {p.detailsUrl ? (
        <a href={p.detailsUrl} rel="noopener" className="mt-3 text-center text-[13.5px] font-semibold text-spec hover:underline">
          Full plan details
        </a>
      ) : (
        <span aria-hidden="true" className="mt-3 block h-5" />
      )}
    </div>
  );
}
