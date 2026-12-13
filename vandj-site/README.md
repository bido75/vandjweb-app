# vandjwebdesign.com: marketing website

The public website for **V and J Web Design and Hosting**: service landing pages, hosting plans that link to the V and J hosting store, an instant website and app price calculator, portfolio, blog and lead capture. Built with Next.js 14 (App Router), TypeScript and Tailwind CSS.

It works together with the quote platform in `../quote-platform`:

- The **price calculator** loads live prices from the quote platform's rate card (`/api/public/estimator`). Change a price in the admin, and the website updates within about five minutes. A bundled snapshot (`content/rate-card.snapshot.json`) is used if the platform is unreachable.
- **Calculator leads and quote requests** are forwarded to the quote platform's Requests inbox, emailed to the team, and confirmed to the visitor by email. If the platform is down, the email still goes out, so no lead is lost.
- **Find my quotes** embeds the platform's client portal.

## Run locally

```bash
npm install
cp .env.example .env.local      # fill in what you have; everything is optional in development
npm run dev                     # http://localhost:3000
```

Development and production intentionally use separate build directories: `.next-dev` for `next dev` and `.next` for `next build`/`next start`. This prevents a production build from replacing CSS and JavaScript assets underneath a running development server. If a local page ever appears as unstyled HTML after switching branches or upgrading dependencies, run `npm run dev:fresh` once to clear both caches and restart development.

### Browser console troubleshooting

- `data-gr-ext-*` attribute warnings and `[DEFAULT]: WARN : Using DEFAULT root logger` come from Grammarly, not the website. Root attribute differences are safely ignored while application hydration errors still fail the browser suite.
- `Download the React DevTools` is a normal development-only message.
- A request to `127.0.0.1:9/api/public/estimator` means an old test bundle or environment is still running. That address is not used by the application. Stop all development servers, run `npm run dev:fresh`, and check that `NEXT_PUBLIC_QUOTE_API_URL` is either absent or points to the real quote API.

To test with the quote platform, run it on port 5000 (see `../quote-platform/README.md`) and set:

```
NEXT_PUBLIC_QUOTE_API_URL=http://localhost:5000
QUOTE_API_URL=http://localhost:5000
QUOTE_API_SITE_KEY=<same value as SITE_API_KEY in the platform>
```

Without `RESEND_API_KEY`, emails are printed to the terminal instead of sent.

Useful scripts: `npm run typecheck`, `npm run build`, `npm run test:e2e`, `npm run pricing:parity`, and `npm run sync-rate-card` (refreshes the offline price snapshot from the live platform).

The Playwright suite runs against both `next dev` and `next start`. It scans every sitemap route plus the 404 page for missing compiled CSS/JavaScript, CSP and browser errors, placeholder copy, horizontal overflow at 375px, and headings over three lines at 1440px. It also completes the calculator with a mocked lead endpoint and validates hosting and affiliate links. The pricing-parity script checks 528 combinations against the Python pricing engine in `../quote-platform/backend`.

## Editing content

Almost everything is plain data in `content/` and `lib/site.ts`. You rarely need to touch page code.

| What | Where |
|---|---|
| Phone, email, address, service area, hours, announcement bar, logo | `lib/site.ts` |
| The 14 service landing pages (copy, FAQs, included items, SEO titles) | `content/services.ts` (add an entry and a new page exists) |
| Hosting plans, prices, order links, comparison table | `content/hosting.ts` |
| Recommended partner providers (referral links) | `content/partners.ts` |
| Portfolio case studies | `content/portfolio.ts` |
| Blog posts | `content/blog.ts` |
| Testimonials (hidden while empty) | `content/testimonials.ts` |
| Local town pages | `content/towns.ts` |
| Home page FAQs | `content/faqs.ts` |
| Privacy, terms, hosting terms, refunds, accessibility | `content/legal.ts` |
| Brand colors and fonts | `tailwind.config.ts` (colors), `@fontsource-variable/schibsted-grotesk` imported in `app/layout.tsx` (font) |

Everything still marked as a placeholder is listed in `../CONTENT_TODO.md`.

## Hosting: the store and partners

Hosting is sold through the V and J hosting store at **vandjwebdesign.net** (a ResellersPanel store). This website shows the plans and sends customers there to order; the store handles checkout, billing, account setup and the client control panel.

- **Plans, prices and order links** live in `content/hosting.ts`. They were copied from the store's compare pages on the date in `PRICES_CHECKED`. **When you change a price in the ResellersPanel control panel, update it here too** and bump the date. Each "Start free trial" / "Order now" button links to the store's order page for that plan (`/order/?s_id=265929&plan=…`).
- **Hosting client login** links (header menu, footer, hosting page) go to the store.
- **Recommended partners** (currently iFastNet) live in `content/partners.ts`. Partner links open in a new tab, are marked `rel="sponsored"` as Google requires for affiliate links, and are shown with a commission disclosure, as the FTC requires. Add a partner only when you have its referral URL. Don't list partner prices.
- **Later option:** load plan prices automatically with the ResellersPanel API (`products/get_plans`), called from the server only, with the API password kept in an environment variable. Worth doing if prices change often.

## Deploy

**Vercel or Netlify (simplest):** import the `website` folder as a project, add the environment variables from `.env.example`, deploy. Point `vandjwebdesign.com` at it.

Note: the lead and contact forms use a simple in-memory rate limiter, which is per instance on serverless platforms. For stricter limits there, swap `lib/rate-limit.ts` for Upstash Redis or your platform's rate limiting.

**Docker / your own server:** from the repository root, `docker compose up --build` runs the website, the quote platform and Postgres together (see `../docker-compose.yml`). The website image uses Next.js standalone output. Put a reverse proxy such as Caddy or nginx in front for HTTPS:

- `vandjwebdesign.com` → `website:3000`
- `quotes.vandjwebdesign.com` → the quote platform's `frontend` container

`NEXT_PUBLIC_*` variables are compiled into the browser bundle, so set them at **build** time (the Dockerfile takes them as build args).

## Analytics and events

Set `NEXT_PUBLIC_GA_ID` (GA4) or `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`. Scripts load only after the visitor accepts the cookie banner. Events tracked: `hero_estimator_change`, `calculator_started`, `calculator_step_N`, `calculator_print`, `calculator_lead_submitted`, `quote_request_submitted`, `contact_submitted`, `hosting_order_click`, `partner_click`, `click_to_call`, `click_email`. UTM parameters, the landing page and the referrer are attached to every lead email.

## Built in

Security headers (CSP, HSTS and more) in `next.config.mjs`, honeypot and rate limiting on every form, server-side validation, JSON-LD structured data (business, services, FAQs, breadcrumbs, blog posts), sitemap, robots.txt, social share image, skip link, visible focus styles, reduced-motion support, and a print / save-as-PDF layout for calculator estimates.
