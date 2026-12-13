import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { PreferenceForm } from "@/components/PreferenceForm";

export const metadata: Metadata = {
  title: "Communication Preferences",
  description: "Unsubscribe from SMS or email marketing from V and J Web Design and Hosting.",
  alternates: { canonical: "/preferences" },
};

export default function PreferencesPage() {
  return <>
    <PageHero title="Communication preferences" sub="Stop SMS or email marketing at any time. Service messages you specifically request may still be sent." crumbs={[{ href: "/preferences", label: "Preferences" }]} />
    <section className="container py-14"><div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 md:p-9"><PreferenceForm /></div></section>
  </>;
}
