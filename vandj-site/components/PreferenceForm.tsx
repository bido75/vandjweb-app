"use client";
import { useState } from "react";
import { FormError, Input, Select, Success, postJson } from "./FormBits";
import { b } from "@/lib/ui";

export function PreferenceForm() {
  const [channel, setChannel] = useState("BOTH");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true); setError(""); setErrors({});
    const { ok, data } = await postJson("/api/marketing/unsubscribe", { ...form, sourceUrl: window.location.href });
    setBusy(false);
    if (ok) { setDone(true); return; }
    setErrors(data.fields || {});
    setError(data.error || "We could not update your preferences. Please try again.");
  };

  if (done) return <Success title="Preferences updated"><p>Your opt-out request has been recorded and applies immediately in our system.</p></Success>;

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Select label="What would you like to stop?" name="channel" value={channel} onChange={(e) => setChannel(e.target.value)} error={errors.channel}>
        <option value="BOTH">SMS and email marketing</option>
        <option value="SMS">SMS marketing only</option>
        <option value="EMAIL">Email marketing only</option>
      </Select>
      {(channel === "EMAIL" || channel === "BOTH") && <Input label="Email address" name="email" type="email" autoComplete="email" required error={errors.email} />}
      {(channel === "SMS" || channel === "BOTH") && <Input label="Mobile phone" name="phone" type="tel" autoComplete="tel" required error={errors.phone} />}
      <p className="text-[13.5px] leading-relaxed text-slate">For SMS, you can also reply <strong>STOP</strong> to any message. Reply <strong>HELP</strong> for assistance.</p>
      <FormError message={error} />
      <button className={b("primary")} disabled={busy}>{busy ? "Updating…" : "Unsubscribe"}</button>
    </form>
  );
}
