"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { emailDisclosure } from "@/lib/marketing";
import { FormError, Honeypot, Input, postJson } from "./FormBits";
import { b } from "@/lib/ui";

const STORAGE_KEY = "vj-marketing-popup-v1";
const DISMISS_DAYS = 30;

type PopupState = { action: "dismissed" | "subscribed"; at: number };

function shouldWait(state: PopupState | null) {
  if (!state) return false;
  const days = state.action === "subscribed" ? 365 : DISMISS_DAYS;
  return Date.now() - state.at < days * 86_400_000;
}
export function MarketingPopup() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [consentError, setConsentError] = useState("");

  useEffect(() => {
    if (pathname === "/subscribe" || pathname === "/preferences") return;
    let saved: PopupState | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as PopupState | null;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    const forced = new URL(window.location.href).searchParams.get("marketingPopup") === "1";
    if (!forced && shouldWait(saved)) return;
    const timer = window.setTimeout(() => {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
        window.requestAnimationFrame(() => titleRef.current?.focus());
      }
    }, forced ? 0 : 10_000);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const remember = (action: PopupState["action"]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ action, at: Date.now() } satisfies PopupState));
  };

  const dismiss = () => {
    if (!done) remember("dismissed");
    dialogRef.current?.close();
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError("");
    setEmailError("");
    setConsentError("");
    const { ok, data } = await postJson("/api/marketing/subscribe", {
      ...form,
      source: "website-subscribe-popup",
      emailConsent: form.emailConsent === "on",
      smsConsent: false,
      sourceUrl: window.location.href,
    });
    setBusy(false);
    if (ok) {
      remember("subscribed");
      setDone(true);
      return;
    }
    setEmailError(data.fields?.email || "");
    setConsentError(data.fields?.consent || "");
    setError(data.error || "We could not save your preference. Please try again.");
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="marketing-popup-title"
      aria-describedby="marketing-popup-description"
      onCancel={() => remember("dismissed")}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(92vw,34rem)] overflow-y-auto rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy/70"
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close mailing list signup"
          className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-line text-xl text-slate hover:bg-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spec"
        >
          <span aria-hidden="true">×</span>
        </button>
        <p className="pr-12 text-[13px] font-bold uppercase tracking-[0.14em] text-spec">Useful updates, no pressure</p>
        <h2 id="marketing-popup-title" ref={titleRef} tabIndex={-1} className="mt-2 pr-12 font-display text-2xl font-bold leading-tight sm:text-3xl">
          Get practical web and hosting tips
        </h2>
        <p id="marketing-popup-description" className="mt-3 text-[15px] leading-relaxed text-slate">
          Join our email list for service news, practical guides, and occasional offers. You can unsubscribe whenever you want.
        </p>

        {done ? (
          <div role="status" className="mt-6 rounded-xl border border-ok/30 bg-ok-soft p-5">
            <p className="font-display text-xl font-bold text-ink">You’re subscribed</p>
            <p className="mt-2 text-[14px] leading-relaxed text-slate">Your email preference has been saved. Every marketing email will include an unsubscribe link.</p>
            <button type="button" onClick={dismiss} className={b("primary", "mt-4")}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="relative mt-6 space-y-4">
            <Honeypot />
            <Input label="Email address" name="email" type="email" autoComplete="email" required error={emailError} />
            <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink">
              <input
                type="checkbox"
                name="emailConsent"
                required
                aria-describedby={consentError ? "popup-consent-error" : undefined}
                className="mt-1 h-5 w-5 shrink-0 accent-[#16707B]"
              />
              <span>{emailDisclosure} <Link href="/privacy" className="font-semibold text-spec underline">Privacy Policy</Link>.</span>
            </label>
            {consentError && <p id="popup-consent-error" className="text-[13px] font-medium text-danger">{consentError}</p>}
            <FormError message={error} />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button type="submit" className={b("primary")} disabled={busy}>{busy ? "Saving…" : "Subscribe by email"}</button>
              <button type="button" onClick={dismiss} className={b("ghost")}>Not now</button>
            </div>
          </form>
        )}

        <p className="mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-slate">
          Want text updates too? Choose email, SMS, or both on the <Link href="/subscribe" className="font-semibold text-spec underline">full signup page</Link>. Already subscribed? <Link href="/preferences" className="font-semibold text-spec underline">Manage or opt out</Link>.
        </p>
      </div>
    </dialog>
  );
}
