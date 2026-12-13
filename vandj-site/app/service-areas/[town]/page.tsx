import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand, JsonLd, PageHero, SectionHead, ServiceCard } from "@/components/Blocks";
import { services } from "@/content/services";
import { townBySlug, towns } from "@/content/towns";
import { breadcrumbSchema } from "@/lib/schema";

export const dynamicParams = false;
export const generateStaticParams = () => towns.map((t) => ({ town: t.slug }));
export function generateMetadata({ params }: { params: { town: string } }): Metadata {
  const t = townBySlug(params.town);
  return t ? {
    title: `Web Design, Hosting & IT Services in ${t.name}, ${t.state}`,
    description: `Local web design, app development, hosting, SEO and IT services in ${t.name}, ${t.state} from V and J Web Design and Hosting.`,
    alternates: { canonical: `/service-areas/${t.slug}` },
  } : {};
}

export default function TownPage({ params }: { params: { town: string } }) {
  const t = townBySlug(params.town);
  if (!t) notFound();
  const crumbs = [{ href: `/service-areas/${t.slug}`, label: `${t.name}, ${t.state}` }];
  return (
    <>
      <PageHero title={`Web design, hosting and IT services in ${t.name}, ${t.state}`} sub="Local developers building websites, apps and systems for businesses in our own community." crumbs={crumbs} />
      <section className="container py-14">
        <div className="prose-vj">{t.intro.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
        <p className="mt-2 text-slate">We also serve nearby {t.nearby.join(", ")}.</p>
      </section>
      <section className="border-t border-line bg-white">
        <div className="container py-14">
          <SectionHead title={`Services for ${t.name} businesses`} />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
