"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

// Embeds a page of the quote platform and resizes it to fit (it posts its height to us).
export function PortalEmbed({ path, title }: { path: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(700);
  const origin = new URL(site.quotePortalUrl).origin;
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== origin) return;
      if (e.data?.type === "vj-quote-height" && typeof e.data.height === "number") setHeight(Math.max(400, e.data.height));
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [origin]);
  return (
    <iframe ref={ref} src={`${site.quotePortalUrl}${path}${path.includes("?") ? "&" : "?"}embed=1`} title={title}
      style={{ height }} className="w-full rounded-2xl border border-line bg-white" loading="lazy" />
  );
}
