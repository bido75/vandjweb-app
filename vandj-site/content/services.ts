// Every service landing page is generated from this file.
// To add a service: add an entry here. No new page code is needed.

export type ServiceCategory = "development" | "hosting" | "growth" | "it";
export type ServiceCta = "calculator" | "hosting" | "consult";

export type Service = {
  slug: string;
  title: string;
  navTitle: string;
  category: ServiceCategory;
  icon: string; // key in components/Icon.tsx
  summary: string;
  heroTitle: string;
  heroSub: string;
  intro: string[];
  benefits: { title: string; text: string }[];
  included: string[];
  process: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  related: string[];
  cta: ServiceCta;
  calculatorType?: string; // project type id in the rate card
  hostingGroup?: "shared" | "vps" | "semi";
  portfolioTags?: string[];
  seoTitle: string;
  seoDescription: string;
};

export const categories: { id: ServiceCategory; name: string; blurb: string }[] = [
  { id: "development", name: "Development", blurb: "Websites, stores and apps built to your specifications." },
  { id: "hosting", name: "Hosting & Cloud", blurb: "Fast, backed-up hosting and cloud services we manage for you." },
  { id: "growth", name: "Marketing & SEO", blurb: "Get found, get clicks and turn visitors into customers." },
  { id: "it", name: "IT Services", blurb: "Networks, phones, repairs and advice for your business." },
];

const buildProcess = [
  { title: "Discover", text: "We talk through your goals, your customers and what the project has to do. You get a written scope and a fixed quote." },
  { title: "Design", text: "We design the key screens and share them with you. Nothing gets built until you approve how it looks and works." },
  { title: "Build", text: "We develop in short stages and give you a private preview link, so you can watch progress and give feedback as we go." },
  { title: "Launch & support", text: "We test on real devices, launch, and stay on hand afterward. Hosting and updates can stay with us." },
];

const itProcess = [
  { title: "Assess", text: "We visit or connect remotely, look at what you have today and listen to what is getting in the way." },
  { title: "Recommend", text: "You get a plain-English plan with options and prices. No pressure to buy anything you do not need." },
  { title: "Implement", text: "We do the work at a time that suits your business, keeping downtime as short as possible." },
  { title: "Support", text: "We document everything we set up and stay a phone call away when you need help." },
];

