"use client";
import Link from "next/link";
import { useState } from "react";
import { useRateCard } from "@/lib/useRateCard";
import { getAttribution, track } from "@/lib/analytics";
import { b } from "@/lib/ui";
import { site } from "@/lib/site";
import { FormError, Honeypot, Input, Select, Success, Textarea, postJson } from "./FormBits";
import { MarketingConsentFields } from "./MarketingConsentFields";

export function QuoteRequestForm({ defaultType = "" }: { defaultType?: string }) {
  const { card } = useRateCard();
  const [type, setType] = useState(defaultType);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [marketingSaved, setMarketingSaved] = useState(true);
  const pt = card.projectTypes.find((p) => p.id === type);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setError(""); setErrors({});
    const { ok, data } = await postJson("/api/lead", { kind: "quote", ...f, projectTypeId: f.projectTypeId || "other", sourceUrl: window.location.href, attribution: getAttribution() });
    setBusy(false);
    if (ok) { setMarketingSaved(data.marketingSaved !== false); setDone(true); track("quote_request_submitted", { type: f.projectTypeId || "other" }); return; }
    setErrors(data.fields || {});
    setError(data.error || `Something went wrong. Call ${site.phoneDisplay} and we will help.`);
  };

  if (done) {
    return (
      <Success title="Request received">
        <p>Thanks! We will review your project and reply within one business day. A confirmation has been sent to your email.</p>
        <p className="mt-2">Once your quote is ready, you can view it any time on <Link href="/my-quotes" className="font-semibold text-spec">Find my quotes</Link>.</p>
        {!marketingSaved && <p className="mt-2 font-semibold">Your quote request was sent, but we could not save the optional marketing choices. You will not receive marketing until you opt in again.</p>}
      </Success>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="relative space-y-5">
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Your name" name="name" autoComplete="name" required error={errors.name} />
        <Input label="Company or organization" name="company" autoComplete="organization" optional />
        <Input label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <Input label="Phone" name="phone" type="tel" autoComplete="tel" optional />
      </div>
      <Input label="Project name" name="projectName" required error={errors.projectName} placeholder="e.g. New bakery website" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Project type" name="projectTypeId" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Not sure yet</option>
          {card.projectTypes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Timeline" name="timeline" defaultValue="standard">
          {card.timelineMultipliers.map((t) => <option key={t.id} value={t.id}>{t.name}: {t.blurb}</option>)}
        </Select>
      </div>
      {pt?.pagesBased && <Input label="About how many pages?" name="pagesCount" type="number" min={1} max={500} defaultValue={5} />}
      <Textarea label="Tell us about your project" name="description" required error={errors.description}
        placeholder="What should it do? Who is it for? Any sites you like, features you need or deadlines?" />
      <MarketingConsentFields error={errors.consent} />
      <FormError message={error} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button disabled={busy} className={b("primary")}>{busy ? "Sending…" : "Request my free quote"}</button>
        <span className="text-[14px] text-slate">Want a number first? <Link href="/pricing-calculator" className="font-semibold text-spec">Try the price calculator</Link></span>
      </div>
    </form>
  );
}
