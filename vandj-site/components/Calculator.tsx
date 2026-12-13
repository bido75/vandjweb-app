"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRateCard } from "@/lib/useRateCard";
import { defaultSelections, estimate, money, type RateCard } from "@/lib/pricing";
import { b } from "@/lib/ui";
import { site } from "@/lib/site";
import { track, getAttribution } from "@/lib/analytics";
import { Icon } from "./Icon";
import { FormError, Honeypot, Input, Success, Textarea, postJson } from "./FormBits";

const STEPS = ["Project type", "Size & complexity", "Features", "Timeline", "Your estimate"];
const TYPE_ICONS: Record<string, string> = {
  staticsite: "layout", marketing: "megaphone", ecommerce: "cart", webapp: "appWindow", mobile: "smartphone",
  custom: "wrench", api: "server", rebrand_static: "refresh", rebrand_webplatform: "refresh", rebrand_mobile: "refresh",
};
const COMPLEXITY_EXAMPLES: Record<string, string> = {
  simple: "A clean site or app with standard layouts and a few features.",
  standard: "Custom design, several integrations, typical business needs.",
  advanced: "Many custom features, user roles, complex data or workflows.",
  enterprise: "Strict compliance, high traffic, or deep integration with existing systems.",
};

type State = { type: string; pages: number; complexity: string; timeline: string; selections: Record<string, boolean> };

function fromUrl(card: RateCard): { state: State | null; step: number } {
  if (typeof window === "undefined") return { state: null, step: 0 };
  const p = new URLSearchParams(window.location.search);
  const type = p.get("type") || "";
  const pt = card.projectTypes.find((x) => x.id === type);
  if (!pt) return { state: null, step: 0 };
  const ids = new Set(card.items.map((i) => i.id));
  const f = p.get("f");
  const selections = f ? Object.fromEntries(f.split(",").filter((id) => ids.has(id)).map((id) => [id, true])) : defaultSelections(card, type);
  const cx = p.get("cx"), tl = p.get("tl");
  return {
    state: {
      type,
      pages: Math.max(1, Math.min(200, parseInt(p.get("pages") || "5", 10) || 5)),
      complexity: card.complexityMultipliers.some((m) => m.id === cx) ? cx! : pt.complexity,
      timeline: card.timelineMultipliers.some((m) => m.id === tl) ? tl! : pt.timeline,
      selections,
    },
    step: Math.max(1, Math.min(STEPS.length - 1, parseInt(p.get("step") || "1", 10) || 1)),
  };
}

