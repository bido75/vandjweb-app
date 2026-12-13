export type Block = { h2: string } | { p: string } | { ul: string[] } | { cta: "calculator" | "hosting" | "quote" };
export type Post = { slug: string; title: string; description: string; date: string; readMinutes: number; body: Block[] };

export const posts: Post[] = [
  {
    slug: "how-much-does-a-website-cost",
    title: "How much does a website cost in 2026?",
    description: "What drives the price of a small business website, typical ranges, and how to get an estimate for your own project.",
    date: "2026-09-21",
    readMinutes: 6,
    body: [
      { p: "It is the first question almost everyone asks us, and the honest answer is: it depends on what the website needs to do. A five-page site that tells people who you are and how to reach you is a very different project from an online store or a customer portal. Here is what actually drives the price, so you can budget with confidence." },
      { h2: "The four things that move the price most" },
      { ul: [
        "Number of pages and templates. More unique page layouts mean more design and build time.",
        "Features. Online payments, booking, user accounts, search, integrations and custom calculators each add work.",
        "Content. Writing copy, sourcing photos and migrating content from an old site all take time.",
        "Timeline. A rush delivery means reprioritizing other work, and that usually costs more.",
      ] },
      { h2: "Typical project types" },
      { p: "Simple informational websites are often priced per page and are the most affordable option for new businesses. Marketing websites with custom design, forms and SEO setup cost more, because more planning and design goes into converting visitors. eCommerce stores add products, checkout, shipping and taxes. Web applications and mobile apps are custom software, so they sit at the top of the range." },
      { h2: "Hidden costs to ask about" },
      { ul: [
        "Hosting, domain and email, which are monthly or yearly costs, not one-off.",
        "Plugin, theme or platform subscriptions.",
        "Ongoing updates, security and backups.",
        "Changes after launch and who makes them.",
      ] },
      { p: "A good quote spells all of this out. Ours are itemized by phase, so you can see exactly where the money goes and remove anything you do not need." },
      { h2: "Get a number for your own project" },
      { p: "We built a free price calculator using the same rate card our team uses to write real quotes. Pick your project type, choose the features you need, and you will get an instant estimated range. When you are ready, send it to us and we will turn it into a fixed quote after a free consultation." },
      { cta: "calculator" },
    ],
  },
  {
    slug: "shared-vs-managed-hosting",
    title: "Shared vs. managed hosting: which one does your business need?",
    description: "A plain-English comparison of shared and managed web hosting, and how to choose the right plan.",
    date: "2026-09-14",
    readMinutes: 5,
    body: [
      { p: "Every website lives on a server somewhere. The type of hosting you choose affects how fast your site loads, how secure it is, and how much of the maintenance lands on your plate." },
      { h2: "Shared hosting" },
      { p: "With shared hosting, your website sits on a server alongside other websites, and the server's resources are shared. It is the most affordable option and works well for small business websites with modest traffic. The host keeps the server running, but keeping your website itself updated is usually your job." },
      { h2: "Managed hosting" },
      { p: "Managed hosting adds a team that looks after your website, not just the server. That typically includes software and plugin updates, performance tuning, uptime monitoring, more frequent backups and faster support. It costs more, but it saves time and reduces the risk of a broken or hacked site." },
      { h2: "How to choose" },
      { ul: [
        "If your site is simple and someone on your team is comfortable updating it, shared hosting is usually enough.",
        "If your website brings in leads or sales every day, managed hosting is worth it.",
        "If you run an online store or web app, choose managed hosting or a dedicated cloud setup.",
      ] },
      { p: "Whatever you choose, make sure SSL, automatic backups and real support are included. Those are the three things you will be glad you had the day something goes wrong." },
      { cta: "hosting" },
    ],
  },
  {
    slug: "why-small-businesses-switch-to-voip",
    title: "Why small businesses are switching to VoIP phone systems",
    description: "How cloud phone systems work, what they cost compared with traditional lines, and what to check before you switch.",
    date: "2026-09-07",
    readMinutes: 5,
    body: [
      { p: "Traditional business phone lines were built for a world where everyone sat at the same desk every day. VoIP, which stands for Voice over Internet Protocol, moves your phone system to the cloud, and it fits the way most small businesses work now." },
      { h2: "What changes when you switch" },
      { ul: [
        "Your business number can ring on desk phones, cell phones and computers at the same time.",
        "Callers hear a professional greeting and menu that routes them to the right person.",
        "Voicemails arrive in your email as audio files.",
        "Adding a new staff member takes minutes, not a technician visit.",
      ] },
      { h2: "Can I keep my number?" },
      { p: "In almost all cases, yes. Your existing numbers are transferred, or ported, from your current carrier. Customers keep calling the same number they always have." },
      { h2: "What to check before you switch" },
      { ul: [
        "Your internet connection. Voice needs a stable connection, and your network should prioritize voice traffic.",
        "Your call flows. Plan who answers what, and what happens after hours.",
        "Power and internet outages. Set calls to forward to cell phones automatically if the office goes offline.",
      ] },
      { p: "We handle the whole switch: choosing a system, porting your numbers, setting up call flows, installing phones and tuning your network for clear calls." },
      { cta: "quote" },
    ],
  },
];

export const postBySlug = (slug: string) => posts.find((p) => p.slug === slug);
