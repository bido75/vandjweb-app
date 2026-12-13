import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/Blocks";
import { legalBySlug, legalDocs } from "@/content/legal";

export const dynamicParams = false;
export const generateStaticParams = () => legalDocs.map((d) => ({ legal: d.slug }));
export function generateMetadata({ params }: { params: { legal: string } }): Metadata {
  const d = legalBySlug(params.legal);
  return d ? { title: d.title, description: d.description, alternates: { canonical: `/${d.slug}` } } : {};
}

export default function LegalPage({ params }: { params: { legal: string } }) {
  const d = legalBySlug(params.legal);
  if (!d) notFound();
  return (
    <>
      <PageHero title={d.title} sub={`Last updated ${new Date(d.updated + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`} />
      <section className="container max-w-3xl py-12 prose-vj">
        {d.sections.map((s) => (
          <div key={s.h}><h2>{s.h}</h2>{s.p.map((x) => <p key={x.slice(0, 30)}>{x}</p>)}</div>
        ))}
      </section>
    </>
  );
}
