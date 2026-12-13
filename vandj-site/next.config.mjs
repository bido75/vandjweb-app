import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const origin = (u) => { try { return new URL(u).origin; } catch { return ""; } };
const quotePortal = origin(process.env.NEXT_PUBLIC_QUOTE_PORTAL_URL || "https://quotes.vandjwebdesign.com");
const quoteApi = origin(process.env.NEXT_PUBLIC_QUOTE_API_URL || "https://quotes.vandjwebdesign.com");

/** @param {boolean} isDev @returns {import('next').NextConfig} */
const makeConfig = (isDev) => ({
  distDir: isDev ? ".next-dev" : ".next",
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  eslint: { ignoreDuringBuilds: true },
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/hosting/backup-storage", destination: "/services/backup-storage", permanent: true },
      { source: "/quote", destination: "/get-a-quote", permanent: true },
      { source: "/calculator", destination: "/pricing-calculator", permanent: true },
    ];
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://plausible.io https://app.cal.com`,
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: blob: https:",
      `connect-src 'self' ${quoteApi} ${quotePortal}${isDev ? " ws: wss:" : ""} https://www.google-analytics.com https://*.google-analytics.com https://plausible.io https://app.cal.com https://cal.com`,
      `frame-src ${quotePortal} https://www.google.com https://maps.google.com https://app.cal.com https://cal.com`,
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          ...(!isDev ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
});

export default (phase) => makeConfig(phase === PHASE_DEVELOPMENT_SERVER);
