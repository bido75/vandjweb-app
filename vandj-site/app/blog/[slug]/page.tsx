import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, JsonLd, PageHero } from "@/components/Blocks";
import { postBySlug, posts } from "@/content/blog";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = postBySlug(params.slug);
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: "article", publishedTime: p.date } } : {};
}

const CTAS = {
  calculator: { href: "/pricing-calculator", label: "Estimate your project", text: "Get an instant price range for your website or app." },
  hosting: { href: "/hosting", label: "Compare hosting plans", text: "Free SSL, backups, email and free migration on every plan." },
  quote: { href: "/get-a-quote", label: "Get a free quote", text: "Tell us what you need and we will reply within one business day." },
};

export default function PostPage({ params }: { params: { slug: string } }) {
  const p = postBySlug(params.slug);
  if (!p) notFound();
  return (
    <>
      <PageHero title={p.title} sub={p.description} crumbs={[{ href: "/blog", label: "Blog" }, { href: `/blog/${p.slug}`, label: p.title }]} />
      <article className="container max-w-3xl py-12 prose-vj">
        {p.body.map((blk, i) => {
          if ("h2" in blk) return <h2 key={i}>{blk.h2}</h2>;
          if ("p" in blk) return <p key={i}>{blk.p}</p>;
          if ("ul" in blk) return <ul key={i}>{blk.ul.map((x) => <li key={x}>{x}</li>)}</ul>;
          const c = CTAS[blk.cta];
          return (
            <div key={i} className="my-8 flex flex-col items-start gap-4 rounded-2xl bg-spec-soft p-6 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[16px] text-ink">{c.text}</span>
              <Link href={c.href} className={b("blue", "shrink-0")}>{c.label}</Link>
            </div>
          );
        })}
      </article>
      <CtaBand />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, datePublished: p.date, author: { "@type": "Organization", name: site.name }, publisher: { "@id": `${site.url}/#business` }, mainEntityOfPage: `${site.url}/blog/${p.slug}` }} />
    </>
  );
}
