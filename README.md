# V and J Web Design and Hosting platform

This workspace contains two applications:

- `vandj-site/`: the Next.js 14 public website, service pages, hosting catalog, portfolio, lead forms, and pricing calculator.
- `quote-platform/`: the Flask pricing and quote API plus the React admin and client portals.

The website reads the quote platform's public estimator and forwards quote requests to its Requests inbox. Hosting checkout remains on `vandjwebdesign.net`.

## Verify locally

```text
cd quote-platform/backend && pytest -q
cd quote-platform/frontend && npm ci && npm run build
cd vandj-site && npm ci && npm run typecheck && npm run build
cd vandj-site && npm run pricing:parity && npm run test:e2e
```

See `vandj-site/CONTENT_TODO.md` for owner-supplied material still needed before launch.

## CI/CD and publishing

GitHub Actions validates the Flask backend, quote portal, public website, pricing parity, assistant search quality, and the automated accessibility release gate on every push and pull request to `main`.

After CI passes on `main`, the deployment workflow publishes these images to GitHub Container Registry:

- `ghcr.io/bido75/vandj-website`
- `ghcr.io/bido75/vandj-quote-api`
- `ghcr.io/bido75/vandj-quote-portal`

To let GitHub trigger the existing Coolify applications, add any applicable repository secrets under **Settings → Secrets and variables → Actions**:

- `COOLIFY_WEBSITE_WEBHOOK`
- `COOLIFY_QUOTE_API_WEBHOOK`
- `COOLIFY_QUOTE_PORTAL_WEBHOOK`

No deployment credential belongs in this repository. If the secrets are absent, CI and container publishing still run and the Coolify step reports that deployment was skipped.

For a guarded manual commit and push on Windows, run:

```text
publish-changes.bat "Describe the change"
```

The local post-commit auto-push hook is installed by `scripts/install-auto-push.ps1`. It pushes only the `main` branch and blocks commits containing sensitive-looking filenames. GitHub authentication remains in Git Credential Manager rather than in these scripts.

Accessibility evidence and remaining human verification are recorded in `ACCESSIBILITY_REPORT.md`.

## Cloudflare Tunnel

The `cloudflared/` package runs the remotely managed tunnel through Docker using a Git-ignored token file. See `cloudflared/README.md` for token rotation, development routes, start/stop commands, readiness checks, and production migration guidance.

## Marketing consent and qualified leads

- Public opt-in page: `https://vandjwebdesign.com/subscribe`
- Public preference/opt-out page: `https://vandjwebdesign.com/preferences`
- Twilio inbound webhook: `POST https://quotes.vandjwebdesign.com/api/public/marketing/webhooks/sms/inbound`
- Protected admin JSON/CSV: `GET /api/admin/marketing-leads?channel=SMS|EMAIL|ANY|ALL&format=csv`

SMS and email are separate, unchecked choices and are never required to submit a normal inquiry. The Flask database stores current channel status plus an append-only consent event for every opt-in, opt-out, and HELP request. Outbound integrations must use only records whose relevant channel is `OPTED_IN`; never treat a phone number or email on a quote request as marketing consent.

For Twilio, set `TWILIO_AUTH_TOKEN` and configure the exact public URL in `TWILIO_WEBHOOK_URL`. Signature checking fails closed by default. Twilio Messaging Services with Advanced Opt-Out include `OptOutType`; the webhook records it without sending a duplicate carrier reply. Complete the applicable Toll-Free verification or A2P registration before production traffic.
