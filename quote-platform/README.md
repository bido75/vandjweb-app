# V and J Web Design and Hosting — Quote Platform

A full-stack quoting system for web, e-commerce, SaaS, mobile, static-site and rebranding projects.

- **Client portal (public):** request a quote, and later find, view and download published quotes.
- **Admin area (login required):** build itemized quotes, review incoming requests, manage saved quotes.
- **Super admin:** additionally edits the rate card (prices, multipliers, project types, terms) and team members.

Stack: **Flask + SQLAlchemy** (API, auth, pricing engine) · **React + Vite** (UI) · SQLite for local dev, PostgreSQL in production.

---

## Features

| Area | What it does |
|---|---|
| Request form | Name, company, email, phone, project name, project type, page count (for per-page types), timeline, description. Spam honeypot + rate limit. |
| Find My Quotes | Client enters the **exact full** company/client name or **full** project name (case-insensitive). Only *published* quotes are returned; internal notes are never exposed. Rate-limited. |
| Quote builder | 11 project types with preset line items, fixed / hourly / both pricing, complexity and timeline multipliers, per-page pricing, internal notes, live totals, deposit and ±10% range. |
| Publishing | *Save draft* keeps a quote private. *Save & publish* makes it findable by the client. Each saved quote stores a priced snapshot, so later rate-card changes never alter a quote a client has already seen. |
| Requests inbox | New / quoted / dismissed. "Create quote from this" pre-fills the builder and links the request to the quote. |
| Rate card | Edit every line item (name, client-facing explanation, fixed price, hourly rate, hours, per-page), multipliers, project types and their default items, company name, currency, deposit %, validity, rounding and terms. |
| Team | Super admins add/remove admins and super admins. Everyone can change their own password. |
| PDF | Print-optimized quote layout — "Download / Print PDF" uses the browser's *Save as PDF*. |

---

## Project structure

```
quote-platform/
├── backend/
│   ├── app.py              # app factory, CLI commands, optional SPA serving
│   ├── config.py           # env-driven config
│   ├── extensions.py       # db + rate limiter
│   ├── models.py           # AdminUser, RateCard, Quote, QuoteRequest
│   ├── pricing.py          # pricing engine (server source of truth)
│   ├── auth.py             # JWT + role decorators
│   ├── seed.py / seed_data.json   # default rate card
│   ├── routes/public.py    # /api/public/*  (no auth)
│   ├── routes/admin.py     # /api/admin/*   (auth)
│   └── tests/test_pricing.py
├── frontend/
│   ├── src/pages/client/   # ClientLayout, RequestQuote, FindQuotes
│   ├── src/pages/admin/    # Login, AdminLayout, Builder, Quotes, Requests, Settings
│   ├── src/components/     # QuoteDocument (client-facing quote), Field
│   ├── src/lib/pricing.js  # live-preview mirror of pricing.py
│   └── nginx.conf
└── docker-compose.yml
```

---

## Run locally

**Backend** (Python 3.10+):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # set SECRET_KEY, ADMIN_EMAIL, ADMIN_PASSWORD
flask --app app run --port 5000
```

On first start the database tables are created, the default rate card is loaded, and a **super admin** is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

**Frontend** (Node 18+):

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```

- Client portal: `http://localhost:5173/`
- Admin: `http://localhost:5173/admin/login`

**Tests:** `cd backend && pip install -r requirements-dev.txt && pytest`

---

## Deploy with Docker

```bash
cp backend/.env.example backend/.env    # fill in real values
POSTGRES_PASSWORD=a-strong-password docker compose up -d --build
```

The app is served on port **8080** (nginx serves the React build and proxies `/api` to Flask/gunicorn). Put it behind your normal HTTPS reverse proxy / load balancer.

**Without Docker (single server):** run `npm run build` in `frontend/`, set `FRONTEND_DIST=../frontend/dist` in `backend/.env`, and run `gunicorn -w 3 -b 0.0.0.0:5000 app:app` from `backend/`. Flask then serves both the API and the site.

---

## Adding it to your website

Pick one:

1. **Subdomain (recommended):** deploy to `quotes.yourdomain.com` and link your site's "Get a quote" button to it.
2. **Sub-path:** build with `VITE_BASE=/quote/` (e.g. `docker compose build --build-arg VITE_BASE=/quote/ frontend`) and route `/quote/` and `/api/` on your web server to this app.
3. **Embed in an existing page (WordPress, Webflow, Wix, plain HTML):** add `?embed=1` to hide the portal's own header/footer, and let the iframe resize itself:

