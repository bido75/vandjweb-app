import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard, CtaBand, NextProjectCard, PageHero, Shot } from "@/components/Blocks";
import { caseStudies, caseStudyBySlug, tagNames } from "@/content/portfolio";
import { b } from "@/lib/ui";

export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map((c) => ({ slug: c.slug }));
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = caseStudyBySlug(params.slug);
  return c ? { title: c.title, description: c.summary, alternates: { canonical: `/portfolio/${c.slug}` }, openGraph: { images: [c.images[0].src] } } : {};
}

export default function CaseStudyPage({ params }: { params: { slug: string } }) {
  const c = caseStudyBySlug(params.slug);
  if (!c) notFound();
  const more = caseStudies.filter((x) => x.slug !== c.slug).slice(0, 2);
  return (
    <>
      <PageHero title={c.title} sub={c.summary} crumbs={[{ href: "/portfolio", label: "Portfolio" }, { href: `/portfolio/${c.slug}`, label: c.client }]} />
      <section className="container grid gap-12 py-14 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-10">
          <Shot src={c.images[0].src} alt={c.images[0].alt} priority />
          <div className="prose-vj">
            <h2 className="!mt-0">The challenge</h2><p>{c.challenge}</p>
            <h2>What we built</h2><p>{c.solution}</p>
            <h2>The outcome</h2><ul>{c.results.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          {c.images.slice(1).map((img) => <Shot key={img.src} src={img.src} alt={img.alt} />)}
          {c.testimonial && (
            <figure className="rounded-2xl border border-line bg-white p-7">
              <blockquote className="text-[18px] leading-relaxed text-ink">“{c.testimonial.quote}”</blockquote>
              <figcaption className="mt-4 text-[14.5px]"><span className="font-semibold">{c.testimonial.name}</span>, {c.testimonial.role}</figcaption>
            </figure>
          )}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <dl className="space-y-4 rounded-2xl border border-line bg-white p-6 text-[15px]">
            <div><dt className="text-slate">Client</dt><dd className="font-semibold text-ink">{c.client}</dd></div>
            <div><dt className="text-slate">Industry</dt><dd className="font-semibold text-ink">{c.industry}</dd></div>
            <div><dt className="text-slate">Services</dt><dd className="font-semibold text-ink">{c.tags.map((t) => tagNames[t]).join(", ")}</dd></div>
            <div><dt className="text-slate">Built with</dt><dd className="font-semibold text-ink">{c.tech.join(", ")}</dd></div>
          </dl>
          <Link href="/get-a-quote" className={b("primary", "w-full")}>Start a project like this</Link>
          {c.link && <Link href={c.link.href} className={b("ghost", "w-full")}>{c.link.label}</Link>}
        </aside>
      </section>
      {more.length > 0 && (
        <section className="container pb-16">
          <h2 className="mb-8 font-display text-[28px] font-bold text-ink">More work</h2>
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">{more.map((x) => <CaseCard key={x.slug} c={x} />)}<NextProjectCard /></div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
