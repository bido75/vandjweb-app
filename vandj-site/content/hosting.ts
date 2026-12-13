// Hosting plans sold through the V and J hosting store (vandjwebdesign.net, powered by ResellersPanel).
// Ordering, billing and account management all happen on the store; this site links to it.
//
// PRICES: copied from the store's "compare" pages on the date below. When you change a price in the
// ResellersPanel control panel, update it here too and bump PRICES_CHECKED.
// (Later option: load them automatically from the ResellersPanel API. See website/README.md.)

export const HOSTING_STORE = "https://vandjwebdesign.net";
export const PRICES_CHECKED = "2026-09-29";
const order = (plan: number, period?: number) =>
  `${HOSTING_STORE}/order/?s_l=en&s_id=265929&plan=${plan}${period ? `&period=${period}` : ""}`;

export type HostingGroupId = "shared" | "vps" | "semi";

export type HostingPlan = {
  id: string;
  group: HostingGroupId;
  name: string;
  tagline: string;
  monthly: number; // USD per month as shown on the store
  yearly?: number; // total annual price as shown on the store (shared hosting)
  badge?: string;
  specs?: { label: string; value: string }[]; // short spec line (VPS / semi-dedicated)
  highlights: string[];
  orderUrl: string;
  detailsUrl?: string;
  freeTrial: boolean;
};

export const hostingGroups: { id: HostingGroupId; name: string; blurb: string; compareUrl: string }[] = [
  {
    id: "shared",
    name: "Shared website hosting",
    blurb: "For business websites, blogs, WordPress and online stores. The right starting point for most sites.",
    compareUrl: `${HOSTING_STORE}/shared-website-hosting/compare-prices-and-features/`,
  },
  {
    id: "semi",
    name: "Semi-dedicated hosting",
    blurb: "Guaranteed server resources for busy websites and stores that have outgrown shared hosting.",
    compareUrl: `${HOSTING_STORE}/semi-dedicated-hosting/compare-prices-and-features/`,
  },
  {
    id: "vps",
    name: "KVM VPS hosting",
    blurb: "Your own virtual server with full root access, for developers and custom applications.",
    compareUrl: `${HOSTING_STORE}/vps-hosting/kvm/compare-prices-and-features/`,
  },
];

export const hostingPlans: HostingPlan[] = [
  // ── Shared website hosting ──
  {
    id: "beginner", group: "shared", name: "Beginner", monthly: 3.0, yearly: 36.0, freeTrial: true,
    tagline: "One website, everything included to get it online.",
    highlights: ["1 website", "Unlimited NVMe disk space and traffic", "100 email accounts", "5 MySQL databases", "Browsable daily backups", "Free Let's Encrypt SSL"],
    orderUrl: order(44029), detailsUrl: `${HOSTING_STORE}/shared-website-hosting/beginner/`,
  },
  {
    id: "professional", group: "shared", name: "Professional", monthly: 3.92, yearly: 47.0, freeTrial: true,
    badge: "Our pick for small businesses",
    tagline: "Room for a few sites and a whole team's email.",
    highlights: ["Up to 5 websites", "Unlimited NVMe disk space and traffic", "500 email accounts", "20 MySQL and 5 PostgreSQL databases", "Browsable daily backups", "Free Let's Encrypt SSL"],
    orderUrl: order(1), detailsUrl: `${HOSTING_STORE}/shared-website-hosting/professional/`,
  },
  {
    id: "expert", group: "shared", name: "Expert", monthly: 8.67, yearly: 104.0, freeTrial: true,
    tagline: "Unlimited sites, with speed tools built in.",
    highlights: ["Unlimited websites and email accounts", "Unlimited MySQL databases", "Node.js, Redis, Memcached and Varnish included", "1 website accelerator", "Browsable daily backups", "Free Let's Encrypt SSL"],
    orderUrl: order(2), detailsUrl: `${HOSTING_STORE}/shared-website-hosting/expert/`,
  },
  {
    id: "webmaster", group: "shared", name: "Webmaster", monthly: 12.5, yearly: 150.0, freeTrial: true,
    tagline: "For developers and agencies running many sites.",
    highlights: ["Unlimited websites and email accounts", "Dedicated IP address included", "SSH access included", "Unlimited MySQL and PostgreSQL databases", "Node.js, Redis, Memcached and Varnish included", "Browsable daily backups"],
    orderUrl: order(44), detailsUrl: `${HOSTING_STORE}/shared-website-hosting/webmaster/`,
  },

  // ── Semi-dedicated ──
  {
    id: "mercury", group: "semi", name: "Mercury", monthly: 20.0, freeTrial: true,
    tagline: "A dedicated CPU core for a busy site or store.",
    specs: [{ label: "CPU", value: "1 core" }, { label: "MySQL queries", value: "90,000" }],
    highlights: ["Unlimited websites, disk space and traffic", "Unlimited email accounts", "SSH access and 1 IP address", "5 PostgreSQL databases", "Browsable daily backups"],
    orderUrl: order(36905), detailsUrl: `${HOSTING_STORE}/semi-dedicated-hosting/mercury/`,
  },
  {
    id: "mars", group: "semi", name: "Mars", monthly: 30.0, freeTrial: true,
    tagline: "Twice the processing power for heavy traffic.",
    specs: [{ label: "CPU", value: "2 cores" }, { label: "MySQL queries", value: "130,000" }],
    highlights: ["Unlimited websites, disk space and traffic", "Unlimited email accounts", "SSH access and 1 IP address", "Unlimited PostgreSQL databases and cron jobs", "Browsable daily backups"],
    orderUrl: order(36906), detailsUrl: `${HOSTING_STORE}/semi-dedicated-hosting/mars/`,
  },

  // ── KVM VPS ──
  {
    id: "kvm-4", group: "vps", name: "KVM 4", monthly: 14.5, freeTrial: false,
    tagline: "A capable starter server.",
    specs: [{ label: "CPU", value: "2 cores" }, { label: "RAM", value: "4 GB" }, { label: "Disk", value: "80 GB" }, { label: "Traffic", value: "4 TB" }],
    highlights: ["Full root access", "Debian, CentOS or Ubuntu", "1 IP address", "Weekly data backups"],
    orderUrl: order(59974, 1), detailsUrl: `${HOSTING_STORE}/vps-hosting/kvm/kvm-4/`,
  },
  {
    id: "kvm-8", group: "vps", name: "KVM 8", monthly: 29.0, freeTrial: false,
    tagline: "For production apps and busy sites.",
    specs: [{ label: "CPU", value: "4 cores" }, { label: "RAM", value: "8 GB" }, { label: "Disk", value: "160 GB" }, { label: "Traffic", value: "5 TB" }],
    highlights: ["Full root access", "Debian, CentOS or Ubuntu", "1 IP address", "Weekly data backups"],
    orderUrl: order(59975, 1),
  },
  {
    id: "kvm-16", group: "vps", name: "KVM 16", monthly: 58.0, freeTrial: false,
    tagline: "Serious capacity for multiple apps.",
    specs: [{ label: "CPU", value: "6 cores" }, { label: "RAM", value: "16 GB" }, { label: "Disk", value: "320 GB" }, { label: "Traffic", value: "6 TB" }],
    highlights: ["Full root access", "Debian, CentOS or Ubuntu", "1 IP address", "Weekly data backups"],
    orderUrl: order(65600, 1),
  },
  {
    id: "kvm-32", group: "vps", name: "KVM 32", monthly: 115.0, freeTrial: false,
    tagline: "Maximum power for demanding workloads.",
    specs: [{ label: "CPU", value: "8 cores" }, { label: "RAM", value: "32 GB" }, { label: "Disk", value: "480 GB" }, { label: "Traffic", value: "7 TB" }],
    highlights: ["Full root access", "Debian, CentOS or Ubuntu", "1 IP address", "Weekly data backups"],
    orderUrl: order(65601, 1),
  },
];

