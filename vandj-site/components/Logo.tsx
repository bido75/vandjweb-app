import Image from "next/image";
import { site } from "@/lib/site";

// Shows the uploaded logo when `site.logo` is set; otherwise a typographic wordmark.
export function Logo({ dark = false }: { dark?: boolean }) {
  if (site.logo) {
    return <Image src={site.logo.src} alt={site.name} width={site.logo.width} height={site.logo.height} priority className="h-11 w-auto rounded-[3px] md:h-12" />;
  }
  return (
    <span className="flex items-center gap-2.5" aria-label={site.name}>
      <span className={`grid h-9 w-9 place-items-center rounded-lg font-display text-[15px] font-extrabold ${dark ? "bg-signal text-navy" : "bg-navy text-signal"}`}>
        VJ
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-[17px] font-bold tracking-tight ${dark ? "text-white" : "text-ink"}`}>V and J</span>
        <span className={`block text-[12px] ${dark ? "text-white/70" : "text-slate"}`}>Web Design and Hosting</span>
      </span>
    </span>
  );
}
