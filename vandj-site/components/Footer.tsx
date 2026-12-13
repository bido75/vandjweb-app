import Link from "next/link";
import { Logo } from "./Logo";
import { categories, servicesIn } from "@/content/services";
import { legalDocs } from "@/content/legal";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed">{site.tagline}</p>
          <address className="mt-5 space-y-1.5 text-[14.5px] not-italic">
            <p>{site.city}, {site.regionName}</p>
            <p><a href={site.phoneHref} className="font-semibold text-white hover:text-signal">{site.phoneDisplay}</a></p>
            <p><a href={`mailto:${site.email}`} className="hover:text-signal">{site.email}</a></p>
          </address>
          {site.social.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[14px]">
              {site.social.map((s) => <li key={s.name}><a href={s.href} rel="noopener me" className="underline-offset-2 hover:text-signal hover:underline">{s.name}</a></li>)}
            </ul>
          )}
        </div>
        {categories.map((c) => (
          <div key={c.id}>
            <p className="font-display font-bold text-white">{c.name}</p>
            <ul className="mt-3 space-y-2 text-[14px]">
              {servicesIn(c.id).map((s) => (
                <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-signal">{s.navTitle}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-4 py-6 text-[13.5px] md:flex-row md:items-center md:justify-between">
          <nav aria-label="Company" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/about" className="hover:text-signal">About</Link>
            <Link href="/portfolio" className="hover:text-signal">Portfolio</Link>
            <Link href="/pricing-calculator" className="hover:text-signal">Price calculator</Link>
            <Link href="/blog" className="hover:text-signal">Blog</Link>
            <Link href="/my-quotes" className="hover:text-signal">Find my quotes</Link>
            <a href={site.hostingStoreUrl} rel="noopener" className="hover:text-signal">Hosting client login</a>
            <Link href="/service-areas/elkton-md" className="hover:text-signal">Elkton, MD</Link>
          </nav>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            {legalDocs.map((d) => <Link key={d.slug} href={`/${d.slug}`} className="hover:text-signal">{d.title}</Link>)}
            <Link href="/subscribe" className="hover:text-signal">Marketing updates</Link>
            <Link href="/preferences" className="hover:text-signal">Communication preferences</Link>
          </nav>
        </div>
        <p className="container pb-24 text-[13px] text-white/55 md:pb-8">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
