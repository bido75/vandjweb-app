import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/Blocks";
import { QuoteRequestForm } from "@/components/QuoteRequestForm";
import { Icon } from "@/components/Icon";
import { site } from "@/lib/site";
import { BookingButton } from "@/components/BookingButton";

export const metadata: Metadata = {
  title: "Get a Free Quote",
  description: "Request a free, itemized quote for a website, online store, web app, mobile app or IT project from V and J Web Design and Hosting.",
  alternates: { canonical: "/get-a-quote" },
};

export default function GetAQuote({ searchParams }: { searchParams: { type?: string } }) {
  return (
    <>
      <PageHero title="Get a free, itemized quote" sub="Tell us about your project. We reply within one business day, and every quote is broken down line by line so you can see exactly what you are paying for." crumbs={[{ href: "/get-a-quote", label: "Get a quote" }]} />
      <section className="container grid gap-10 py-14 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-line bg-white p-6 md:p-9">
          <QuoteRequestForm defaultType={searchParams.type ?? ""} />
        </div>
        <aside className="space-y-6">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-[19px] font-bold text-ink">What happens next</h2>
            <ol className="mt-4 space-y-4 text-[15px] text-slate">
              <li><span className="font-semibold text-ink">1. We review your request</span><br />and may call with a few quick questions.</li>
              <li><span className="font-semibold text-ink">2. You get an itemized quote</span><br />with a fixed price, timeline and what is included.</li>
              <li><span className="font-semibold text-ink">3. View it online anytime</span><br />on <Link href="/my-quotes" className="text-spec underline">Find my quotes</Link>, and download it as a PDF.</li>
            </ol>
          </div>
          <div className="rounded-2xl bg-navy p-6 text-white">
            <p className="font-display text-[19px] font-bold">Rather talk it through?</p>
            <BookingButton kind="gold" className="mt-4 w-full" />
            <a href={site.phoneHref} className="mt-3 flex items-center gap-2 text-[20px] font-bold text-signal"><Icon name="phone" /> {site.phoneDisplay}</a>
            <a href={`mailto:${site.email}`} className="mt-2 block text-white/80 hover:text-white">{site.email}</a>
          </div>
        </aside>
      </section>
    </>
  );
}
