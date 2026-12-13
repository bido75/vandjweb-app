import type { MetadataRoute } from "next";
import { services } from "@/content/services";
import { caseStudies } from "@/content/portfolio";
import { posts } from "@/content/blog";
import { towns } from "@/content/towns";
import { legalDocs } from "@/content/legal";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string, priority = 0.6) => ({ url: `${site.url}${path}`, lastModified: new Date(), priority });
  return [
    u("/", 1), u("/services", 0.9), u("/hosting", 0.9), u("/pricing-calculator", 0.9), u("/get-a-quote", 0.8),
    u("/portfolio", 0.7), u("/about", 0.6), u("/contact", 0.7), u("/blog", 0.5), u("/my-quotes", 0.3),
    ...services.map((s) => u(`/services/${s.slug}`, 0.8)),
    ...caseStudies.map((c) => u(`/portfolio/${c.slug}`, 0.6)),
    ...posts.map((p) => u(`/blog/${p.slug}`, 0.5)),
    ...towns.map((t) => u(`/service-areas/${t.slug}`, 0.7)),
    ...legalDocs.map((d) => u(`/${d.slug}`, 0.2)),
  ];
}