export const services: Service[] = [
  // ───────────────────────── Development ─────────────────────────
  {
    slug: "web-design-development",
    title: "Custom Website Design & Development",
    navTitle: "Website Design & Development",
    category: "development",
    icon: "layout",
    summary: "Custom-designed, mobile-friendly websites built around how your customers actually buy.",
    heroTitle: "A website built to your specifications, not squeezed into a template",
    heroSub:
      "We design and develop custom websites for businesses, nonprofits and professionals. Fast, easy to update, and built to turn visitors into calls, bookings and sales.",
    intro: [
      "Your website is often the first conversation a customer has with your business. If it loads slowly, looks dated on a phone or makes people hunt for your phone number, they leave. Most of them never come back.",
      "We start with what you need the site to do, whether that is more calls, more quote requests, more bookings or simply looking as professional online as you are in person. Then we design and build it around those goals. Every site is designed from scratch for your business, written in clean code, and handed over with an easy way for you to edit it.",
      "Because we also host and support websites, we build with the long run in mind: secure, fast, backed up and easy to grow when your business does.",
    ],
    benefits: [
      { title: "Designed for your customers", text: "Layouts, wording and calls to action planned around the people you want to reach and what you want them to do next." },
      { title: "Fast on every device", text: "Mobile-first builds, optimized images and lean code, so pages load quickly on phones and rank better in Google." },
      { title: "Easy for you to update", text: "Change text, photos, services and blog posts yourself, with no developer needed for everyday edits." },
      { title: "Ready for search from day one", text: "Clean page structure, titles, descriptions, sitemaps and local business details set up before launch." },
    ],
    included: [
      "Discovery session and sitemap planning",
      "Custom design for desktop, tablet and phone",
      "Copywriting help and page structure",
      "Contact, quote or booking forms that email you instantly",
      "Easy-to-use content editor",
      "On-page SEO and Google Business Profile guidance",
      "Accessibility checks (WCAG)",
      "SSL, domain and hosting setup",
      "Analytics so you can see what is working",
      "Training and 30 days of launch support",
    ],
    process: buildProcess,
    faqs: [
      { q: "How much does a custom website cost?", a: "It depends on the number of pages and features. Small informational sites usually start in the low thousands, while larger sites with custom features cost more. Our price calculator gives you an instant estimate range, and we confirm a fixed price after a free consultation." },
      { q: "How long does it take to build a website?", a: "Most small business websites take four to eight weeks from kickoff to launch. Timing depends mostly on how quickly content and feedback come back to us. Rush timelines are available." },
      { q: "Will I be able to update the website myself?", a: "Yes. We set up a simple editor and show you how to use it. If you would rather not, we can handle updates for you on a support plan." },
      { q: "Do you write the content?", a: "We can. Many clients give us rough notes and we turn them into clear, search-friendly page copy. You approve everything before it goes live." },
      { q: "Do I own my website?", a: "Yes. Once the project is paid in full, the design, content and code are yours. You are free to host it with us or anywhere else." },
      { q: "Can you redesign my existing website?", a: "Absolutely. We can keep what is working, fix what is not, and move your content across without losing your Google rankings." },
    ],
    related: ["ecommerce", "web-hosting", "seo", "website-redesign"],
    cta: "calculator",
    calculatorType: "marketing",
    portfolioTags: ["website"],
    seoTitle: "Custom Website Design & Development in Elkton, MD",
    seoDescription:
      "Custom, mobile-friendly websites designed and built in Elkton, Maryland. Fast, easy to update and built to bring in leads. Get an instant price estimate.",
  },
  {
    slug: "ecommerce",
    title: "eCommerce Website Development",
    navTitle: "eCommerce Websites",
    category: "development",
    icon: "cart",
    summary: "Online stores that are easy to shop, easy to manage and built to sell.",
    heroTitle: "Online stores that make buying from you easy",
    heroSub:
      "From a handful of products to full catalogs, we build eCommerce websites with secure checkout, inventory tools and the integrations your store runs on.",
    intro: [
      "Selling online is about more than a product grid and a Buy button. Shoppers expect fast pages, clear photos, simple checkout, delivery options and confirmation emails that arrive right away. Store owners need orders, stock and customers organized in one place.",
      "We build stores on the platform that fits your business, whether that is Shopify, WooCommerce or a fully custom build when your requirements go beyond what off-the-shelf tools can do. We set up payments, shipping, taxes and the emails your customers receive, and we connect the store to the tools you already use.",
      "After launch we can host, maintain and market your store, so you have one team to call about all of it.",
    ],
    benefits: [
      { title: "Checkout that converts", text: "Short, trustworthy checkout with cards, Apple Pay, Google Pay and PayPal, so fewer carts get abandoned." },
      { title: "Simple store management", text: "Add products, update stock, print packing slips and handle refunds from one dashboard." },
      { title: "Built to be found", text: "Search-friendly product pages, structured data and fast loading to help products show up in Google." },
      { title: "Secure by default", text: "SSL, PCI-compliant payment providers, regular updates and backups to protect your customers and your sales." },
    ],
    included: [
      "Store planning and platform recommendation",
      "Custom storefront design for desktop and mobile",
      "Product, category and variant setup",
      "Payment gateway setup (Stripe, PayPal, Square and others)",
      "Shipping rates, tax rules and discount codes",
      "Order, shipping and abandoned-cart emails",
      "Inventory, customer and order management",
      "Integrations with accounting, email marketing or shipping tools",
      "Analytics and conversion tracking",
      "Launch testing, training and post-launch support",
    ],
    process: buildProcess,
    faqs: [
      { q: "Shopify, WooCommerce or custom: which is right for me?", a: "Shopify suits most stores that want low maintenance. WooCommerce is great if you want full control and already use WordPress. A custom build makes sense for unusual pricing, subscriptions, B2B ordering or complex integrations. We will recommend the option that fits your products and budget." },
      { q: "Can you move my existing store to a new platform?", a: "Yes. We migrate products, customers and order history where the platforms allow it, and set up redirects so you keep your search rankings." },
      { q: "How do I get paid?", a: "Payments go directly from your payment provider (such as Stripe or PayPal) to your bank account. We never hold your money." },
      { q: "Can I sell subscriptions or digital products?", a: "Yes. Subscriptions, memberships, downloads, gift cards, pre-orders and local pickup can all be set up." },
      { q: "What does an online store cost?", a: "Use our price calculator for an instant estimate based on the features you need. We confirm a fixed quote after a free consultation." },
    ],
    related: ["web-design-development", "digital-marketing", "seo", "web-hosting"],
    cta: "calculator",
    calculatorType: "ecommerce",
    portfolioTags: ["ecommerce"],
    seoTitle: "eCommerce Website Development | Online Store Design in Elkton, MD",
    seoDescription:
      "Custom online stores with secure checkout, inventory tools and integrations. Shopify, WooCommerce and custom eCommerce development in Elkton, Maryland.",
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development (iOS & Android)",
    navTitle: "Mobile Apps (iOS & Android)",
    category: "development",
    icon: "smartphone",
    summary: "iPhone and Android apps, designed, built, published and supported by one team.",
    heroTitle: "Your app on iPhone and Android, built by one team from idea to App Store",
    heroSub:
      "We design, develop and publish mobile apps for iOS and Android, along with the backend, admin tools and support that keep them running.",
    intro: [
      "A good app idea needs more than code. It needs a clear plan for what goes into the first version, screens people understand without instructions, a reliable backend, and a path through Apple and Google's review process.",
      "We help you shape the idea into a focused first release, design it, and build it for both iPhone and Android, usually from a single cross-platform codebase to keep cost and timelines down, or fully native when performance demands it. We handle accounts, payments, push notifications, data and the admin dashboard you will use to manage it all.",
      "Then we submit it to the App Store and Google Play, and keep it updated as phones and operating systems change.",
    ],
    benefits: [
      { title: "One codebase, both platforms", text: "Cross-platform development gets you on iOS and Android faster and for less, without cutting corners on the experience." },
      { title: "A focused first version", text: "We help you decide what to launch with, so you can get real users sooner and improve based on feedback." },
      { title: "Everything behind the app", text: "Secure logins, databases, APIs, payments, notifications and an admin panel for your team." },
      { title: "Store submission handled", text: "We prepare listings, screenshots and privacy details, and guide your app through Apple and Google review." },
    ],
    included: [
      "Product discovery and feature prioritization",
      "User flows, wireframes and clickable prototype",
      "Custom UI design for iOS and Android",
      "Cross-platform or native development",
      "User accounts, profiles and secure sign-in",
      "Backend API, database and cloud hosting",
      "Push notifications, in-app purchases and payments",
      "Admin dashboard for your team",
      "Testing on real devices",
      "App Store and Google Play submission, plus post-launch support",
    ],
    process: buildProcess,
    faqs: [
      { q: "How much does it cost to build an app?", a: "Apps vary more than websites. A simple app with a few screens costs far less than one with accounts, payments and real-time features. Try our price calculator for an instant range, then we will scope it properly with you." },
      { q: "Do you build for both iPhone and Android?", a: "Yes. Most projects use a cross-platform framework so one codebase runs on both. If your app needs deep native features, we build natively." },
      { q: "Will you publish the app for me?", a: "Yes. We prepare everything for the App Store and Google Play and handle the submission. The apps are published under your developer accounts so you own them." },
      { q: "Can you sign an NDA?", a: "Of course. We are happy to sign a non-disclosure agreement before you share the details of your idea." },
      { q: "What happens after launch?", a: "Apps need updates as iOS and Android change. We offer support plans that cover updates, monitoring, fixes and new features." },
    ],
    related: ["web-app-development", "cloud-solutions", "web-design-development", "it-consulting"],
    cta: "calculator",
    calculatorType: "mobile",
    portfolioTags: ["mobile"],
    seoTitle: "Mobile App Development for iOS & Android | Elkton, MD",
    seoDescription:
      "Custom iPhone and Android app development, from idea and design to App Store launch and support. Get an instant app development cost estimate.",
  },
  {
    slug: "web-app-development",
    title: "Web Application & SaaS Development",
    navTitle: "Web Apps & SaaS",
    category: "development",
    icon: "appWindow",
    summary: "Custom portals, dashboards, internal tools and SaaS products that run in the browser.",
    heroTitle: "Custom web apps that fit the way your business works",
    heroSub:
      "Customer portals, booking systems, dashboards, internal tools and full SaaS products, built around your workflow instead of forcing you to change it.",
    intro: [
      "Many businesses outgrow spreadsheets and off-the-shelf software. Data lives in five places, staff copy information between systems, and the tools almost do what you need, but not quite.",
      "We build web applications that match your process: logins for customers and staff, the right permissions for each role, the reports you actually need, and connections to the software you already rely on. If you are building a software product to sell, we help you plan it, launch it and scale it with subscriptions and billing built in.",
      "Everything runs in a browser, so there is nothing to install. It works on desktop and mobile and is hosted securely in the cloud.",
    ],
    benefits: [
      { title: "Built around your workflow", text: "We map how work moves through your business, then build software that removes steps instead of adding them." },
      { title: "Secure accounts and roles", text: "Staff, customers and admins each see exactly what they should, with secure sign-in and audit trails." },
      { title: "Connected to your tools", text: "Integrations with payment providers, accounting, CRMs, email, SMS and other APIs." },
      { title: "Ready to scale", text: "Cloud infrastructure, performance testing and clean architecture so your app grows with you." },
    ],
    included: [
      "Discovery workshop and technical architecture plan",
      "Wireframes, UI design and clickable prototype",
      "Responsive frontend for desktop and mobile",
      "User accounts, roles and permissions",
      "Database design and custom API",
      "Admin dashboard and reporting",
      "Payments and subscription billing",
      "Third-party integrations",
      "Security review and performance testing",
      "Cloud hosting, launch and ongoing support",
    ],
    process: buildProcess,
    faqs: [
      { q: "What is the difference between a website and a web app?", a: "A website mostly shares information. A web app lets people do things: log in, manage data, book, order, collaborate or run part of your business." },
      { q: "Can you build a SaaS product for me to sell?", a: "Yes. We build multi-customer SaaS platforms with sign-up, subscription billing, team accounts and admin tools." },
      { q: "Who owns the code?", a: "You do, once the project is paid in full. We provide the source code and documentation." },
      { q: "Can you work with our existing software?", a: "Usually, yes. If your current systems have an API or export options, we can connect to them or migrate the data." },
      { q: "How do you price web app projects?", a: "We break projects into clear phases with fixed prices. Our calculator gives you a starting range, and we refine it after discovery." },
    ],
    related: ["mobile-app-development", "cloud-solutions", "it-consulting", "web-hosting"],
    cta: "calculator",
    calculatorType: "webapp",
    portfolioTags: ["webapp"],
    seoTitle: "Custom Web Application & SaaS Development | Elkton, MD",
    seoDescription:
      "Custom web apps, customer portals, dashboards, internal tools and SaaS products. Secure, scalable and built around your workflow. Get an instant estimate.",
  },
  {
    slug: "website-redesign",
    title: "Website Redesign & Rebranding",
    navTitle: "Redesign & Rebranding",
    category: "development",
    icon: "refresh",
    summary: "Give an outdated website, platform or app a modern look without losing your rankings.",
    heroTitle: "Refresh your website without starting your business over",
    heroSub:
      "We redesign websites, web platforms and apps with a modern look, clearer messaging and better performance, and we move everything across safely.",
    intro: [
      "An outdated website quietly costs you business. Visitors judge your company by it, and slow, cluttered or hard-to-use pages send them to a competitor.",
      "A redesign does not mean throwing away what works. We start with an audit of your current site, including traffic, rankings, what people click and what they ignore. Then we keep the good parts and fix the rest. If your brand is changing too, we can help with a refreshed logo, colors and typography that carry across your website, app and marketing.",
      "We migrate your content, set up redirects for every old address and check your search rankings after launch, so a new look does not cost you the visibility you have built.",
    ],
    benefits: [
      { title: "Keep your search rankings", text: "Page-by-page redirects and SEO preservation so Google traffic follows you to the new site." },
      { title: "A modern, consistent brand", text: "Updated visual identity applied across website, app, email and social profiles." },
      { title: "Faster and easier to use", text: "Cleaner navigation, faster pages and clearer calls to action based on real visitor behavior." },
      { title: "Priced by the page", text: "Informational site redesigns can be priced per page, so you only pay for what you need." },
    ],
    included: [
      "Audit of your current website or app",
      "Brand strategy and positioning review",
      "Optional new visual identity (logo, color, type)",
      "Redesign of existing pages and screens",
      "Content and data migration",
      "URL redirects and SEO preservation",
      "App store listing refresh for mobile apps",
      "Rollout plan and customer communication",
      "Launch support",
    ],
    process: buildProcess,
    faqs: [
      { q: "Will a redesign hurt my Google rankings?", a: "Not if it is done carefully. We map every old URL to its new home, keep valuable content and monitor rankings after launch." },
      { q: "Can you redesign just part of my site?", a: "Yes. We can refresh the homepage and key landing pages first and roll the rest out later." },
      { q: "Do you do logos and branding?", a: "Yes. We can refresh your existing brand or create a new visual identity as part of the redesign." },
      { q: "Can you redesign a mobile app or SaaS platform?", a: "Yes. We redesign web platforms and mobile apps, including design systems, migration and App Store relisting." },
    ],
    related: ["web-design-development", "seo", "ecommerce", "digital-marketing"],
    cta: "calculator",
    calculatorType: "rebrand_static",
    portfolioTags: ["branding", "website"],
    seoTitle: "Website Redesign & Rebranding Services | Elkton, MD",
    seoDescription:
      "Modernize your website, web platform or app without losing search rankings. Website redesign, rebranding and migration by V and J Web Design.",
  },

  // ───────────────────────── Hosting & Cloud ─────────────────────────
  {
    slug: "web-hosting",
    title: "Web Hosting",
    navTitle: "Web Hosting",
    category: "hosting",
    icon: "server",
    summary: "Fast, secure hosting with daily backups, free SSL and real people on the phone.",
    heroTitle: "Hosting that is fast, backed up and looked after",
    heroSub:
      "Secure web hosting for small businesses, with free SSL, daily backups, business email, 24/7 technical support and a 30-day free trial.",
    intro: [
      "Cheap hosting often gets expensive the day something goes wrong. When your site is down, you want answers quickly, from people who understand both the server and the website running on it.",
      "Our hosting plans run on modern NVMe-powered servers with free Let's Encrypt SSL certificates, browsable daily backups, a web application firewall and business email. Technical support is available around the clock, and because we are developers too, our team can help with more than the server. If a plugin breaks, a form stops sending or a page loads slowly, we can fix it.",
      "Every shared plan starts with a 30-day free trial, and moving from another host is free: your existing website can be migrated for you.",
    ],
    benefits: [
      { title: "Free SSL and security", text: "HTTPS on every site, a ModSecurity firewall, and spam and virus filtering for email." },
      { title: "Daily backups", text: "Browsable daily backups you can restore from the control panel, so a mistake is never permanent." },
      { title: "Free migration and a free trial", text: "Try any shared plan free for 30 days, and have your existing website moved over at no charge." },
      { title: "Support around the clock", text: "24/7 technical support with a one-hour response guarantee, plus our Elkton team for website help." },
    ],
    included: [
      "Fast NVMe storage",
      "Free Let's Encrypt SSL certificates",
      "Browsable daily backups",
      "Business email with webmail, spam and virus filtering",
      "ModSecurity web application firewall",
      "1-click installer for WordPress and 30+ apps",
      "99.9% uptime guarantee",
      "Free website migration",
      "Domain and full DNS management",
      "24/7 technical support",
    ],
    process: [
      { title: "Choose a plan", text: "Pick a plan online, or call us and we will help you choose the right one." },
      { title: "Start your free trial", text: "Order on our hosting store and your account is set up right away, with 30 days free on shared plans." },
      { title: "Move your site", text: "Already have a website? It can be migrated to your new account for free." },
      { title: "Stay up and running", text: "Daily backups, security and 24/7 support are included, so you can focus on your business." },
    ],
    faqs: [
      { q: "Can you move my website from my current host?", a: "Yes. Website migration is included free with our hosting plans. Your site's files and database are copied across, and we help you switch your domain over." },
      { q: "Is there a free trial?", a: "Yes. Every shared and semi-dedicated plan starts with a 30-day free trial, so you can try it before you pay." },
      { q: "Do I need hosting if you build my website?", a: "Every website needs hosting. You are welcome to host elsewhere, but hosting with us means one team is responsible for the whole thing." },
      { q: "Is business email included?", a: "Yes. Every plan includes email accounts at your own domain, such as you@yourbusiness.com." },
      { q: "What happens if my site gets hacked?", a: "Every plan has a web application firewall and browsable daily backups, so a damaged site can be restored to an earlier copy. Our team can also help clean up and secure the site itself." },
      { q: "Can I upgrade later?", a: "Yes. You can move to a larger plan as your website grows. Call us if you are not sure which plan is next." },
      { q: "Do you host WordPress?", a: "Yes. We host WordPress, custom sites, static sites and web applications." },
    ],
    related: ["backup-storage", "cloud-solutions", "web-design-development", "it-consulting"],
    cta: "hosting",
    hostingGroup: "shared",
    seoTitle: "Web Hosting with Free SSL, Backups & Local Support | Elkton, MD",
    seoDescription:
      "Fast, secure web hosting for small businesses with free SSL, automatic backups, business email, free migration and local support from Elkton, Maryland.",
  },
  {
    slug: "backup-storage",
    title: "Backup & Storage Solutions",
    navTitle: "Backup & Storage",
    category: "hosting",
    icon: "database",
    summary: "Automatic, encrypted off-site backup and cloud storage for your business data.",
    heroTitle: "Your business files, backed up automatically and stored safely off-site",
    heroSub:
      "Encrypted cloud backup and storage for computers, servers and websites, so a failed drive, ransomware or a simple mistake never costs you your data.",
    intro: [
      "Most businesses do not think about backups until the day they need one. A laptop is stolen, a server drive fails, ransomware locks every file, or someone deletes the wrong folder. Without a tested backup, that data is gone.",
      "We set up automatic, encrypted backups of your computers, servers, websites and cloud accounts, stored off-site with multiple versions so you can go back to any point in time. You can also use our storage for shared files, archives and large media without running out of space.",
      "We monitor your backups, alert you if anything fails, and test restores, because a backup that has never been restored is only a hope.",
    ],
    benefits: [
      { title: "Automatic and monitored", text: "Backups run on a schedule without anyone remembering to press a button, and we are alerted if one fails." },
      { title: "Encrypted and off-site", text: "Data is encrypted in transit and at rest, and stored away from your office so fire, flood or theft cannot take both copies." },
      { title: "Ransomware recovery", text: "Versioned backups let us restore clean files from before an attack." },
      { title: "Storage that grows with you", text: "Plans from gigabytes to terabytes, with room to add space as your data grows." },
    ],
    included: [
      "Backup plan based on your data and systems",
      "Workstation, server and website backup",
      "Microsoft 365 and Google Workspace backup",
      "Encryption in transit and at rest",
      "Version history and retention options",
      "Failure alerts and monitoring",
      "Periodic restore testing",
      "Secure cloud file storage and sharing",
      "Disaster recovery planning",
    ],
    process: itProcess,
    faqs: [
      { q: "What should I back up?", a: "Anything you cannot easily recreate: accounting files, customer records, documents, email, photos, your website and any server data. We will help you make a list." },
      { q: "Is cloud backup secure?", a: "Yes. Data is encrypted before it leaves your device and stays encrypted in storage. Access is restricted and logged." },
      { q: "How quickly can I get files back?", a: "Individual files can usually be restored within minutes. Full system recovery depends on data size, and we plan for your recovery time when we set things up." },
      { q: "Do you back up Microsoft 365 or Google Workspace?", a: "Yes. Their built-in retention is limited, and third-party backup protects you from accidental deletion and account compromise." },
    ],
    related: ["cloud-solutions", "web-hosting", "it-consulting", "computer-networking"],
    cta: "consult",
    seoTitle: "Cloud Backup & Storage Solutions for Business | Elkton, MD",
    seoDescription:
      "Automatic, encrypted off-site backup and cloud storage for business computers, servers, websites and Microsoft 365. Monitored and tested.",
  },
  {
    slug: "cloud-solutions",
    title: "Cloud Solutions",
    navTitle: "Cloud Solutions",
    category: "hosting",
    icon: "cloud",
    summary: "Cloud migration, cloud servers, Microsoft 365 and Google Workspace, set up right.",
    heroTitle: "Move your business to the cloud, without the headaches",
    heroSub:
      "We plan, migrate and manage cloud servers, email, file sharing and business apps so your team can work securely from anywhere.",
    intro: [
      "The cloud can cut costs, make remote work easy and remove the risk of a server closet in the back office. It can also become expensive and confusing if it is set up without a plan.",
      "We help you decide what belongs in the cloud and which provider fits, then do the move for you. That includes Microsoft 365 or Google Workspace for email and files, cloud servers on AWS, Azure, Google Cloud or DigitalOcean, and hosting for your custom applications.",
      "Once you are there, we manage security, user accounts, costs and backups, so the cloud keeps working for you.",
    ],
    benefits: [
      { title: "Work from anywhere", text: "Secure access to email, files and apps from the office, home or on the road." },
      { title: "Lower upfront costs", text: "Replace aging servers with predictable monthly costs you can scale up or down." },
      { title: "Security built in", text: "Multi-factor sign-in, access controls, encryption and backups configured from day one." },
      { title: "Careful migrations", text: "Planned moves with testing and scheduled cutovers, keeping disruption to a minimum." },
    ],
    included: [
      "Cloud readiness assessment",
      "Microsoft 365 and Google Workspace setup",
      "Email and file migration",
      "Cloud server deployment (AWS, Azure, Google Cloud, DigitalOcean)",
      "Application hosting and containerization",
      "Identity, multi-factor sign-in and access policies",
      "Cost monitoring and optimization",
      "Cloud backup and disaster recovery",
      "Ongoing management and support",
    ],
    process: itProcess,
    faqs: [
      { q: "Microsoft 365 or Google Workspace?", a: "Both are excellent. Microsoft 365 suits teams that live in Word, Excel and Outlook. Google Workspace is simpler and very collaborative. We will recommend one based on how your team works." },
      { q: "Will we lose email during a migration?", a: "No. We migrate mailboxes in the background and switch over at a planned time, typically outside business hours." },
      { q: "Is the cloud secure?", a: "Major cloud providers are very secure, but configuration matters. We set up multi-factor sign-in, permissions and backups properly." },
      { q: "Can you manage our cloud costs?", a: "Yes. We review usage, remove waste and set alerts so your bill does not surprise you." },
    ],
    related: ["backup-storage", "it-consulting", "web-hosting", "computer-networking"],
    cta: "consult",
    seoTitle: "Cloud Solutions, Migration & Microsoft 365 Setup | Elkton, MD",
    seoDescription:
      "Cloud migration, Microsoft 365 and Google Workspace setup, cloud servers and managed cloud services for businesses in Elkton, MD and nearby.",
  },

  // ───────────────────────── Growth ─────────────────────────
  {
    slug: "digital-marketing",
    title: "Digital Marketing",
    navTitle: "Digital Marketing",
    category: "growth",
    icon: "megaphone",
    summary: "Google Ads, social media, email and landing pages that bring in customers you can measure.",
    heroTitle: "Marketing that brings in customers, and shows you exactly where they came from",
    heroSub:
      "Google Ads, social media advertising, email marketing and landing pages, managed by the same team that builds and tracks your website.",
    intro: [
      "Marketing only works if you can see what it returns. Too many businesses spend on ads and posts without knowing which ones lead to calls, bookings or sales.",
      "We set up tracking first, so every call, form and purchase can be tied back to where it came from. Then we run campaigns on the channels your customers actually use: Google Search, Facebook and Instagram, email and local listings. Because we build websites too, we can create landing pages designed specifically to convert your ad traffic.",
      "You get clear monthly reports in plain English, showing what was spent, what came in, and what we are changing next.",
    ],
    benefits: [
      { title: "Measured from the start", text: "Call tracking, form tracking and conversion setup, so you know which marketing is working." },
      { title: "Landing pages that convert", text: "Dedicated pages built for each campaign instead of sending ad clicks to your homepage." },
      { title: "Local focus", text: "Campaigns targeted at the towns and customers you serve, with no wasted clicks from across the country." },
      { title: "Plain-English reporting", text: "Monthly results you can understand, and a team you can call to talk them through." },
    ],
    included: [
      "Marketing audit and strategy",
      "Google Ads setup and management",
      "Facebook and Instagram advertising",
      "Social media content planning",
      "Email marketing campaigns and automation",
      "Landing page design and A/B testing",
      "Call and conversion tracking",
      "Google Business Profile optimization",
      "Monthly reporting and review calls",
    ],
    process: [
      { title: "Audit", text: "We review your current marketing, website and competitors to find the quickest wins." },
      { title: "Plan", text: "You get a strategy with channels, budget, targets and how we will measure success." },
      { title: "Launch", text: "We set up tracking, build landing pages and launch campaigns." },
      { title: "Improve", text: "We optimize every month and report back in plain English." },
    ],
    faqs: [
      { q: "How much should I spend on ads?", a: "It depends on your market and goals. Many local businesses start with a modest monthly ad budget and scale up once results are proven. We will recommend a starting point." },
      { q: "Do I have to sign a long contract?", a: "No long-term lock-in. We earn your business month by month." },
      { q: "How soon will I see results?", a: "Paid ads can bring in leads within days of launch. Social and email build over weeks and months." },
      { q: "Who owns the ad accounts?", a: "You do. We manage them on your behalf, and you keep full access and all the data." },
    ],
    related: ["seo", "web-design-development", "ecommerce", "website-redesign"],
    cta: "consult",
    seoTitle: "Digital Marketing, Google Ads & Social Media | Elkton, MD",
    seoDescription:
      "Google Ads, social media advertising, email marketing and landing pages with clear tracking and reporting, for businesses in Elkton, MD and beyond.",
  },
  {
    slug: "seo",
    title: "SEO Services",
    navTitle: "SEO Services",
    category: "growth",
    icon: "search",
    summary: "Local and technical SEO that helps customers find you on Google and in Maps.",
    heroTitle: "Get found on Google by the customers already searching for you",
    heroSub:
      "Local SEO, technical SEO and content that helps your business show up in Google Search and Maps for the services and towns you care about.",
    intro: [
      "When someone near you searches for what you do, the businesses at the top of Google and in the map results get the calls. Everyone else competes for what is left.",
      "Our SEO work starts with the technical foundations: fast pages, clean structure, correct local business details and a site Google can crawl easily. From there we build the pages and content that answer what your customers are searching, optimize your Google Business Profile, and earn the reviews and local citations that build trust.",
      "Because we are developers, we fix the technical issues ourselves instead of sending you a report full of problems to solve.",
    ],
    benefits: [
      { title: "Local search and Maps", text: "Google Business Profile optimization, local citations and location pages for the towns you serve." },
      { title: "Technical fixes included", text: "Speed, mobile usability, structured data and crawl errors, fixed directly by our developers." },
      { title: "Content that ranks", text: "Service pages and articles targeted at the searches that bring in real customers." },
      { title: "Honest reporting", text: "Rankings, traffic and leads tracked month to month. No guaranteed-number-one promises." },
    ],
    included: [
      "SEO audit and keyword research",
      "Technical SEO fixes (speed, structure, schema)",
      "On-page optimization of titles, headings and content",
      "Google Business Profile optimization",
      "Local citations and directory listings",
      "Location and service page creation",
      "Content writing and blog strategy",
      "Review generation guidance",
      "Monthly ranking, traffic and lead reports",
    ],
    process: [
      { title: "Audit", text: "We check your website, rankings, competitors and local listings to find what is holding you back." },
      { title: "Fix", text: "Our developers resolve technical issues and optimize your key pages." },
      { title: "Build", text: "We add the content, listings and local signals that grow your visibility." },
      { title: "Measure", text: "You get monthly reports showing rankings, traffic and the leads SEO brings in." },
    ],
    faqs: [
      { q: "How long does SEO take?", a: "Most businesses see meaningful movement in three to six months. Technical fixes and Google Business Profile improvements can help sooner." },
      { q: "Can you guarantee the number one spot?", a: "No honest SEO company can. Google controls the rankings. What we can promise is solid work, clear reporting and steady improvement." },
      { q: "Do you do local SEO for businesses outside Elkton?", a: "Yes. We help businesses across Maryland, Delaware and beyond rank in their own local areas." },
      { q: "Is SEO included when you build my website?", a: "Every site we build includes on-page SEO basics. Ongoing SEO, which means content, local listings and continued optimization, is a separate monthly service." },
    ],
    related: ["digital-marketing", "web-design-development", "website-redesign", "ecommerce"],
    cta: "consult",
    seoTitle: "SEO Services & Local SEO in Elkton, MD | Get Found on Google",
    seoDescription:
      "Local SEO, technical SEO and content that helps businesses in Elkton, Cecil County and beyond rank in Google Search and Maps.",
  },

  // ───────────────────────── IT Services ─────────────────────────
  {
    slug: "it-consulting",
    title: "IT Consulting",
    navTitle: "IT Consulting",
    category: "it",
    icon: "compass",
    summary: "Straight answers and a clear technology plan from people who build and run systems every day.",
    heroTitle: "Technology advice in plain English from people who build it every day",
    heroSub:
      "IT strategy, security reviews, software selection and project planning for small and growing businesses, with no jargon and no sales pressure.",
    intro: [
      "Technology decisions are expensive to get wrong. Buy the wrong software, skip a security basic or put off an aging server, and the cost shows up later as downtime, data loss or wasted subscriptions.",
      "We act as your technology advisor. We review what you have, understand where your business is going, and give you a practical plan: what to fix now, what can wait, and what it will cost. Because our team designs software, runs servers and supports networks, our advice is grounded in how things actually work.",
      "Need help carrying out the plan? We can do the work, or coordinate with your existing vendors.",
    ],
    benefits: [
      { title: "A clear technology roadmap", text: "Priorities, timelines and budgets for the next 12 to 36 months." },
      { title: "Security you can explain", text: "Reviews of passwords, backups, access and devices, with fixes ranked by risk." },
      { title: "Better buying decisions", text: "Independent help choosing software, hardware and vendors that fit your needs." },
      { title: "One partner for all of it", text: "From planning to websites, cloud, networks and phones, we can implement what we recommend." },
    ],
    included: [
      "Technology and security assessment",
      "IT roadmap and budget planning",
      "Software and vendor selection",
      "Cybersecurity review and policies",
      "Business continuity and disaster recovery planning",
      "Digital transformation and automation advice",
      "Project management for technology rollouts",
      "Ongoing advisory retainer (optional)",
    ],
    process: itProcess,
    faqs: [
      { q: "Do you offer one-time consultations?", a: "Yes. You can book a single assessment, or keep us on an ongoing advisory basis." },
      { q: "We already have an IT provider. Can you still help?", a: "Yes. We can provide a second opinion, plan a specific project, or work alongside your current provider." },
      { q: "What size businesses do you work with?", a: "Mostly small and growing businesses, from solo professionals to teams of around a hundred." },
      { q: "Can you help with cybersecurity requirements from insurers?", a: "Yes. We help you put the controls in place that cyber insurance applications commonly ask for, such as multi-factor sign-in, backups and endpoint protection." },
    ],
    related: ["cloud-solutions", "computer-networking", "backup-storage", "voip"],
    cta: "consult",
    seoTitle: "IT Consulting for Small Businesses | Elkton, MD",
    seoDescription:
      "IT strategy, cybersecurity reviews, software selection and technology planning for small businesses in Elkton, Cecil County and nearby Delaware.",
  },
  {
    slug: "computer-networking",
    title: "Computer Networking",
    navTitle: "Computer Networking",
    category: "it",
    icon: "network",
    summary: "Reliable office networks, Wi-Fi, cabling and firewalls, installed and supported locally.",
    heroTitle: "Office networks and Wi-Fi that just work",
    heroSub:
      "Network design, structured cabling, business Wi-Fi, firewalls and VPNs for offices, shops and warehouses in Elkton and the surrounding area.",
    intro: [
      "A slow or unreliable network drags down everything else: dropped calls, card machines that will not connect, files that take forever to open, and Wi-Fi that dies in the back room.",
      "We design and install business networks properly, with the right switches, access points and firewall for your space, tidy structured cabling and separate networks for staff, guests and devices. We set up secure remote access so your team can reach office resources from anywhere.",
      "Everything is labeled and documented, and we can monitor your network so problems are often fixed before you notice them.",
    ],
    benefits: [
      { title: "Wi-Fi that covers every corner", text: "Site surveys and properly placed access points for strong coverage throughout your space." },
      { title: "Secure by design", text: "Business-grade firewalls, separate guest and device networks and secure VPN access." },
      { title: "Clean, documented installs", text: "Structured cabling, labeled ports and network diagrams you can hand to anyone." },
      { title: "Local, on-site service", text: "We come to you across Cecil County and the surrounding area." },
    ],
    included: [
      "Network assessment and Wi-Fi site survey",
      "Network design and equipment selection",
      "Structured cabling (Cat6/Cat6a) and patch panels",
      "Business Wi-Fi installation",
      "Firewall setup and security policies",
      "Guest and device network separation (VLANs)",
      "VPN and secure remote access",
      "Network monitoring and maintenance",
      "Documentation and diagrams",
    ],
    process: itProcess,
    faqs: [
      { q: "Do you install network cabling?", a: "Yes. We run structured Cat6 and Cat6a cabling, install patch panels and racks, and label and test every run." },
      { q: "Why is my Wi-Fi slow in some rooms?", a: "Usually because of access point placement, interference or consumer-grade equipment. A site survey tells us exactly what is needed." },
      { q: "Can you set up remote access for staff?", a: "Yes. We configure secure VPN or zero-trust access so your team can reach office resources safely from home." },
      { q: "Do you work on weekends or after hours?", a: "We can schedule installs outside business hours to avoid disrupting your team." },
    ],
    related: ["voip", "it-consulting", "computer-repair", "cloud-solutions"],
    cta: "consult",
    seoTitle: "Business Networking, Wi-Fi & Network Cabling | Elkton, MD",
    seoDescription:
      "Business network design, structured cabling, Wi-Fi, firewalls and VPNs installed and supported in Elkton, Cecil County and nearby Delaware.",
  },
  {
    slug: "computer-repair",
    title: "Computer Repair",
    navTitle: "Computer Repair",
    category: "it",
    icon: "wrench",
    summary: "Fast, honest repair for desktops, laptops and Macs, for homes and businesses.",
    heroTitle: "Computer repair you can trust, with honest answers and no runaround",
    heroSub:
      "Desktop, laptop and Mac repair, virus removal, upgrades and data recovery for homes and businesses in and around Elkton.",
    intro: [
      "When your computer stops working, everything stops with it. You need a clear diagnosis, an honest price and your machine back quickly.",
      "We repair Windows PCs, laptops and Macs, from slow computers and virus infections to failed drives, broken screens and machines that will not start. We tell you what is wrong and what it will cost before we do any work, and if a repair is not worth it, we will say so.",
      "For businesses, we can also set up new computers, move data from old machines and keep your devices updated and protected.",
    ],
    benefits: [
      { title: "Honest diagnosis", text: "We explain the problem and the price before any repair begins." },
      { title: "Your data comes first", text: "We take care to protect your files and can recover data from failing drives." },
      { title: "Speed-up upgrades", text: "SSD and memory upgrades that can make an older computer feel new again." },
      { title: "Business device setup", text: "New computer setup, data transfer and security software for your team." },
    ],
    included: [
      "Diagnostics for PCs, laptops and Macs",
      "Virus, malware and pop-up removal",
      "Slow computer tune-ups",
      "Hard drive and SSD replacement and upgrades",
      "Memory (RAM) upgrades",
      "Screen, keyboard and battery replacement",
      "Operating system installs and repairs",
      "Data backup, transfer and recovery",
      "New computer setup for homes and businesses",
    ],
    process: [
      { title: "Tell us what is wrong", text: "Call or send a message describing the problem. Many issues can be diagnosed quickly." },
      { title: "Diagnose", text: "We find the cause and give you a clear price before doing any work." },
      { title: "Repair", text: "With your approval, we fix it, test it and protect your data along the way." },
      { title: "Get back to work", text: "Pick up your computer, or ask about on-site service for businesses." },
    ],
    faqs: [
      { q: "How much does a computer repair cost?", a: "It depends on the problem. We diagnose first and give you a price before any repair, so there are no surprises." },
      { q: "Can you recover files from a dead computer?", a: "Often, yes. If the drive is healthy we can usually copy your files. Failing drives may need more advanced recovery." },
      { q: "Do you repair Macs?", a: "Yes. We repair and upgrade many Mac models, as well as Windows desktops and laptops." },
      { q: "Is it worth repairing an old computer?", a: "Sometimes an SSD upgrade makes an old machine feel new. Other times replacement is better value. We will give you an honest recommendation." },
    ],
    related: ["computer-networking", "backup-storage", "it-consulting", "voip"],
    cta: "consult",
    seoTitle: "Computer Repair in Elkton, MD | PC, Laptop & Mac Repair",
    seoDescription:
      "Honest computer repair in Elkton, MD: virus removal, SSD upgrades, screen and battery replacement, data recovery and new computer setup.",
  },
  {
    slug: "voip",
    title: "VoIP Phone Services",
    navTitle: "VoIP Phone Services",
    category: "it",
    icon: "phone",
    summary: "Modern business phone systems that ring on desk phones, cell phones and computers.",
    heroTitle: "A business phone system that goes wherever you do",
    heroSub:
      "Cloud VoIP phone systems with auto-attendants, call forwarding, voicemail-to-email and mobile apps, set up and supported by a local team.",
    intro: [
      "Traditional phone lines are expensive and inflexible. When staff work from home or on the road, calls get missed and customers end up in voicemail.",
      "A cloud VoIP phone system lets your business number ring on desk phones, cell phones and computers at the same time. Callers hear a professional greeting and menu, calls route to the right person or team, and voicemails arrive in your email. You can usually keep your existing phone numbers.",
      "We recommend the right system, configure your call flows, install the phones, make sure your network is ready for voice, and support you after go-live.",
    ],
    benefits: [
      { title: "Keep your numbers", text: "We port your existing phone numbers so customers can still reach you the same way." },
      { title: "Answer from anywhere", text: "Desk phones, mobile apps and computer softphones all ring on the same business line." },
      { title: "Sound bigger than you are", text: "Auto-attendants, call queues, hold music and business-hours routing." },
      { title: "Clear call quality", text: "We check and tune your network so voice calls stay crisp and do not drop." },
    ],
    included: [
      "Phone system needs assessment",
      "Number porting from your current carrier",
      "Auto-attendant and call-flow setup",
      "Desk phone installation and configuration",
      "Mobile and desktop app setup",
      "Voicemail-to-email and call recording",
      "Call queues, ring groups and business hours",
      "Network readiness check (QoS)",
      "Staff training and ongoing support",
    ],
    process: itProcess,
    faqs: [
      { q: "Can I keep my current phone number?", a: "In almost all cases, yes. We handle the porting process with your current carrier." },
      { q: "Will my internet connection handle VoIP?", a: "Most business internet connections can. We test your connection and configure your network to prioritize voice traffic." },
      { q: "Can my phones ring on my cell?", a: "Yes. Business calls can ring on desk phones, a mobile app and a computer at the same time, and you can call out showing your business number." },
      { q: "Does VoIP work during a power outage?", a: "Desk phones need power and internet, but calls can automatically forward to cell phones when the office is offline." },
    ],
    related: ["computer-networking", "it-consulting", "cloud-solutions", "computer-repair"],
    cta: "consult",
    seoTitle: "VoIP Business Phone Systems | Elkton, MD & Cecil County",
    seoDescription:
      "Cloud VoIP phone systems for small businesses: keep your number, answer from anywhere, auto-attendants and voicemail-to-email. Local setup and support.",
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
export const servicesIn = (cat: ServiceCategory) => services.filter((s) => s.category === cat);
