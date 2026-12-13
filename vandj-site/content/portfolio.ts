// Portfolio case studies. Only real projects belong here, with real screenshots in /public/portfolio.
// To add a client project: add an entry with its images. The home page shows the first two.

export type PortfolioTag = "website" | "ecommerce" | "mobile" | "webapp" | "branding";
export type CaseStudy = {
  slug: string;
  title: string;
  client: string;
  industry: string;
  tags: PortfolioTag[];
  summary: string;
  challenge: string;
  solution: string;
  results: string[];
  tech: string[];
  images: { src: string; alt: string }[]; // first image is the card thumbnail
  link?: { href: string; label: string };
  testimonial?: { quote: string; name: string; role: string };
};

export const tagNames: Record<PortfolioTag, string> = {
  website: "Websites",
  ecommerce: "eCommerce",
  mobile: "Mobile apps",
  webapp: "Web apps",
  branding: "Branding",
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "quote-platform",
    title: "A quoting platform that turns estimates into itemized quotes",
    client: "V and J Web Design and Hosting (in-house)",
    industry: "Professional services",
    tags: ["webapp"],
    summary: "A web app our team uses to build itemized quotes from one rate card, with a client portal where customers request, view and download their quotes.",
    challenge: "Every development quote had to be priced consistently and explained clearly, and clients needed a simple way to request a quote and find it again later.",
    solution: "We built a web application with an admin quote builder, an editable rate card with complexity and timeline multipliers, a request inbox and a client portal. It connects to our website, so an estimate from the price calculator opens in the builder with every feature the client chose already selected.",
    results: [
      "Every quote is itemized by phase from a single rate card",
      "Clients request, view and download their quotes online",
      "Website calculator leads open in the builder with the client's choices prefilled",
    ],
    tech: ["React", "Vite", "Python (Flask)", "SQLAlchemy", "PostgreSQL"],
    images: [
      { src: "/portfolio/quote-platform-builder.jpg", alt: "Quote builder showing an itemized estimate for an online store" },
      { src: "/portfolio/quote-platform-requests.jpg", alt: "Request inbox with a price calculator lead and its estimate" },
      { src: "/portfolio/quote-platform-client.jpg", alt: "Client portal page for requesting a quote" },
    ],
  },
  {
    slug: "vandjwebdesign-website",
    title: "Our own website, with a live project price calculator",
    client: "V and J Web Design and Hosting (in-house)",
    industry: "Web development and hosting",
    tags: ["website"],
    summary: "A fast, custom website with 14 service pages, a hosting catalog and a price calculator that estimates a project in about two minutes.",
    challenge: "Visitors wanted to know roughly what a project would cost before getting in touch, and hosting customers needed to compare plans quickly.",
    solution: "We designed and built a custom website with a five-step price calculator that uses the same rate card as our quoting platform, so the estimate on the website matches the quote we send. Hosting plans link straight to our hosting store, and every lead arrives in the quote platform.",
    results: [
      "Website estimates match our real quotes to the dollar",
      "Calculator leads go straight into the quote platform",
      "Every page tested to fit phone screens",
    ],
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    images: [
      { src: "/portfolio/website-home.jpg", alt: "Home page with the live project estimate card" },
      { src: "/portfolio/website-calculator.jpg", alt: "Price calculator showing an estimate broken down by phase" },
      { src: "/portfolio/website-hosting.jpg", alt: "Hosting page with shared hosting plans" },
    ],
    link: { href: "/pricing-calculator", label: "Try the price calculator" },
  },
];

export const caseStudyBySlug = (slug: string) => caseStudies.find((c) => c.slug === slug);
