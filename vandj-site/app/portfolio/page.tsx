import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/Blocks";
import { PortfolioGrid } from "@/components/PortfolioGrid";

export const metadata: Metadata = {
  title: "Portfolio: Websites, Stores & Apps",
  description: "Websites, online stores, web apps and mobile apps designed and built by V and J Web Design and Hosting.",
  alternates: { canonical: "/portfolio" },
};

export default function Portfolio() {
  return (
    <>
      <PageHero title="Our work" sub="Websites, online stores, web apps and mobile apps, each built to the client's specifications." crumbs={[{ href: "/portfolio", label: "Portfolio" }]} />
      <section className="container py-14"><PortfolioGrid /></section>
      <CtaBand title="Have a project like these in mind?" />
    </>
  );
}
