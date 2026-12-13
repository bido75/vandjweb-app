import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { SubscribeForm } from "@/components/SubscribeForm";

export const metadata: Metadata = {
  title: "Marketing Updates",
  description: "Choose whether to receive email or SMS updates from V and J Web Design and Hosting.",
  alternates: { canonical: "/subscribe" },
};

export default function SubscribePage() {
  return <>
    <PageHero title="Choose your updates" sub="Get useful service news and occasional offers by email, text or both. Your choices are optional." crumbs={[{ href: "/subscribe", label: "Marketing updates" }]} />
    <section className="container py-14"><div className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-6 md:p-9"><SubscribeForm /></div></section>
  </>;
}
