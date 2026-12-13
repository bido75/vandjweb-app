import type { Metadata } from "next";
import { CtaBand, PageHero, ServiceCard, SectionHead } from "@/components/Blocks";
import { categories, servicesIn } from "@/content/services";

export const metadata: Metadata = {
  title: "Services: Web Design, Apps, Hosting, Marketing & IT",
  description: "Custom websites, eCommerce, mobile and web apps, hosting, cloud, backup, SEO, marketing, networking, computer repair and VoIP from one team in Elkton, MD.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero title="One team for your website, apps, hosting and IT" sub="Pick a service to see what is included, how we work and what it costs." crumbs={[{ href: "/services", label: "Services" }]} />
      {categories.map((c, i) => (
        <section key={c.id} id={c.id} className={i % 2 ? "border-y border-line bg-white" : ""}>
          <div className="container py-16">
            <SectionHead title={c.name} sub={c.blurb} />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {servicesIn(c.id).map((s) => <ServiceCard key={s.slug} s={s} />)}
            </div>
          </div>
        </section>
      ))}
      <CtaBand title="Not sure which service you need?" sub="Tell us what you are trying to do and we will recommend the right approach. It costs nothing to ask." />
    </>
  );
}
