import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnnouncementBar, MobileActionBar } from "@/components/Chrome";
import { Analytics } from "@/components/Analytics";
import { Assistant } from "@/components/Assistant";
import { MarketingPopup } from "@/components/MarketingPopup";
import { JsonLd } from "@/components/Blocks";
import { businessSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Websites, Apps & Hosting in Elkton, MD`, template: `%s | ${site.shortName}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: site.url },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0C2A30", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-semibold">Skip to content</a>
        <AnnouncementBar />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileActionBar />
        <Assistant enabled={process.env.ASSISTANT_ENABLED === "true" || process.env.NEXT_PUBLIC_ASSISTANT_ENABLED === "true"} />
        <MarketingPopup />
        <Analytics />
        <JsonLd data={businessSchema()} />
      </body>
    </html>
  );
}
