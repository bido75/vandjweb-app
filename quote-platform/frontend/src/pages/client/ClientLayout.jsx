import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { api } from "../../api";

// ?embed=1 hides the site chrome so the client portal can sit inside an <iframe> on your website.
export default function ClientLayout() {
  const [company, setCompany] = useState("");
  const embed = useMemo(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("embed") === "1") sessionStorage.setItem("vj_embed", "1");
    return sessionStorage.getItem("vj_embed") === "1";
  }, []);

  useEffect(() => {
    api.get("/api/public/config").then((c) => setCompany(c.companyName)).catch(() => {});
  }, []);

  // Tell the parent page our height so the iframe can auto-resize.
  useEffect(() => {
    if (!embed || window.parent === window) return;
    const post = () =>
      window.parent.postMessage({ type: "vj-quote-height", height: document.documentElement.scrollHeight }, "*");
    const ro = new ResizeObserver(post);
    ro.observe(document.body);
    post();
    return () => ro.disconnect();
  }, [embed]);

  const tabs = (
    <nav className="tabs">
      <NavLink to="/" end>Request a Quote</NavLink>
      <NavLink to="/my-quotes">Find My Quotes</NavLink>
    </nav>
  );

  return (
    <div className={"app" + (embed ? " embed" : "")}>
      {embed ? (
        <div className="embed-tabs no-print">{tabs}</div>
      ) : (
        <header className="topbar no-print">
          <div className="topbar-inner">
            <div className="brand">{company}</div>
            {tabs}
          </div>
        </header>
      )}
      <main>
        <Outlet />
      </main>
      {!embed && (
        <footer className="site-foot no-print">
          <span>© {new Date().getFullYear()} {company}</span>
          <Link to="/admin/login">Team login</Link>
        </footer>
      )}
    </div>
  );
}
