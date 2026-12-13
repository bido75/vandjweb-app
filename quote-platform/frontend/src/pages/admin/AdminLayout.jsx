import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api, clearToken, getToken } from "../../api";

export default function AdminLayout() {
  const [me, setMe] = useState(null);
  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onExpire = () => nav("/admin/login", { replace: true });
    window.addEventListener("vj-auth-expired", onExpire);
    return () => window.removeEventListener("vj-auth-expired", onExpire);
  }, [nav]);

  useEffect(() => {
    if (!getToken()) { nav("/admin/login", { replace: true }); return; }
    api.get("/api/admin/me").then(setMe).catch(() => {});
  }, [location.pathname, nav]);

  const logout = () => { clearToken(); nav("/admin/login", { replace: true }); };

  if (!me) return <div className="container muted">Loading…</div>;

  return (
    <div className="app">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">{me.companyName}<small>Quote Generator</small></div>
          <nav className="tabs">
            <NavLink to="/admin/builder">Builder</NavLink>
            <NavLink to="/admin/quotes">Saved quotes</NavLink>
            <NavLink to="/admin/requests">Requests{me.newRequests ? ` (${me.newRequests})` : ""}</NavLink>
            <NavLink to="/admin/marketing-leads">Marketing leads</NavLink>
            <NavLink to="/admin/settings">Rate card &amp; settings</NavLink>
          </nav>
          <div className="spacer" />
          <button className="btn primary" onClick={() => nav(`/admin/builder?new=${Date.now()}`)}>+ New quote</button>
          <span className="muted small nowrap">
            {me.user.name || me.user.email} · {me.user.role === "superadmin" ? "Super admin" : "Admin"}
          </span>
          <button className="btn small" onClick={logout}>Log out</button>
        </div>
      </header>
      <Outlet context={{ me }} />
    </div>
  );
}
