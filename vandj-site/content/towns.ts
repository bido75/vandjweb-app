// Local landing pages. Each needs genuinely local, unique copy. Do not clone text between towns.
export type Town = { slug: string; name: string; state: string; intro: string[]; nearby: string[] };

export const towns: Town[] = [
  {
    slug: "elkton-md",
    name: "Elkton",
    state: "MD",
    intro: [
      "Elkton is home. Our team of developers is based here in Cecil County, and we build websites, apps and IT systems for businesses right here in town and throughout the region along I-95 between Baltimore and Wilmington.",
      "Working with a local team means you can pick up the phone, meet in person when it helps, and get support from the same people who built your website or installed your network. We understand the local market, from Main Street shops and service trades to growing companies serving both Maryland and Delaware.",
      "Whether you need a new website, an online store, a mobile app, reliable hosting, or help with your office network, phones or computers, we can help.",
    ],
    nearby: ["North East", "Chesapeake City", "Rising Sun", "Perryville", "Newark, DE", "Bear, DE", "Wilmington, DE"],
  },
];

export const townBySlug = (slug: string) => towns.find((t) => t.slug === slug);