// Shared hosting comparison (row label + value per plan id). Values copied from the store's compare page.
export const hostingComparison: { label: string; values: Record<string, string | boolean> }[] = [
  { label: "Websites (hosted domains)", values: { beginner: "1", professional: "5", expert: "Unlimited", webmaster: "Unlimited" } },
  { label: "NVMe disk space and monthly traffic", values: { beginner: "Unlimited", professional: "Unlimited", expert: "Unlimited", webmaster: "Unlimited" } },
  { label: "Email accounts", values: { beginner: "100", professional: "500", expert: "Unlimited", webmaster: "Unlimited" } },
  { label: "MySQL databases", values: { beginner: "5", professional: "20", expert: "Unlimited", webmaster: "Unlimited" } },
  { label: "PostgreSQL databases", values: { beginner: "Optional", professional: "5", expert: "20", webmaster: "Unlimited" } },
  { label: "Node.js, Redis, Memcached, Varnish", values: { beginner: "Optional", professional: "Optional", expert: true, webmaster: true } },
  { label: "SSH access", values: { beginner: "Optional", professional: "Optional", expert: "Optional", webmaster: true } },
  { label: "Dedicated IP address", values: { beginner: "Optional", professional: "Optional", expert: "Optional", webmaster: "1 included" } },
  { label: "Cron jobs", values: { beginner: "Optional", professional: "5", expert: "Unlimited", webmaster: "Unlimited" } },
  { label: "Browsable daily backups", values: { beginner: true, professional: true, expert: true, webmaster: true } },
  { label: "Free Let's Encrypt SSL", values: { beginner: true, professional: true, expert: true, webmaster: true } },
  { label: "Free website migration", values: { beginner: true, professional: true, expert: true, webmaster: true } },
  { label: "1-click app installer (WordPress and more)", values: { beginner: true, professional: true, expert: true, webmaster: true } },
  { label: "30-day free trial", values: { beginner: true, professional: true, expert: true, webmaster: true } },
];

export const hostingIncluded = [
  { icon: "lock", title: "Free SSL on every site", text: "Let's Encrypt certificates, so every site loads securely over HTTPS." },
  { icon: "database", title: "Browsable daily backups", text: "Daily copies of your files you can browse and restore from the control panel." },
  { icon: "mail", title: "Business email", text: "Addresses at your own domain with webmail, spam filtering and virus protection." },
  { icon: "shield", title: "Firewall protection", text: "A ModSecurity web application firewall plus IP blocking and hotlink protection." },
  { icon: "truck", title: "Free website migration", text: "Moving from another host? Your existing website can be moved over for you." },
  { icon: "headset", title: "24/7 support, plus us", text: "Round-the-clock technical support, and our Elkton team for help with the website itself." },
];

export const hostingFacts = [
  "30-day free trial on shared and semi-dedicated plans",
  "99.9% uptime guarantee",
  "US data center in Chicago, with UK, Australia and Europe options",
];

export const plansIn = (group: HostingGroupId) => hostingPlans.filter((p) => p.group === group);
export const planById = (id: string) => hostingPlans.find((p) => p.id === id);
