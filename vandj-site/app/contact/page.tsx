import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { planById } from "@/content/hosting";
import { services } from "@/content/services";
import { site } from "@/lib/site";
import { BookingButton } from "@/components/BookingButton";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Call ${site.phoneDisplay} or send a message to V and J Web Design and Hosting in Elkton, MD. We reply within one business day.`,
  alternates: { canonical: "/contact" },
};

export default function Contact({ searchParams }: { searchParams: { service?: string; plan?: string } }) {
  const service = services.find((s) => s.title === searchParams.service)?.title ?? "";
  const plan = searchParams.plan ? planById(searchParams.plan) : undefined;
  return (
    <>
      <PageHero title="Let’s talk about your project" sub="Call, email or send a message. We reply within one business day." crumbs={[{ href: "/contact", label: "Contact" }]} />
      <section className="container grid gap-10 py-14 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-line bg-white p-6 md:p-9">
          <ContactForm defaultService={service} defaultMessage={plan ? `I'm interested in the ${plan.name} plan. ` : ""} />
        </div>
        <aside className="space-y-6">
          <div className="space-y-5 rounded-2xl border border-line bg-white p-6">
            <BookingButton className="w-full" />
            <a href={site.phoneHref} className="flex items-start gap-3"><Icon name="phone" className="mt-0.5 h-5 w-5 text-spec" /><span><span className="block text-[14px] text-slate">Call us</span><span className="text-[18px] font-bold text-ink">{site.phoneDisplay}</span></span></a>
            <a href={`mailto:${site.email}`} className="flex items-start gap-3"><Icon name="mail" className="mt-0.5 h-5 w-5 text-spec" /><span><span className="block text-[14px] text-slate">Email</span><span className="font-semibold text-ink">{site.email}</span></span></a>
            <div className="flex items-start gap-3"><Icon name="mapPin" className="mt-0.5 h-5 w-5 text-spec" /><span><span className="block text-[14px] text-slate">Location</span><span className="font-semibold text-ink">{site.city}, {site.regionName}</span></span></div>
            {site.hoursConfirmed && (
              <div className="flex items-start gap-3"><Icon name="clock" className="mt-0.5 h-5 w-5 text-spec" />
                <dl className="text-[14.5px]">{site.hours.map((h) => <div key={h.days} className="flex gap-3"><dt className="text-slate">{h.days}</dt><dd className="font-semibold text-ink">{h.time}</dd></div>)}</dl>
              </div>
            )}
          </div>
          <iframe title={`Map of ${site.city}, ${site.region}`} className="aspect-square w-full rounded-2xl border border-line" loading="lazy"
            src={`https://www.google.com/maps?q=${encodeURIComponent(`${site.city}, ${site.region} ${site.postalCode}`)}&output=embed`} />
        </aside>
      </section>
    </>
  );
}