```html
<iframe id="vj-quote" src="https://quotes.yourdomain.com/?embed=1"
        style="width:100%;border:0;min-height:900px" title="Request a quote"></iframe>
<script>
  window.addEventListener("message", function (e) {
    if (e.origin !== "https://quotes.yourdomain.com") return;
    if (e.data && e.data.type === "vj-quote-height") {
      document.getElementById("vj-quote").style.height = e.data.height + "px";
    }
  });
</script>
```

If the frontend and API are on different domains, set `VITE_API_URL` at build time and add the frontend origin to `CORS_ORIGINS`.

### Connecting the vandjwebdesign.com website

The Next.js website in `../website` works with this platform out of the box:

- Its **price calculator** reads live prices from `GET /api/public/estimator`, so editing the rate card here updates the website automatically (within about five minutes).
- **Calculator leads and quote requests** from the website are forwarded to `POST /api/public/requests` and appear in **Requests**, with a blue "Calculator estimate" note. **Create quote from this** prefills the builder with exactly the features, complexity, timeline and page count the client picked.
- The website's server forwards leads for every visitor, so it sends a shared secret in the `X-Site-Key` header to skip this API's per-IP limit (the website rate-limits each visitor itself). Set the same random value in `SITE_API_KEY` here and `QUOTE_API_SITE_KEY` in the website.
- Add the website's origin to `CORS_ORIGINS` so the calculator can load prices from the browser.
- The website's **Find my quotes** page embeds `/my-quotes?embed=1` from this app.

Existing databases gain the new `estimate` and `source` columns automatically on startup.

---

## Roles

| | Admin | Super admin |
|---|---|---|
| Build, save, publish, duplicate, delete quotes | ✓ | ✓ |
| Handle quote requests | ✓ | ✓ |
| Edit rate card, multipliers, project types, terms | view only | ✓ |
| Add / remove team members | – | ✓ |

Create more users from **Rate card & settings → Team members**, or on the server:

```bash
flask --app app create-admin --email jane@yourdomain.com --role admin
```

`flask --app app reset-rate-card` restores the default prices from `seed_data.json`.

---

## API reference

Public (no auth):

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/public/config` | Company name, project types, timelines for the request form |
| GET | `/api/public/estimator` | Public slice of the rate card for the website's price calculator (fixed prices only, no hourly rates or hours; cached 5 min) |
| POST | `/api/public/requests` | Submit a quote request. Optional `estimate` (from the calculator) is validated and re-priced on the server; optional `source` label |
| POST | `/api/public/quotes/lookup` | `{ "query": "Full Company Name" }` → published quotes (exact match) |

Admin (header `Authorization: Bearer <token>`):

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/admin/login` | `{ email, password }` → `{ token, user }` |
| GET | `/api/admin/me` | Current user, company name, new-request count |
| PUT | `/api/admin/password` | Change own password |
| GET / PUT | `/api/admin/rate-card` | Read / replace rate card (PUT: super admin) |
| GET / POST | `/api/admin/quotes` | List / create quotes |
| GET / PUT / DELETE | `/api/admin/quotes/:id` | Read / update / delete a quote |
| POST | `/api/admin/quotes/:id/duplicate` | Copy a quote as a new draft |
| GET | `/api/admin/requests` · `/api/admin/requests/:id` | List / read requests |
| PATCH / DELETE | `/api/admin/requests/:id` | Change status / delete |
| GET / POST / DELETE | `/api/admin/users[/:id]` | Team management (super admin) |

---

## Security notes

- Always set a long random `SECRET_KEY` and serve over HTTPS.
- Login, request submission and quote lookup are rate-limited. With several gunicorn workers, set `RATELIMIT_STORAGE_URI=redis://…` so limits are shared.
- Client lookup is exact-match only and returns published quotes only. For stronger privacy, a good next step is emailing each client a unique private link (random token) instead of name lookup.

## Next steps you may want

- Email notifications (new request → your team; quote published → client) via SMTP, SendGrid or Postmark — hook points are marked `TODO` in `routes/public.py`.
- Server-side PDF generation (e.g. WeasyPrint) if you want to attach PDFs to emails.
- Client e-signature / "Accept quote" button and deposit payment via Stripe.
