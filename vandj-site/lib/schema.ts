import { site } from "@/lib/site";

export const businessSchema = () => ({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${site.url}/#business`,
  name: site.name,
  url: site.url,
  telephone: "+1-302-385-1122",
  email: site.email,
  description: site.description,
  ...(site.logo ? { logo: `${site.url}${site.logo.src}` } : {}),
  address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: site.region, postalCode: site.postalCode, addressCountry: site.country },
  areaServed: site.serviceArea.map((name) => ({ "@type": "Place", name })),
  ...(site.social.length ? { sameAs: site.social.map((s) => s.href) } : {}),
});

export const faqSchema = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const breadcrumbSchema = (items: { href: string; label: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ href: "/", label: "Home" }, ...items].map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.label, item: `${site.url}${i.href}` })),
});
