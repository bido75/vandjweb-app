import Link from "next/link";
import { HeroEstimator } from "@/components/HeroEstimator";
import { HostingPlans } from "@/components/HostingPlans";
import { CaseCard, CtaBand, Faq, JsonLd, NextProjectCard, SectionHead } from "@/components/Blocks";
import { Icon } from "@/components/Icon";
import { serviceBySlug } from "@/content/services";
import { caseStudies } from "@/content/portfolio";
import { generalFaqs } from "@/content/faqs";
import { testimonials } from "@/content/testimonials";
import { faqSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";

const build = {
  sites: ["web-design-development", "ecommerce", "website-redesign"],
  apps: ["web-app-development", "mobile-app-development", "cloud-solutions"],
};
const more = [
  { title: "Hosting and cloud", slugs: ["web-hosting", "backup-storage", "cloud-solutions"] },
  { title: "Marketing and SEO", slugs: ["seo", "digital-marketing"] },
  { title: "IT services", slugs: ["it-consulting", "computer-networking", "voip", "computer-repair"] },
];

const reasons = [
  { title: "Built to your specifications", text: "No templates bent out of shape. We plan every project around how your business works and what your customers need." },
  { title: "One team from build to hosting", text: "The people who build your site or app also host, update and support it, so nothing falls between two companies." },
  { title: "Prices you can see upfront", text: "Our calculator uses the same rate card we quote from, and every quote is itemized line by line before work starts." },
  { title: "People you can call", text: `Talk to the developers in ${site.city} directly at ${site.phoneDisplay}. No call centers and no ticket queues.` },
];

const steps = [
  { title: "Discover", text: "A free call about your goals and must-haves, then a fixed, itemized quote." },
  { title: "Design", text: "We design the key pages or screens. Nothing is built until you approve them." },
  { title: "Build", text: "Short stages with a private preview link, so you see progress every week." },
  { title: "Launch", text: "Tested on real phones and browsers, then launched together." },
  { title: "Host and support", text: "Hosting, backups, updates and help from the team that built it." },
];

function ServiceLinks({ slugs, dark = false }: { slugs: string[]; dark?: boolean }) {
  return (
    <ul className={`divide-y ${dark ? "divide-white/15 border-y border-white/15" : "divide-line border-y border-line"}`}>
      {slugs.map((slug) => {
        const s = serviceBySlug(slug)!;
        return (
          <li key={slug}>
            <Link href={`/services/${slug}`} className={`group flex items-center justify-between gap-4 py-4 text-[17px] font-semibold ${dark ? "text-white hover:text-signal" : "text-ink hover:text-spec"}`}>
              {s.navTitle}
              <Icon name="arrowUpRight" className="h-4 w-4 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="blueprint relative overflow-hidden bg-navy text-white">
        <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
          <div className="min-w-0">
            <p className="mb-6 flex items-center gap-2 text-[15px] text-white/70">
              <Icon name="mapPin" className="h-4 w-4 text-signal" /> Web and app developers in {site.city}, {site.regionName}
            </p>
            <h1 className="font-display text-[36px] font-extrabold leading-[1.02] md:text-[52px] xl:text-[58px]">
              We build the websites, apps and platforms your business runs on.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75 md:text-[18px]">
              Custom-built to your specifications, then hosted, supported and improved by the same team. You get a fixed, itemized quote before any work starts.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/get-a-quote" className={b("gold", "min-h-[54px] px-7 text-[16px]")}>Start a project</Link>
              <Link href="/pricing-calculator" className={b("ghostDark", "min-h-[54px] px-7 text-[16px]")}>Estimate my project</Link>
            </div>
            <ul className="mt-9 grid gap-3 text-[15px] text-white/80 sm:grid-cols-3">
              {["Fixed, itemized quotes", "Build, host and support in one place", "A local team you can call"].map((t) => (
                <li key={t} className="flex items-start gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-signal" />{t}</li>
              ))}
            </ul>
          </div>
          <HeroEstimator />
        </div>
      </section>

      {/* What we build */}
      <section className="container py-20 md:py-28">
        <div className="mb-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <h2 className="font-display text-[30px] font-bold leading-[1.05] text-ink md:text-[42px]">What we build, from first sketch to launch day.</h2>
          <p className="max-w-md text-[17px] leading-relaxed text-slate">Every project is scoped to you, designed before it is built, and delivered in stages you can see.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col rounded-[28px] border border-line bg-white p-8 md:p-10">
            <h3 className="font-display text-[24px] font-bold leading-tight md:text-[28px]">Websites and online stores</h3>
            <p className="mt-3 max-w-lg text-[16.5px] leading-relaxed text-slate">Fast, mobile-first sites and stores that turn visitors into calls, bookings and sales, with an editor your team can actually use.</p>
            <div className="mt-8 flex-1"><ServiceLinks slugs={build.sites} /></div>
            <Link href="/pricing-calculator?type=marketing&step=1" className={b("ghost", "mt-8 self-start")}>Estimate a website</Link>
          </div>
          <div className="blueprint flex flex-col rounded-[28px] bg-navy p-8 text-white md:p-10">
            <h3 className="font-display text-[24px] font-bold leading-tight md:text-[28px]">Apps, platforms and SaaS</h3>
            <p className="mt-3 max-w-lg text-[16.5px] leading-relaxed text-white/75">Customer portals, internal tools, software products and iPhone and Android apps, with the cloud infrastructure behind them.</p>
            <div className="mt-8 flex-1"><ServiceLinks slugs={build.apps} dark /></div>
            <Link href="/pricing-calculator?type=webapp&step=1" className={b("gold", "mt-8 self-start")}>Estimate an app</Link>
          </div>
        </div>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {more.map((m) => (
            <div key={m.title}>
              <h3 className="font-display text-[19px] font-bold text-ink">{m.title}</h3>
              <ul className="mt-3 space-y-2">
                {m.slugs.map((slug) => (
                  <li key={slug}><Link href={`/services/${slug}`} className="text-[16px] text-slate hover:text-spec">{serviceBySlug(slug)!.navTitle}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Why us */}
      <section className="border-y border-line bg-white">
        <div className="container grid gap-12 py-20 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="font-display text-[30px] font-bold leading-[1.05] text-ink md:text-[38px]">Why businesses build with V and J</h2>
          <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.title} className="border-t-2 border-ink pt-5">
                <h3 className="font-display text-[20px] font-bold text-ink">{r.title}</h3>
                <p className="mt-2 leading-relaxed text-slate">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process: a real sequence, so it is numbered */}
      <section className="blueprint bg-navy text-white">
        <div className="container py-20 md:py-28">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h2 className="font-display text-[30px] font-bold leading-[1.05] md:text-[42px]">No surprises. You see every step.</h2>
            <p className="max-w-md text-[17px] leading-relaxed text-white/70">A private preview link from week one, a fixed price agreed up front, and the same people from kickoff to support.</p>
          </div>
          <ol className="mt-14 grid gap-8 md:grid-cols-5">
            {steps.map((p, i) => (
              <li key={p.title} className={`border-t-2 pt-5 ${i === 0 ? "border-signal" : "border-white/20"}`}>
                <span className="font-display text-[15px] font-bold text-signal">Step {i + 1}</span>
                <h3 className="mt-1 font-display text-[22px] font-bold">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Work */}
      <section className="container py-20 md:py-28">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="font-display text-[30px] font-bold leading-[1.05] text-ink md:text-[42px]">Recent work</h2>
          <Link href="/portfolio" className="font-semibold text-spec hover:underline">View the portfolio</Link>
        </div>
        <div className="grid gap-x-8 gap-y-12 lg:grid-cols-[1fr_1fr_0.7fr]">
          {caseStudies.slice(0, 2).map((c) => <CaseCard key={c.slug} c={c} />)}
          <NextProjectCard />
        </div>
      </section>

      {/* Hosting */}
      <section className="border-y border-line bg-white">
        <div className="container py-20 md:py-28">
          <div className="mb-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h2 className="font-display text-[30px] font-bold leading-[1.05] text-ink md:text-[42px]">Hosting, looked after by the people who built your site.</h2>
            <div>
              <p className="max-w-md text-[17px] leading-relaxed text-slate">Shared hosting from $3.00 a month with free SSL, daily backups, business email and a 30-day free trial.</p>
              <Link href="/hosting" className="mt-3 inline-block font-semibold text-spec hover:underline">VPS, semi-dedicated and every feature</Link>
            </div>
          </div>
          <HostingPlans group="shared" />
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="container py-20">
          <SectionHead title="What our clients say" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-[20px] border border-line bg-white p-7">
                <blockquote className="text-[17px] leading-relaxed text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-[14.5px]"><span className="font-semibold text-ink">{t.name}</span><span className="block text-slate">{t.role}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="container grid gap-10 py-20 md:py-28 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="font-display text-[30px] font-bold leading-[1.05] text-ink md:text-[38px]">Questions we hear a lot</h2>
          <p className="mt-4 text-slate">Something else on your mind? Call <a href={site.phoneHref} className="font-semibold text-spec">{site.phoneDisplay}</a> or <Link href="/contact" className="font-semibold text-spec">send us a message</Link>.</p>
        </div>
        <Faq items={generalFaqs} />
      </section>
      <JsonLd data={faqSchema(generalFaqs)} />

      <CtaBand title="Tell us what you want to build." sub="Get a free, itemized quote, usually within one business day. Prefer to talk it through? Call the team in Elkton." />
    </>
  );
}
