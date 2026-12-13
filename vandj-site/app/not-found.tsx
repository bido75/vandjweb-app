import Link from "next/link";
import { services } from "@/content/services";
import { b } from "@/lib/ui";

export default function NotFound() {
  return (
    <section className="container max-w-3xl py-20">
      <p className="font-display text-[15px] font-bold text-spec">Error 404</p>
      <h1 className="mt-2 font-display text-[40px] font-extrabold leading-tight text-ink">We could not find that page</h1>
      <p className="mt-4 text-[17px] text-slate">The link may be old or mistyped. These are the places most people are looking for:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={b("blue")}>Home</Link>
        <Link href="/pricing-calculator" className={b("ghost")}>Price calculator</Link>
        <Link href="/hosting" className={b("ghost")}>Hosting plans</Link>
        <Link href="/contact" className={b("ghost")}>Contact us</Link>
      </div>
      <h2 className="mt-12 font-display text-[20px] font-bold text-ink">Services</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="text-spec hover:underline">{s.navTitle}</Link></li>)}
      </ul>
    </section>
  );
}
