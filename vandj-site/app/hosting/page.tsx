import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, Faq, JsonLd, PageHero, SectionHead } from "@/components/Blocks";
import { HostingPlans } from "@/components/HostingPlans";
import { RecommendedPartners } from "@/components/Partners";
import { Icon } from "@/components/Icon";
import { HOSTING_STORE, PRICES_CHECKED, hostingComparison, hostingFacts, hostingGroups, hostingIncluded, plansIn } from "@/content/hosting";
import { serviceBySlug } from "@/content/services";
import { faqSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Web Hosting Plans: Shared, Semi-Dedicated & VPS",
  description: "Web hosting from V and J with free SSL, daily backups, business email, free migration and a 30-day free trial. Shared hosting from $3.00 a month.",
  alternates: { canonical: "/hosting" },
};

const checked = new Date(PRICES_CHECKED + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export default function HostingPage() {
  const faqs = serviceBySlug("web-hosting")!.faqs;
  const shared = plansIn("shared");
  return (
    <>
      <PageHero title="Web hosting with free SSL, daily backups and a 30-day free trial" sub="Fast NVMe hosting for business websites, stores and apps, with 24/7 technical support and a local team in Elkton for help with your website itself." crumbs={[{ href: "/hosting", label: "Hosting" }]}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="#shared" className={b("gold")}>See plans</Link>
          <a href={HOSTING_STORE} rel="noopener" className={b("ghostDark")}>Hosting client login</a>
        </div>
        <ul className="mt-8 flex flex-col gap-2 text-[14.5px] text-white/80 md:flex-row md:gap-6">
          {hostingFacts.map((f) => <li key={f} className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-signal" />{f}</li>)}
        </ul>
      </PageHero>

      {hostingGroups.map((g, i) => (
        <section key={g.id} id={g.id} className={`scroll-mt-24 ${i % 2 ? "border-y border-line bg-white" : ""}`}>
          <div className="container py-16">
            <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
              <SectionHead title={g.name} sub={g.blurb} />
              <a href={g.compareUrl} rel="noopener" className="mb-10 font-semibold text-spec hover:underline">Compare every feature</a>
            </div>
            <HostingPlans group={g.id} />
          </div>
        </section>
      ))}

      <section className="container pb-4 pt-2">
        <p className="text-[13px] leading-relaxed text-slate">
          Prices in USD as listed on our hosting store on {checked}. Ordering, billing and account management take place on our hosting store at{" "}
          <a href={HOSTING_STORE} rel="noopener" className="underline">vandjwebdesign.net</a>, where the current price is always shown before you pay.
          &ldquo;Unlimited&rdquo; resources are subject to the fair-use rules in the store&rsquo;s{" "}
          <a href={`${HOSTING_STORE}/terms-of-service/`} rel="noopener" className="underline">terms of service</a>.
        </p>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container py-16">
          <SectionHead title="Included with every shared plan" />
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {hostingIncluded.map((i) => (
              <div key={i.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-spec-soft text-spec"><Icon name={i.icon} /></span>
                <div><h3 className="font-semibold text-ink">{i.title}</h3><p className="mt-1 text-[15px] leading-relaxed text-slate">{i.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-16">
        <SectionHead title="Compare shared hosting plans" />
        <div className="relative overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-[15px]">
            <caption className="sr-only">Shared hosting plan comparison</caption>
            <thead>
              <tr className="border-b border-line bg-paper">
                <th scope="col" className="px-5 py-4 font-semibold text-slate">Feature</th>
                {shared.map((p) => (
                  <th key={p.id} scope="col" className="px-5 py-4">
                    <span className="block font-display text-[17px] font-bold text-ink">{p.name}</span>
                    <span className="block text-[13px] font-normal text-slate">${p.monthly.toFixed(2)}/mo</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hostingComparison.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-0">
                  <th scope="row" className="px-5 py-3.5 font-medium text-ink">{row.label}</th>
                  {shared.map((p) => {
                    const v = row.values[p.id];
                    return (
                      <td key={p.id} className="px-5 py-3.5 text-ink">
                        {v === true ? <><Icon name="check" className="h-5 w-5 text-ok" /><span className="sr-only">Included</span></>
                          : v === false || v === undefined ? <><span aria-hidden="true" className="text-slate">–</span><span className="sr-only">Not included</span></> : v}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td />
                {shared.map((p) => (
                  <td key={p.id} className="px-5 py-4"><a href={p.orderUrl} rel="noopener" className="font-semibold text-spec hover:underline">Try {p.name} free</a></td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="blueprint bg-navy text-white">
        <div className="container grid gap-10 py-16 md:grid-cols-2">
          <div>
            <h2 className="font-display text-[28px] font-bold">Hosting for a custom web app?</h2>
            <p className="mt-3 leading-relaxed text-white/75">Apps we build (customer portals, SaaS products, mobile app backends) often need cloud infrastructure. We set up and manage cloud hosting on AWS and other providers as part of our cloud solutions service.</p>
            <Link href="/services/cloud-solutions" className={b("gold", "mt-6")}>Cloud solutions</Link>
          </div>
          <div>
            <h2 className="font-display text-[28px] font-bold">Need backup or storage?</h2>
            <p className="mt-3 leading-relaxed text-white/75">Every shared plan includes daily backups. For office computers, servers and Microsoft 365, we set up encrypted, monitored off-site backup.</p>
            <Link href="/services/backup-storage" className={b("ghostDark", "mt-6")}>Backup and storage</Link>
          </div>
        </div>
      </section>

      <section className="container py-16">
        <SectionHead title="Prefer a different provider?" sub="We also partner with other hosting companies. If one of them suits you better, you can sign up through the link below." />
        <RecommendedPartners />
      </section>

      <section className="container grid gap-10 border-t border-line py-16 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="font-display text-[30px] font-bold leading-tight text-ink">Hosting questions</h2>
          <p className="mt-3 text-slate">Not sure which plan fits? Call <a href={site.phoneHref} className="font-semibold text-spec">{site.phoneDisplay}</a> or <Link href="/contact?service=Web%20Hosting" className="font-semibold text-spec">send us a message</Link>.</p>
        </div>
        <Faq items={faqs} />
      </section>
      <JsonLd data={faqSchema(faqs)} />
      <CtaBand title="Need a website to go with your hosting?" sub="We design and build websites and host them for you, so one team looks after everything." />
    </>
  );
}
