"use client";
import { useState } from "react";
import { services } from "@/content/services";
import { getAttribution, track } from "@/lib/analytics";
import { b } from "@/lib/ui";
import { site } from "@/lib/site";
import { FormError, Honeypot, Input, Select, Success, Textarea, postJson } from "./FormBits";
import { MarketingConsentFields } from "./MarketingConsentFields";

const BUDGETS = ["Under $2,500", "$2,500 – $5,000", "$5,000 – $15,000", "$15,000 – $50,000", "$50,000+", "Not sure yet"];

export function ContactForm({ defaultService = "", defaultMessage = "", compact = false, heading }: { defaultService?: string; defaultMessage?: string; compact?: boolean; heading?: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [marketingSaved, setMarketingSaved] = useState(true);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setError(""); setErrors({});
    const { ok, data } = await postJson("/api/contact", { ...f, sourceUrl: window.location.href, attribution: getAttribution() });
    setBusy(false);
    if (ok) { setMarketingSaved(data.marketingSaved !== false); setDone(true); track("contact_submitted", { service: f.service || "general" }); return; }
    setErrors(data.fields || {});
    setError(data.error || `Something went wrong. Call ${site.phoneDisplay} and we will help.`);
  };

  if (done) return <Success title="Message sent"><p>Thanks for getting in touch. We will reply within one business day.</p>{!marketingSaved && <p className="mt-2 font-semibold">Your message was sent, but we could not save the optional marketing choices. You will not receive marketing until you opt in again.</p>}</Success>;

  return (
    <form onSubmit={submit} noValidate className="relative space-y-5">
      {heading && <h3 className="font-display text-[22px] font-bold text-ink">{heading}</h3>}
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Your name" name="name" autoComplete="name" required error={errors.name} />
        <Input label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
        <Input label="Phone" name="phone" type="tel" autoComplete="tel" optional error={errors.phone} />
        {!compact && <Input label="Company" name="company" autoComplete="organization" optional />}
        <Select label="What can we help with?" name="service" defaultValue={defaultService}>
          <option value="">General question</option>
          {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
        </Select>
        {!compact && (
          <Select label="Budget" name="budget" optional defaultValue="">
            <option value="">Prefer not to say</option>
            {BUDGETS.map((x) => <option key={x}>{x}</option>)}
          </Select>
        )}
      </div>
      <Textarea label="Message" name="message" required error={errors.message} rows={compact ? 4 : 5} defaultValue={defaultMessage} />
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">How should we reach you?</legend>
        <div className="flex gap-5 text-[15px]">
          <label className="flex items-center gap-2"><input type="radio" name="preferred" value="email" defaultChecked className="accent-[#16707B]" /> Email</label>
          <label className="flex items-center gap-2"><input type="radio" name="preferred" value="phone" className="accent-[#16707B]" /> Phone call</label>
        </div>
      </fieldset>
      <MarketingConsentFields error={errors.consent} />
      <FormError message={error} />
      <button disabled={busy} className={b("primary")}>{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
