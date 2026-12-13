// Single source of truth for business details. Edit here, and it updates everywhere.
export const site = {
  name: "V and J Web Design and Hosting",
  shortName: "V and J Web Design",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://vandjwebdesign.com").replace(/\/$/, ""),
  phoneDisplay: "(302) 385-1122",
  phoneHref: "tel:+13023851122",
  email: "info@vandjwebdesign.com",
  city: "Elkton",
  region: "MD",
  regionName: "Maryland",
  county: "Cecil County",
  postalCode: "21921",
  country: "US",
  tagline: "Custom websites, apps and hosting, built to your specifications in Elkton, Maryland.",
  description:
    "V and J Web Design and Hosting is a team of developers in Elkton, Maryland who build custom websites, web apps, mobile apps and online stores to each customer's specifications, and host, market and support them.",
  // Towns named in local copy and schema. Edit freely.
  serviceArea: ["Elkton", "North East", "Rising Sun", "Perryville", "Chesapeake City", "Newark, DE", "Wilmington, DE", "Bel Air", "Havre de Grace"],
  // [[HOURS]] Confirm real business hours, then set `hoursConfirmed: true`.
  hours: [
    { days: "Monday – Friday", time: "9:00 am – 6:00 pm" },
    { days: "Saturday", time: "By appointment" },
    { days: "Sunday", time: "Closed" },
  ],
  hoursConfirmed: false,
  // Hosting store (ResellersPanel) where hosting is ordered and clients log in.
  hostingStoreUrl: "https://vandjwebdesign.net",
  quotePortalUrl: (process.env.NEXT_PUBLIC_QUOTE_PORTAL_URL || "https://quotes.vandjwebdesign.com").replace(/\/$/, ""),
  // Public Cal.com event. This visitor-facing embed does not require OAuth or expose an API key.
  calBookingLink: process.env.NEXT_PUBLIC_CAL_BOOKING_LINK || "vandjwebdesign/30min",
  bookingUrl: `https://cal.com/${process.env.NEXT_PUBLIC_CAL_BOOKING_LINK || "vandjwebdesign/30min"}`,
  announcement: {
    enabled: true,
    text: "Moving your site? We migrate existing websites to our hosting for free.",
    href: "/hosting",
    linkText: "See hosting plans",
  },
  // [[LOGO]] Drop the logo into /public/brand/ and set this, e.g. { src: "/brand/logo.svg", width: 180, height: 40 }.
  // Cropped from a screenshot until the original logo file is supplied. Replace with an SVG or high-res PNG.
  logo: { src: "/brand/logo-current.png", width: 280, height: 117 } as null | { src: string; width: number; height: number },
  // Taken from the hosting store's footer. Confirm each profile is active before launch.
  social: [
    { name: "Facebook", href: "https://www.facebook.com/vandjwebdesign/" },
    { name: "X (Twitter)", href: "https://twitter.com/vandjwebdesign" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/v-and-j-web-design-and-hosting-272738a0/" },
  ] as { name: string; href: string }[],
};

export type Site = typeof site;
