import Link from "next/link";
import { site } from "@/lib/site";
import { Icon } from "./Icon";

export function AnnouncementBar() {
  const a = site.announcement;
  if (!a.enabled) return null;
  return (
    <div className="bg-navy text-white">
      <p className="container py-2 text-center text-[13.5px]">
        {a.text}{" "}
        <Link href={a.href} className="font-semibold text-signal underline-offset-2 hover:underline">{a.linkText}</Link>
      </p>
    </div>
  );
}

// Persistent Call / Quote bar on phones.
export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-line bg-white p-2.5 shadow-[0_-8px_24px_-12px_rgba(12,42,48,.25)] md:hidden">
      <a href={site.phoneHref} className="flex min-h-[48px] items-center justify-center gap-2 rounded-full py-3 font-semibold text-ink">
        <Icon name="phone" className="h-4 w-4" /> Call us
      </a>
      <Link href="/get-a-quote" className="flex min-h-[48px] items-center justify-center rounded-full bg-spec py-3 font-semibold text-white">Get a quote</Link>
    </div>
  );
}
