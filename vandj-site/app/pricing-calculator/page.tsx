import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Faq, JsonLd, PageHero } from "@/components/Blocks";
import { faqSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Website & App Development Cost Calculator",
  description: "How much does a website or app cost? Get an instant estimate for websites, online stores, web apps and mobile apps, built on V and J's real rate card.",
  alternates: { canonical: "/pricing-calculator" },
};

const faqs = [
  { q: "How accurate is this estimate?", a: "The calculator uses the same rate card our team uses to write real quotes, so it is a good guide. The final price depends on details we confirm in a short, free consultation, which is why we show a range." },
  { q: "Do I need to give my email to see the price?", a: "No. You see the full estimate right away. If you would like a detailed, fixed quote, you can send it to us at the end." },
  { q: "What does the deposit cover?", a: "A deposit reserves time on our schedule and covers discovery and design. The balance is due when the project launches." },
  { q: "My project does not fit any of these types.", a: "Pick the closest option and add notes when you send your estimate, or contact us directly. Plenty of our projects are one of a kind." },
];

export default function CalculatorPage() {
  return (
    <>
      <PageHero title="How much will your website or app cost?" sub="Answer a few questions and get an instant estimated range, calculated from our real rate card. Takes about two minutes." crumbs={[{ href: "/pricing-calculator", label: "Price calculator" }]} />
      <section className="container py-12">
        <Calculator />
      </section>
      <section className="no-print container grid gap-10 pb-20 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="font-display text-[28px] font-bold text-ink">About the estimate</h2>
        <Faq items={faqs} />
      </section>
      <JsonLd data={faqSchema(faqs)} />
    </>
  );
}
