import type { Metadata } from "next";
import { CtaBand, PageHero, SectionHead } from "@/components/Blocks";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us: Developers in Elkton, Maryland",
  description: "V and J Web Design and Hosting is a team of developers in Elkton, MD who build custom websites, apps and hosting to each customer's specifications.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Your specifications come first", text: "We listen before we build. The goal is software that fits how your business works, not the other way around." },
  { title: "Straight talk", text: "Clear prices, itemized quotes and honest advice, including telling you when you do not need something." },
  { title: "Built to last", text: "Clean code, good documentation and hosting we look after ourselves, so your site keeps working years from now." },
  { title: "Close to home", text: "We are part of the Cecil County business community, and we answer our own phones." },
];

// Add real team members here (photos in /public/team/). The section stays hidden while empty.
const team: { name: string; role: string }[] = [];

export default function About() {
  return (
    <>
      <PageHero title="A team of developers who love building things that work" sub={`We are ${site.name}, based in ${site.city}, ${site.regionName}. We build custom websites, apps and systems to each customer's specifications, and we stay with them long after launch.`} crumbs={[{ href: "/about", label: "About" }]} />
      <section className="container grid gap-12 py-16 lg:grid-cols-2">
        <div className="prose-vj">
          <h2 className="!mt-0">Why we started</h2>
          <p>We are developers first. We got into this work because we love building things: websites that bring in customers, apps that save people hours, and systems that just keep running.</p>
          <p>Along the way we saw the same problem over and over. Small businesses were juggling a web designer, a hosting company, a marketing agency and an IT person, and when something broke, everyone pointed at someone else.</p>
          <p>So we built one team that can do all of it. We design and develop your website or app to your specifications, host it on servers we manage, help customers find it, and look after the networks, phones and computers your business runs on.</p>
        </div>
        <div className="grid content-start gap-6 sm:grid-cols-2">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-line bg-white p-6">
              <h3 className="font-display text-[18px] font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate">{v.text}</p>
            </div>
          ))}
        </div>
      </section>
      {team.length > 0 && (
      <section className="border-y border-line bg-white">
        <div className="container py-16">
          <SectionHead title="The team" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m, i) => (
              <div key={i} className="flex items-center gap-4 rounded-2xl border border-line p-5">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-spec-soft font-display text-[20px] font-bold text-spec" aria-hidden="true">VJ</div>
                <div><p className="font-semibold text-ink">{m.name}</p><p className="text-[14.5px] text-slate">{m.role}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}
      <section className="container py-16">
        <SectionHead title="Where we work" sub={`Based in ${site.city} and serving ${site.county}, the rest of Maryland, northern Delaware and clients across the U.S.`} />
        <p className="max-w-prose text-[16px] leading-relaxed text-slate">Towns we regularly work in include {site.serviceArea.join(", ")}. Most development work happens remotely, and we visit on site for networking, phone systems and computer support.</p>
      </section>
      <CtaBand />
    </>
  );
}
