import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";
import type { Service } from "@/content/services";
import type { CaseStudy } from "@/content/portfolio";
import { tagNames } from "@/content/portfolio";
import { BookingButton } from "./BookingButton";

export function PageHero({ title, sub, children, crumbs }: { title: string; sub?: string; children?: ReactNode; crumbs?: { href: string; label: string }[] }) {
  return (
    <section className="blueprint relative overflow-hidden bg-navy text-white">
      <div className="container relative py-16 md:py-24">
        {crumbs && <Breadcrumbs items={crumbs} dark />}
        <h1 className="max-w-3xl font-display text-[32px] font-bold leading-[1.06] md:text-[46px]">{title}</h1>
        {sub && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-white/80">{sub}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items, dark = false }: { items: { href: string; label: string }[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className={`flex flex-wrap items-center gap-2 text-sm ${dark ? "text-white/65" : "text-slate"}`}>
        <li><Link href="/" className="hover:underline">Home</Link></li>
        {items.map((i, n) => (
          <li key={i.href} className="flex items-center gap-2">
            <span aria-hidden="true">/</span>
            {n === items.length - 1 ? <span aria-current="page" className={dark ? "text-white" : "text-ink"}>{i.label}</span> : <Link href={i.href} className="hover:underline">{i.label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SectionHead({ title, sub, center = false }: { title: string; sub?: string; center?: boolean }) {
  return (
    <div className={`mb-10 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <h2 className="font-display text-[28px] font-bold leading-[1.08] text-ink md:text-[36px]">{title}</h2>
      {sub && <p className="mt-3 text-[17px] leading-relaxed text-slate">{sub}</p>}
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((f) => (
        <details key={f.q} className="group px-5 md:px-7">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[17px] font-semibold text-ink">
            {f.q}
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-spec">
              <Icon name="plus" className="h-4 w-4 group-open:hidden" />
              <Icon name="minus" className="hidden h-4 w-4 group-open:block" />
            </span>
          </summary>
          <p className="max-w-prose pb-6 leading-relaxed text-slate">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({ title = "Tell us what you are building", sub = "Get a free, itemized quote, usually within one business day. Prefer to talk it through? Call us." }: { title?: string; sub?: string }) {
  return (
    <section className="blueprint bg-navy">
      <div className="container flex flex-col gap-8 py-20 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl text-white">
          <h2 className="font-display text-[30px] font-bold leading-[1.06] md:text-[40px]">{title}</h2>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/75">{sub}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/get-a-quote" className={b("gold")}>Get a free quote</Link>
          <BookingButton kind="ghostDark" />
          <a href={site.phoneHref} className={b("ghostDark")}><Icon name="phone" className="h-4 w-4" /> {site.phoneDisplay}</a>
        </div>
      </div>
    </section>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <Link href={`/services/${s.slug}`} className="group flex flex-col rounded-[20px] border border-line bg-white p-7 transition-colors hover:border-spec">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-spec-soft text-spec"><Icon name={s.icon} /></span>
      <h3 className="mt-4 font-display text-[19px] font-bold text-ink group-hover:text-spec">{s.navTitle}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-slate">{s.summary}</p>
    </Link>
  );
}

// A project screenshot in a browser frame.
export function Shot({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-line bg-white shadow-lift">
      <div className="flex items-center gap-1.5 border-b border-line bg-paper px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" />
      </div>
      <Image src={src} alt={alt} width={1600} height={1000} priority={priority} className="block h-auto w-full" sizes="(min-width: 1024px) 50vw, 100vw" />
    </div>
  );
}

export function CaseCard({ c }: { c: CaseStudy }) {
  const img = c.images[0];
  return (
    <Link href={`/portfolio/${c.slug}`} className="group block">
      <Shot src={img.src} alt={img.alt} />
      <div className="mt-5 flex flex-wrap items-center gap-3 text-[14px] text-slate">
        {c.tags.map((t) => <span key={t}>{tagNames[t]}</span>)}
        <span>{c.tech.slice(0, 3).join(", ")}</span>
      </div>
      <h3 className="mt-2 font-display text-[22px] font-bold leading-snug text-ink group-hover:text-spec">{c.title}</h3>
      <p className="mt-2 text-[15.5px] leading-relaxed text-slate">{c.summary}</p>
    </Link>
  );
}

// Closing tile for work grids: invites the visitor's own project.
export function NextProjectCard() {
  return (
    <Link href="/get-a-quote" className="blueprint group flex min-h-[320px] flex-col justify-end rounded-[20px] bg-navy p-8 text-white">
      <h3 className="font-display text-[26px] font-bold leading-tight">Your project could be next.</h3>
      <p className="mt-3 max-w-sm text-[15.5px] leading-relaxed text-white/75">Tell us what you want to build and get a fixed, itemized quote, usually within one business day.</p>
      <span className="mt-6 inline-flex items-center gap-2 font-semibold text-signal group-hover:underline">Start a project</span>
    </Link>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