export function Calculator() {
  const { card, live } = useRateCard();
  const [step, setStep] = useState(0);
  const [s, setS] = useState<State | null>(null);
  const started = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  // Restore from a shared link or a deep link (e.g. from a service page).
  useEffect(() => {
    const { state, step } = fromUrl(card);
    if (state) { setS(state); setStep(step); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the URL shareable.
  useEffect(() => {
    if (!s) return;
    const p = new URLSearchParams({ type: s.type, cx: s.complexity, tl: s.timeline, step: String(step) });
    const pt = card.projectTypes.find((x) => x.id === s.type);
    if (pt?.pagesBased) p.set("pages", String(s.pages));
    p.set("f", Object.keys(s.selections).filter((k) => s.selections[k]).join(","));
    window.history.replaceState(null, "", `?${p.toString()}`);
  }, [s, step, card]);

  const pt = s ? card.projectTypes.find((x) => x.id === s.type) : undefined;
  const est = useMemo(() => (s ? estimate({ projectTypeId: s.type, complexity: s.complexity, timeline: s.timeline, pagesCount: s.pages, selections: s.selections }, card) : null), [s, card]);

  const go = (n: number) => {
    setStep(n);
    track(`calculator_step_${n + 1}`, { type: s?.type ?? "" });
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const pickType = (id: string) => {
    const t = card.projectTypes.find((x) => x.id === id)!;
    if (!started.current) { started.current = true; track("calculator_started", { from: "calculator", type: id }); }
    setS({ type: id, pages: s?.pages ?? 5, complexity: t.complexity, timeline: t.timeline, selections: defaultSelections(card, id) });
    go(1);
  };
  const toggle = (id: string) => setS((v) => v && { ...v, selections: { ...v.selections, [id]: !v.selections[id] } });

  return (
    <div ref={top} className="scroll-mt-24">
      <ol className="no-print mb-8 grid grid-cols-5 gap-2" aria-label="Calculator progress">
        {STEPS.map((label, i) => {
          const done = i < step, current = i === step, reachable = i === 0 || (!!s && i <= Math.max(step, 3));
          return (
            <li key={label}>
              <button
                type="button" disabled={!reachable} onClick={() => reachable && go(i)} aria-current={current ? "step" : undefined}
                className="group w-full text-left disabled:cursor-default"
              >
                <span className={`block h-1.5 rounded-full ${current ? "bg-spec" : done ? "bg-spec/50" : "bg-line"}`} />
                <span className={`mt-2 hidden text-[13px] sm:block ${current ? "font-semibold text-ink" : "text-slate group-enabled:group-hover:text-spec"}`}>
                  {i + 1}. {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="no-print -mt-4 mb-6 text-sm text-slate sm:hidden">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {step === 0 && (
            <section aria-labelledby="h-type">
              <h2 id="h-type" className="font-display text-[26px] font-bold text-ink">What are you building?</h2>
              <p className="mt-2 text-slate">Pick the closest match. You can fine-tune everything in the next steps.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {card.projectTypes.map((t) => (
                  <button key={t.id} type="button" onClick={() => pickType(t.id)}
                    className={`flex gap-4 rounded-xl border bg-white p-5 text-left transition-colors hover:border-spec ${s?.type === t.id ? "border-spec ring-2 ring-spec/20" : "border-line"}`}>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-spec-soft text-spec"><Icon name={TYPE_ICONS[t.id] ?? "layout"} /></span>
                    <span>
                      <span className="block font-semibold text-ink">{t.name}</span>
                      <span className="mt-1 block text-[14px] leading-snug text-slate">{t.description}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 1 && s && pt && (
            <section aria-labelledby="h-size" className="space-y-8">
              <div>
                <h2 id="h-size" className="font-display text-[26px] font-bold text-ink">Size and complexity</h2>
                <p className="mt-2 text-slate">For a {pt.name.toLowerCase()}. Complexity reflects how much custom logic and integration the project needs.</p>
              </div>
              {pt.pagesBased && (
                <div className="rounded-xl border border-line bg-white p-5">
                  <label htmlFor="pages" className="flex items-baseline justify-between font-semibold text-ink">
                    How many pages? <span className="font-display text-[26px] text-spec">{s.pages}</span>
                  </label>
                  <input id="pages" type="range" min={1} max={40} value={Math.min(40, s.pages)} onChange={(e) => setS({ ...s, pages: +e.target.value })} className="mt-3 w-full accent-[#16707B]" />
                  <p className="mt-2 text-[13.5px] text-slate">Typical small business sites have 4 to 8 pages: Home, About, Services, Contact, and a few more.</p>
                </div>
              )}
              <fieldset>
                <legend className="mb-3 font-semibold text-ink">Complexity</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {card.complexityMultipliers.map((m) => (
                    <label key={m.id} className={`cursor-pointer rounded-xl border bg-white p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-spec ${s.complexity === m.id ? "border-spec ring-2 ring-spec/20" : "border-line hover:border-spec"}`}>
                      <input type="radio" name="complexity" className="sr-only" checked={s.complexity === m.id} onChange={() => setS({ ...s, complexity: m.id })} />
                      <span className="flex items-center justify-between font-semibold text-ink">
                        {m.name}{pt.complexity === m.id && <span className="rounded-full bg-spec-soft px-2 py-0.5 text-[12px] font-semibold text-spec">Typical</span>}
                      </span>
                      <span className="mt-1 block text-[14px] leading-snug text-slate">{COMPLEXITY_EXAMPLES[m.id] ?? m.blurb}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Nav back={() => go(0)} next={() => go(2)} nextLabel="Choose features" />
            </section>
          )}

          {step === 2 && s && (
            <section aria-labelledby="h-feat">
              <h2 id="h-feat" className="font-display text-[26px] font-bold text-ink">Choose your features</h2>
              <p className="mt-2 text-slate">We have ticked what projects like yours usually include. Add or remove anything.</p>
              <div className="mt-6 space-y-4">
                {card.phases.map((ph) => {
                  const items = card.items.filter((i) => i.phaseId === ph.id);
                  if (!items.length) return null;
                  const n = items.filter((i) => s.selections[i.id]).length;
                  return (
                    <details key={ph.id} open={n > 0} className="group rounded-xl border border-line bg-white">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4">
                        <span>
                          <span className="block font-semibold text-ink">{ph.name}</span>
                          <span className="block text-[13.5px] text-slate">{ph.blurb}</span>
                        </span>
                        <span className="flex items-center gap-3 text-[13px] text-slate">
                          {n} selected <Icon name="chevronDown" className="h-4 w-4 transition-transform group-open:rotate-180" />
                        </span>
                      </summary>
                      <ul className="divide-y divide-line border-t border-line">
                        {items.map((i) => (
                          <li key={i.id}>
                            <label className="flex cursor-pointer items-start gap-3 px-5 py-3.5 hover:bg-paper">
                              <input type="checkbox" checked={!!s.selections[i.id]} onChange={() => toggle(i.id)} className="mt-1 h-4 w-4 shrink-0 accent-[#16707B]" />
                              <span className="flex-1">
                                <span className="block text-[15px] font-medium text-ink">{i.name}</span>
                                <span className="block text-[13.5px] leading-snug text-slate">{i.explanation}</span>
                              </span>
                              <span className="whitespace-nowrap text-[14px] font-semibold text-ink">
                                {money(i.fixedPrice)}{i.perPage && <span className="font-normal text-slate"> / page</span>}
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
              </div>
              <div className="mt-8"><Nav back={() => go(1)} next={() => go(3)} nextLabel="Pick a timeline" disabled={!est?.selectedCount} /></div>
              {!est?.selectedCount && <p className="mt-3 text-sm text-danger">Select at least one feature to continue.</p>}
            </section>
          )}

          {step === 3 && s && (
            <section aria-labelledby="h-time" className="space-y-6">
              <div>
                <h2 id="h-time" className="font-display text-[26px] font-bold text-ink">When do you need it?</h2>
                <p className="mt-2 text-slate">Faster timelines mean reprioritizing other work, so they cost more.</p>
              </div>
              <fieldset className="grid gap-3 sm:grid-cols-3">
                <legend className="sr-only">Timeline</legend>
                {card.timelineMultipliers.map((m) => (
                  <label key={m.id} className={`cursor-pointer rounded-xl border bg-white p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-spec ${s.timeline === m.id ? "border-spec ring-2 ring-spec/20" : "border-line hover:border-spec"}`}>
                    <input type="radio" name="timeline" className="sr-only" checked={s.timeline === m.id} onChange={() => setS({ ...s, timeline: m.id })} />
                    <span className="block font-semibold text-ink">{m.name}</span>
                    <span className="mt-1 block text-[14px] leading-snug text-slate">{m.blurb}</span>
                    {m.multiplier > 1 && <span className="mt-2 block text-[13px] font-semibold text-spec">+{Math.round((m.multiplier - 1) * 100)}%</span>}
                  </label>
                ))}
              </fieldset>
              <Nav back={() => go(2)} next={() => go(4)} nextLabel="See my estimate" />
            </section>
          )}

          {step === 4 && s && est && pt && (
            <Result card={card} s={s} est={est} ptName={pt.name} onEdit={() => go(2)} />
          )}
        </div>

        {/* Live estimate panel */}
        <aside className="no-print lg:sticky lg:top-24 lg:self-start" aria-live="polite">
          <div className="blueprint rounded-2xl bg-navy p-6 text-white shadow-sheet">
            <p className="text-[14px] text-white/65">{pt ? pt.name : "Your project"}</p>
            <p className="mt-1 font-display text-[26px] font-extrabold leading-tight tracking-tight xl:text-[28px]">
              {est && est.selectedCount ? `${money(est.low)} – ${money(est.high)}` : "Pick a project type"}
            </p>
            {est && est.selectedCount > 0 && (
              <>
                <p className="mt-1 text-[13.5px] text-white/65">Estimated range · {card.depositPct}% deposit to start: {money(est.deposit)}</p>
                <dl className="mt-5 space-y-2 border-t border-dashed border-white/20 pt-4 text-[14px]">
                  {est.phaseDisplay.map((p) => (
                    <div key={p.id} className="flex justify-between gap-4">
                      <dt className="text-white/75">{p.name}</dt><dd className="font-semibold">{money(p.amount)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 border-t border-dashed border-white/20 pt-3 text-[13px] text-white/60">
                  {est.selectedCount} features · {est.complexityName} complexity · {est.timelineName} timeline{pt?.pagesBased ? ` · ${est.pages} pages` : ""}
                </p>
              </>
            )}
          </div>
          <p className="mt-3 px-1 text-[12.5px] leading-snug text-slate" data-rate-card={live ? "live" : "snapshot"}>
            Estimates use our current rate card. Final pricing is confirmed after a free consultation.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Nav({ back, next, nextLabel, disabled }: { back: () => void; next: () => void; nextLabel: string; disabled?: boolean }) {
  return (
    <div className="no-print flex items-center justify-between gap-3">
      <button type="button" onClick={back} className={b("ghost")}><Icon name="arrowLeft" className="h-4 w-4" /> Back</button>
      <button type="button" onClick={next} disabled={disabled} className={b("blue")}>{nextLabel}</button>
    </div>
  );
}

function Result({ card, s, est, ptName, onEdit }: { card: RateCard; s: State; est: NonNullable<ReturnType<typeof estimate>>; ptName: string; onEdit: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const lines = est.phases.flatMap((p) => p.items.map((i) => `${p.name}: ${i.name}`));
    setBusy(true); setError(""); setErrors({});
    const { ok, data } = await postJson("/api/lead", {
      kind: "calculator",
      name: f.name, email: f.email, phone: f.phone, company: f.company, website: f.website,
      projectName: f.projectName, projectTypeId: s.type, pagesCount: s.pages, timeline: s.timeline,
      description: `Price calculator estimate: ${money(est.low)} – ${money(est.high)} for a ${ptName.toLowerCase()} (${est.selectedCount} features, ${est.complexityName.toLowerCase()} complexity, ${est.timelineName.toLowerCase()} timeline).` + (f.notes ? `\n\nNotes from client:\n${f.notes}` : ""),
      estimate: { projectTypeId: s.type, complexity: s.complexity, timeline: s.timeline, pagesCount: s.pages, selections: s.selections, low: est.low, high: est.high, lines },
      attribution: getAttribution(),
    });
    setBusy(false);
    if (ok) { setDone(true); track("calculator_lead_submitted", { type: s.type, low: est.low, high: est.high }); return; }
    setErrors(data.fields || {});
    setError(data.error || `Something went wrong. Call ${site.phoneDisplay} and we will help.`);
  };

  return (
    <section aria-labelledby="h-result" className="space-y-8">
      <div className="rounded-2xl border border-line bg-white p-6 md:p-8">
        <p className="text-[14px] text-slate">Estimated investment for your {ptName.toLowerCase()}</p>
        <h2 id="h-result" className="mt-1 font-display text-[34px] font-extrabold tracking-tight text-ink md:text-[44px]">
          {money(est.low)} – {money(est.high)}
        </h2>
        <p className="mt-2 text-[15px] text-slate">
          Most likely around {money(est.total)}. A {card.depositPct}% deposit ({money(est.deposit)}) starts the project, with the balance due at launch.
        </p>
        <div className="mt-6 divide-y divide-line border-t border-line">
          {est.phases.map((p) => (
            <details key={p.id} className="group py-3">
              <summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold text-ink">
                <span className="flex items-center gap-2"><Icon name="chevronDown" className="h-4 w-4 text-slate transition-transform group-open:rotate-180" />{p.name}</span>
                <span className="text-[14px] font-normal text-slate">{p.items.length} item{p.items.length > 1 ? "s" : ""}</span>
              </summary>
              <ul className="mt-2 space-y-1.5 pl-6 text-[14.5px] text-slate">
                {p.items.map((i) => <li key={i.id}>{i.name}{i.perPage ? ` (${est.pages} pages)` : ""}</li>)}
              </ul>
            </details>
          ))}
        </div>
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onEdit} className={b("ghost")}>Change features</button>
          <button type="button" onClick={() => { track("calculator_print"); window.print(); }} className={b("ghost")}><Icon name="printer" className="h-4 w-4" /> Save as PDF</button>
        </div>
        <p className="mt-6 rounded-lg bg-paper p-4 text-[13.5px] leading-relaxed text-slate">
          This is an estimate to help you plan, not a binding quote. We confirm a fixed, itemized price after a short, free consultation about your project.
        </p>
      </div>

      <div className="no-print">
        {done ? (
          <Success title="Your estimate is on its way to our team">
            <p>We will review it and reply within one business day with questions or a detailed quote. A copy has been sent to your email.</p>
            <p className="mt-2">Want to talk now? Call <a href={site.phoneHref} className="font-semibold text-spec">{site.phoneDisplay}</a>.</p>
          </Success>
        ) : (
          <form onSubmit={submit} noValidate className="relative space-y-5 rounded-2xl border border-line bg-white p-6 md:p-8">
            <div>
              <h3 className="font-display text-[22px] font-bold text-ink">Get your detailed quote</h3>
              <p className="mt-1 text-[15px] text-slate">Send this estimate to our team. We will turn it into a fixed, itemized quote, free and with no obligation.</p>
            </div>
            <Honeypot />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Your name" name="name" autoComplete="name" required error={errors.name} />
              <Input label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
              <Input label="Phone" name="phone" type="tel" autoComplete="tel" optional />
              <Input label="Company" name="company" autoComplete="organization" optional />
            </div>
            <Input label="Project name" name="projectName" defaultValue={`${ptName} project`} required error={errors.projectName} hint="A short name we can use to refer to it." />
            <Textarea label="Anything else we should know?" name="notes" optional rows={4} placeholder="Examples of sites you like, deadlines, systems to connect to…" />
            <FormError message={error} />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button disabled={busy} className={b("primary")}>{busy ? "Sending…" : "Send me my detailed quote"}</button>
              <span className="text-[14px] text-slate">Rather talk? <a href={site.phoneHref} className="font-semibold text-spec">Call {site.phoneDisplay}</a></span>
            </div>
            <p className="text-[12.5px] text-slate">By sending, you agree to be contacted about your project. See our <Link href="/privacy" className="underline">privacy policy</Link>.</p>
          </form>
        )}
      </div>
    </section>
  );
}
