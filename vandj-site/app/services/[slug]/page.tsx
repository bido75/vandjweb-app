import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard, CtaBand, Faq, JsonLd, PageHero, SectionHead, ServiceCard } from "@/components/Blocks";
import { ContactForm } from "@/components/ContactForm";
import { HostingPlans } from "@/components/HostingPlans";
import { Icon } from "@/components/Icon";
import { serviceBySlug, services } from "@/content/services";
import { caseStudies } from "@/content/portfolio";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const s = serviceBySlug(params.slug);
  if (!s) return {};
  return {
    title: { absolute: `${s.seoTitle} | ${site.shortName}` },
    description: s.seoDescription,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: s.seoTitle, description: s.seoDescription, url: `/services/${s.slug}` },
  };
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const s = serviceBySlug(params.slug);
  if (!s) notFound();
  const crumbs = [{ href: "/services", label: "Services" }, { href: `/services/${s.slug}`, label: s.navTitle }];
  const work = caseStudies.filter((c) => s.portfolioTags?.some((t) => c.tags.includes(t as never))).slice(0, 3);
  const related = s.related.map(serviceBySlug).filter(Boolean) as typeof services;

  const primary =
    s.cta === "calculator" ? { href: `/pricing-calculator?type=${s.calculatorType}&step=1`, label: "Estimate my cost" }
    : s.cta === "hosting" ? { href: "#plans", label: "See plans" }
    : { href: "#consult", label: "Request a consultation" };

  return (
    <>
      <PageHero title={s.heroTitle} sub={s.heroSub} crumbs={crumbs}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href={primary.href} className={b("gold")}>{primary.label}</Link>
          <Link href={s.cta === "calculator" ? `/get-a-quote?type=${s.calculatorType}` : "/get-a-quote"} className={b("ghostDark")}>Get a free quote</Link>
          <a href={site.phoneHref} className="inline-flex items-center gap-2 px-2 py-3 font-semibold text-white/85 hover:text-white">
            <Icon name="phone" className="h-4 w-4" /> {site.phoneDisplay}
          </a>
        </div>
      </PageHero>

      {/* Intro + benefits */}
      <section className="container grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="prose-vj">
          <h2 className="!mt-0">{s.title}</h2>
          {s.intro.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
        </div>
        <div className="space-y-6">
          {s.benefits.map((x) => (
            <div key={x.title} className="flex gap-4">
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-spec-soft text-spec"><Icon name="check" className="h-4 w-4" /></span>
              <div>
                <h3 className="font-display text-[18px] font-bold text-ink">{x.title}</h3>
                <p className="mt-1 leading-relaxed text-slate">{x.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Included */}
      <section className="border-y border-line bg-white">
        <div className="container py-16">
          <SectionHead title="What is included" sub="Every project is scoped to you. These are the pieces we typically cover." />
          <ul className="grid gap-x-10 gap-y-3 md:grid-cols-2">
            {s.included.map((i) => (
              <li key={i} className="flex gap-3 border-b border-dashed border-line pb-3 text-[16px] text-ink">
                <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-ok" />{i}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section className="container py-16">
        <SectionHead title="How we work" />
        <ol className="grid gap-8 md:grid-cols-4">
          {s.process.map((p, i) => (
            <li key={p.title} className="border-t-2 border-spec pt-5">
              <span className="font-display text-[15px] font-bold text-spec">Step {i + 1}</span>
              <h3 className="mt-1 font-display text-[19px] font-bold text-ink">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-slate">{p.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing section varies by service type */}
      {s.cta === "calculator" && (
        <section className="bg-spec-soft">
          <div className="container flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-[28px] font-bold text-ink">What will it cost?</h2>
              <p className="mt-2 text-[17px] text-slate">Get an instant estimated range for your {s.navTitle.toLowerCase()} project. Choose features, complexity and timeline, and see the number update as you go.</p>
            </div>
            <Link href={`/pricing-calculator?type=${s.calculatorType}&step=1`} className={b("blue")}>Open the price calculator</Link>
          </div>
        </section>
      )}
      {s.cta === "hosting" && (
        <section id="plans" className="scroll-mt-24 bg-spec-soft">
          <div className="container py-16">
            <SectionHead title="Plans" sub="Every shared plan starts with a 30-day free trial. See VPS and semi-dedicated options on the hosting page." />
            <HostingPlans group={s.hostingGroup} />
            <p className="mt-6"><Link href="/hosting" className="font-semibold text-spec hover:underline">Compare all hosting plans</Link></p>
          </div>
        </section>
      )}
      {s.cta === "consult" && (
        <section id="consult" className="scroll-mt-24 bg-spec-soft">
          <div className="container grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="font-display text-[28px] font-bold text-ink">Request a consultation</h2>
              <p className="mt-3 text-[17px] leading-relaxed text-slate">Tell us what is going on and we will get back to you within one business day with next steps and pricing. Or call us now.</p>
              <a href={site.phoneHref} className={b("ghost", "mt-6")}><Icon name="phone" className="h-4 w-4" /> {site.phoneDisplay}</a>
            </div>
            <div className="rounded-2xl border border-line bg-white p-6 md:p-8">
              <ContactForm compact defaultService={s.title} />
            </div>
          </div>
        </section>
      )}

      {work.length > 0 && (
        <section className="container py-16">
          <SectionHead title="Related work" />
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-3">{work.map((c) => <CaseCard key={c.slug} c={c} />)}</div>
        </section>
      )}

      <section className="container grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="font-display text-[28px] font-bold leading-tight text-ink md:text-[34px]">{s.navTitle}: common questions</h2>
        <Faq items={s.faqs} />
      </section>

      <section className="border-t border-line bg-white">
        <div className="container py-16">
          <SectionHead title="Related services" />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ServiceCard key={r.slug} s={r} />)}</div>
        </div>
      </section>

      <CtaBand />
      <JsonLd data={faqSchema(s.faqs)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.seoDescription, serviceType: s.navTitle,
        provider: { "@id": `${site.url}/#business` }, areaServed: site.serviceArea, url: `${site.url}/services/${s.slug}`,
      }} />
    </>
  );
}
