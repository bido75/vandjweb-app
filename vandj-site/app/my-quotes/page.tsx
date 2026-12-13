import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { PortalEmbed } from "@/components/PortalEmbed";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Find My Quotes",
  description: "View and download the quotes V and J Web Design and Hosting has prepared for you.",
  alternates: { canonical: "/my-quotes" },
};

export default function MyQuotes() {
  return (
    <>
      <PageHero title="Find your quotes" sub="Enter your full company name or the full project name exactly as it appears on your quote. You can view and download any quote we have sent you." crumbs={[{ href: "/my-quotes", label: "Find my quotes" }]} />
      <section className="container py-12">
        <PortalEmbed path="/my-quotes" title="Find my quotes" />
        <p className="mt-4 text-[14px] text-slate">
          Having trouble? Call {site.phoneDisplay} or <a className="text-spec underline" href={`${site.quotePortalUrl}/my-quotes`}>open the quote portal in a new page</a>.
        </p>
      </section>
    </>
  );
}
