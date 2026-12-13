import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/Blocks";
import { posts } from "@/content/blog";

export const metadata: Metadata = {
  title: "Blog: Website, Hosting & IT Advice",
  description: "Practical advice on website costs, hosting, SEO and small business IT from the team at V and J Web Design and Hosting.",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  return (
    <>
      <PageHero title="Advice for small business owners" sub="Plain-English guides on websites, hosting, marketing and IT." crumbs={[{ href: "/blog", label: "Blog" }]} />
      <section className="container max-w-3xl divide-y divide-line py-10">
        {posts.map((p) => (
          <article key={p.slug} className="py-8">
            <p className="text-[14px] text-slate"><time dateTime={p.date}>{new Date(p.date + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</time>, {p.readMinutes} min read</p>
            <h2 className="mt-2 font-display text-[26px] font-bold leading-snug text-ink"><Link href={`/blog/${p.slug}`} className="hover:text-spec">{p.title}</Link></h2>
            <p className="mt-2 text-[16.5px] leading-relaxed text-slate">{p.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}
