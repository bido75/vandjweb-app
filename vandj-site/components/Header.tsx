"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { categories, servicesIn } from "@/content/services";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";

const links = [
  { href: "/hosting", label: "Hosting" },
  { href: "/pricing-calculator", label: "Price Calculator" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [menu, setMenu] = useState(false); // services mega-menu (desktop)
  const [drawer, setDrawer] = useState(false); // mobile drawer
  const path = usePathname();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => { setMenu(false); setDrawer(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setDrawer(false); } };
    const onDown = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; }, [drawer]);

  const active = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div ref={wrap} className="container flex h-[80px] items-center gap-4 xl:gap-8">
        <Link href="/" className="shrink-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-spec">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          <button
            className={`flex items-center gap-1 rounded-md px-3 py-2 text-[15px] font-semibold ${active("/services") || menu ? "text-spec" : "text-ink hover:text-spec"}`}
            aria-expanded={menu}
            aria-controls="services-menu"
            onClick={() => setMenu((v) => !v)}
          >
            Services <Icon name="chevronDown" className={`h-4 w-4 transition-transform ${menu ? "rotate-180" : ""}`} />
          </button>
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-[15px] font-semibold ${active(l.href) ? "text-spec" : "text-ink hover:text-spec"}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-4 lg:flex">
          <a href={site.phoneHref} className="hidden items-center gap-2 whitespace-nowrap text-[15px] font-semibold text-ink hover:text-spec xl:flex">
            <Icon name="phone" className="h-4 w-4" /> {site.phoneDisplay}
          </a>
          <Link href="/get-a-quote" className={b("primary", "whitespace-nowrap px-5")}>Start a project</Link>
        </div>

        <button className="ml-auto grid h-11 w-11 place-items-center rounded-lg border border-line lg:hidden" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <Icon name="menu" />
        </button>

        {/* Desktop mega-menu */}
        {menu && (
          <div id="services-menu" className="absolute inset-x-0 top-[80px] hidden border-b border-line bg-white shadow-lift lg:block">
            <div className="container grid grid-cols-4 gap-8 py-8">
              {categories.map((c) => (
                <div key={c.id}>
                  <p className="font-display text-[15px] font-bold text-ink">{c.name}</p>
                  <p className="mb-3 mt-1 text-[13px] text-slate">{c.blurb}</p>
                  <ul className="space-y-0.5">
                    {servicesIn(c.id).map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="-mx-2 flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[14.5px] text-ink hover:bg-spec-soft hover:text-spec">
                          <Icon name={s.icon} className="h-4 w-4 text-spec" /> {s.navTitle}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="border-t border-line bg-paper">
              <div className="container flex items-center justify-between py-3 text-sm">
                <span className="text-slate">Not sure what you need? We will point you in the right direction.</span>
                <Link href="/services" className="font-semibold text-spec hover:underline">See all services</Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-white">
            <div className="flex h-[80px] items-center justify-between border-b border-line px-5">
              <Logo />
              <button className="grid h-11 w-11 place-items-center rounded-lg border border-line" aria-label="Close menu" onClick={() => setDrawer(false)}>
                <Icon name="x" />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex-1 px-5 py-4">
              {categories.map((c) => (
                <details key={c.id} className="group border-b border-line py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-semibold text-ink">
                    {c.name} <Icon name="chevronDown" className="h-4 w-4 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="pb-3">
                    {servicesIn(c.id).map((s) => (
                      <li key={s.slug}><Link href={`/services/${s.slug}`} className="block py-2 pl-2 text-[15px] text-slate hover:text-spec">{s.navTitle}</Link></li>
                    ))}
                  </ul>
                </details>
              ))}
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block border-b border-line py-3.5 font-semibold text-ink">{l.label}</Link>
              ))}
              <Link href="/my-quotes" className="block border-b border-line py-3.5 font-semibold text-ink">Find my quotes</Link>
              <a href={site.hostingStoreUrl} rel="noopener" className="block py-3.5 font-semibold text-ink">Hosting client login</a>
            </nav>
            <div className="space-y-2 border-t border-line p-5">
              <Link href="/get-a-quote" className={b("primary", "w-full")}>Start a project</Link>
              <a href={site.phoneHref} className={b("ghost", "w-full")}><Icon name="phone" className="h-4 w-4" /> Call {site.phoneDisplay}</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
