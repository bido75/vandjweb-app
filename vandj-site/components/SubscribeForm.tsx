"use client";
import { useState } from "react";
import { FormError, Honeypot, Input, Select, Success, postJson } from "./FormBits";
import { MarketingConsentFields } from "./MarketingConsentFields";
import { b } from "@/lib/ui";

export function SubscribeForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true); setError(""); setErrors({});
    const { ok, data } = await postJson("/api/marketing/subscribe", {
      ...form,
      fullName: form.fullName,
      smsConsent: form.smsConsent === "on",
      emailConsent: form.emailConsent === "on",
      sourceUrl: window.location.href,
    });
    setBusy(false);
    if (ok) { setDone(true); return; }
    setErrors(data.fields || {});
    setError(data.error || "We could not save your preferences. Please try again.");
  };

  if (done) return (
    <Success title="You’re subscribed">
      <p>Your selected preferences have been saved. For texts, reply <strong>STOP</strong> at any time. You can also use our preference center to unsubscribe from SMS or email.</p>
    </Success>
  );

  return (
    <form onSubmit={submit} noValidate className="relative space-y-5">
      <Honeypot />
      <Input label="Full name" name="fullName" autoComplete="name" optional />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Email address" name="email" type="email" autoComplete="email" optional error={errors.email} />
        <Input label="Mobile phone" name="phone" type="tel" autoComplete="tel" optional error={errors.phone} hint="US or Canadian number, such as (302) 555-0123" />
      </div>
      <Select label="What are you interested in?" name="interestTag" optional defaultValue="">
        <option value="">General updates</option>
        <option>Web design</option><option>Web applications</option><option>Mobile applications</option>
        <option>Hosting</option><option>IT services</option><option>Marketing services</option>
      </Select>
      <MarketingConsentFields error={errors.consent} />
      <FormError message={error} />
      <button className={b("primary")} disabled={busy}>{busy ? "Saving…" : "Save my choices"}</button>
    </form>
  );
}
