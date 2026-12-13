"use client";
import Script from "next/script";
import Link from "next/link";
import { useEffect, useState } from "react";
import { b } from "@/lib/ui";
import { captureAttribution, track } from "@/lib/analytics";

const GA = process.env.NEXT_PUBLIC_GA_ID;
const PLAUSIBLE = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const CONSENT = "vj_consent";

export function Analytics() {
  const [consent, setConsent] = useState<"granted" | "denied" | null>("denied");

  useEffect(() => {
    captureAttribution();
    try { setConsent((localStorage.getItem(CONSENT) as "granted" | "denied" | null) ?? null); } catch { setConsent(null); }
    // Track phone and email clicks anywhere on the site.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      const href = a?.getAttribute("href") || "";
      if (href.startsWith("tel:")) track("click_to_call", { location: window.location.pathname });
      else if (href.startsWith("mailto:")) track("click_email", { location: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const decide = (v: "granted" | "denied") => {
    try { localStorage.setItem(CONSENT, v); } catch { /* ignore */ }
    setConsent(v);
  };
  const needsBanner = Boolean(GA || PLAUSIBLE) && consent === null;

  return (
    <>
      {consent === "granted" && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA}');`}</Script>
        </>
      )}
      {consent === "granted" && PLAUSIBLE && (
        <Script src="https://plausible.io/js/script.js" data-domain={PLAUSIBLE} strategy="afterInteractive" />
      )}
      {needsBanner && (
        <div role="dialog" aria-label="Cookie choices" className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-xl rounded-xl border border-line bg-white p-4 shadow-lift md:bottom-4">
          <p className="text-sm text-ink">
            We use analytics cookies to see which pages help visitors most. Nothing is sold or shared for advertising.{" "}
            <Link href="/privacy" className="font-semibold text-spec underline">Privacy policy</Link>
          </p>
          <div className="mt-3 flex gap-2">
            <button className={b("blue", "px-4 py-2.5 text-sm")} onClick={() => decide("granted")}>Accept analytics</button>
            <button className={b("ghost", "px-4 py-2.5 text-sm")} onClick={() => decide("denied")}>Essential only</button>
          </div>
        </div>
      )}
    </>
  );
}
