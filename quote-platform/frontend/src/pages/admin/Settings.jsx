import { Fragment, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../../api";
import { SYMBOLS } from "../../lib/pricing";

const num = (v) => { const n = parseFloat(v); return Number.isNaN(n) ? 0 : n; };
const uid = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export default function Settings() {
  const { me } = useOutletContext();
  const isSuper = me.user.role === "superadmin";
  const [card, setCard] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState(null);
  const [openPt, setOpenPt] = useState(null);

  useEffect(() => { api.get("/api/admin/rate-card").then(setCard); }, []);

  const edit = (fn) => { setCard((c) => { const n = structuredClone(c); fn(n); return n; }); setDirty(true); };
  const flash = (t, bad = false) => { setToast({ t, bad }); setTimeout(() => setToast(null), 3500); };
  const save = async () => {
    try {
      setCard(await api.put("/api/admin/rate-card", card));
      setDirty(false);
      flash("Saved. New and re-saved quotes will use these prices; published quotes keep their original pricing.");
    } catch (ex) { flash(ex.message, true); }
  };

  if (!card) return <div className="container"><div className="card">Loading…</div></div>;
  const s = card.settings;
  const setS = (k, v) => edit((c) => { c.settings[k] = v; });

  return (
    <div className="container">
      <div className="page-head">
        <h1>Rate card &amp; settings</h1>
        {isSuper && (
          <div className="row">
            {dirty && <span className="muted small">Unsaved changes</span>}
            <button className="btn primary" disabled={!dirty} onClick={save}>Save changes</button>
          </div>
        )}
      </div>
      {toast && <div className={"toast" + (toast.bad ? " err" : "")} style={{ marginBottom: 16 }}>{toast.t}</div>}
      {!isSuper && <div className="notice" style={{ marginBottom: 16 }}>Only a super admin can change pricing and settings.</div>}

      <fieldset disabled={!isSuper} className="plain stack">
        <div className="card stack">
          <div className="card-title">Company &amp; quote terms</div>
          <div className="grid3">
            <label className="field"><span className="label">Company name</span>
              <input value={s.companyName} onChange={(e) => setS("companyName", e.target.value)} /></label>
            <label className="field"><span className="label">Currency</span>
              <select value={s.currency} onChange={(e) => setS("currency", e.target.value)}>
                {Object.keys(SYMBOLS).map((c) => <option key={c}>{c}</option>)}
              </select></label>
            <label className="field"><span className="label">Deposit %</span>
              <input type="number" value={s.depositPct} onChange={(e) => setS("depositPct", num(e.target.value))} /></label>
            <label className="field"><span className="label">Validity (days)</span>
              <input type="number" value={s.validityDays} onChange={(e) => setS("validityDays", num(e.target.value))} /></label>
            <label className="field"><span className="label">Round totals to nearest</span>
              <select value={s.roundTo} onChange={(e) => setS("roundTo", num(e.target.value))}>
                {[1, 10, 50, 100].map((v) => <option key={v} value={v}>{v}</option>)}
              </select></label>
            <label className="field"><span className="label">Default pricing mode</span>
              <select value={s.defaultMode} onChange={(e) => setS("defaultMode", e.target.value)}>
                <option value="fixed">Fixed price</option><option value="hourly">Hourly</option><option value="both">Both</option>
              </select></label>
          </div>
          <label className="check"><input type="checkbox" checked={s.showRange !== false} onChange={(e) => setS("showRange", e.target.checked)} />
            Show ±10% estimate range on quotes</label>
          <label className="field"><span className="label">Terms shown on every client quote</span>
            <textarea rows={3} value={s.terms} onChange={(e) => setS("terms", e.target.value)} /></label>
        </div>

        <div className="card stack">
          <div className="card-title">Multipliers</div>
          <div className="grid2">
            {[["complexityMultipliers", "Complexity"], ["timelineMultipliers", "Timeline"]].map(([key, label]) => (
              <div key={key}>
                <div className="label">{label}</div>
                {card[key].map((m, i) => (
                  <div className="row" key={m.id} style={{ justifyContent: "space-between", padding: "5px 0" }}>
                    <span>{m.name} <span className="muted small">— {m.blurb}</span></span>
                    <input type="number" step="0.05" style={{ width: 84 }} value={m.multiplier}
                      onChange={(e) => edit((c) => { c[key][i].multiplier = num(e.target.value); })} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="card stack">
          <div className="card-title">Line items</div>
          <p className="muted small">
            Fixed price is used in Fixed mode; rate × hours in Hourly mode. “Per page” items multiply by the page count.
            The explanation is what clients read, so keep it in plain language.
          </p>
          {card.phases.map((ph) => {
            const rows = card.items.map((it, i) => ({ it, i })).filter((x) => x.it.phaseId === ph.id);
            return (
              <div key={ph.id} className="stack tight phase-block">
                <h3>{ph.name}</h3>
                <div className="rate-scroll">
                  <div className="rate-table">
                    {["Name", "Client-facing explanation", "Fixed", "Rate/hr", "Hours", "Per page", ""].map((h, k) => (
                      <span className="rate-head" key={k}>{h}</span>
                    ))}
                    {rows.map(({ it, i }) => (
                      <Fragment key={it.id}>
                        <input value={it.name} onChange={(e) => edit((c) => { c.items[i].name = e.target.value; })} />
                        <input value={it.explanation} onChange={(e) => edit((c) => { c.items[i].explanation = e.target.value; })} />
                        <input type="number" value={it.fixedPrice} onChange={(e) => edit((c) => { c.items[i].fixedPrice = num(e.target.value); })} />
                        <input type="number" value={it.hourlyRate} onChange={(e) => edit((c) => { c.items[i].hourlyRate = num(e.target.value); })} />
                        <input type="number" step="0.5" value={it.estHours} onChange={(e) => edit((c) => { c.items[i].estHours = num(e.target.value); })} />
                        <input type="checkbox" checked={!!it.perPage} onChange={(e) => edit((c) => { c.items[i].perPage = e.target.checked; })} />
                        <button type="button" className="icon-btn danger" title="Delete item"
                          onClick={() => edit((c) => {
                            const itemId = c.items[i].id;
                            c.items.splice(i, 1);
                            c.projectTypes.forEach((p) => { p.defaultItems = p.defaultItems.filter((x) => x !== itemId); });
                          })}>×</button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div>
                  <button type="button" className="btn small" onClick={() => edit((c) => {
                    c.items.push({ id: uid("item"), phaseId: ph.id, name: "New line item",
                      explanation: "Describe what this includes, in plain language.",
                      fixedPrice: 0, hourlyRate: 100, estHours: 0, perPage: false });
                  })}>+ Add item to {ph.name}</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card stack">
          <div className="card-title">Project types &amp; default line items</div>
          <p className="muted small">Picking a project type in the builder pre-selects its default items and complexity.</p>
          {card.projectTypes.map((p, idx) => (
            <div className="pt-row" key={p.id}>
              <div className="pt-head">
                <input value={p.name} onChange={(e) => edit((c) => { c.projectTypes[idx].name = e.target.value; })} />
                <select value={p.complexity} onChange={(e) => edit((c) => { c.projectTypes[idx].complexity = e.target.value; })}>
                  {card.complexityMultipliers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <label className="check"><input type="checkbox" checked={!!p.pagesBased}
                  onChange={(e) => edit((c) => { c.projectTypes[idx].pagesBased = e.target.checked; })} /> Priced per page</label>
                <button type="button" className="btn small" onClick={() => setOpenPt(openPt === p.id ? null : p.id)}>
                  {openPt === p.id ? "Hide" : "Edit"} default items ({p.defaultItems.length})
                </button>
                {p.id !== "other" && (
                  <button type="button" className="icon-btn danger" title="Delete project type"
                    onClick={() => window.confirm(`Delete "${p.name}"?`) && edit((c) => { c.projectTypes.splice(idx, 1); })}>×</button>
                )}
              </div>
              <input value={p.description} onChange={(e) => edit((c) => { c.projectTypes[idx].description = e.target.value; })} />
              {openPt === p.id && (
                <div className="pt-items">
                  {card.phases.map((ph) => (
                    <div key={ph.id} className="stack tight">
                      <div className="label">{ph.name}</div>
                      {card.items.filter((i) => i.phaseId === ph.id).map((i) => (
                        <label className="check" key={i.id}>
                          <input type="checkbox" checked={p.defaultItems.includes(i.id)}
                            onChange={(e) => edit((c) => {
                              const d = c.projectTypes[idx].defaultItems;
                              c.projectTypes[idx].defaultItems = e.target.checked ? [...d, i.id] : d.filter((x) => x !== i.id);
                            })} />
                          {i.name}
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div>
            <button type="button" className="btn small" onClick={() => edit((c) => {
              const id = uid("pt");
              const at = c.projectTypes.findIndex((x) => x.id === "other");
              const pt = { id, name: "New project type", description: "Describe this kind of project.", complexity: "standard", timeline: "standard", pagesBased: false, defaultItems: [] };
              c.projectTypes.splice(at >= 0 ? at : c.projectTypes.length, 0, pt);
              setOpenPt(id);
            })}>+ Add project type</button>
          </div>
        </div>
      </fieldset>

      <div className="stack" style={{ marginTop: 16 }}>
        <AccountCard />
        {isSuper && <UsersCard me={me.user} />}
      </div>
    </div>
  );
}

function AccountCard() {
  const [cur, setCur] = useState("");
  const [nw, setNw] = useState("");
  const [msg, setMsg] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.put("/api/admin/password", { currentPassword: cur, newPassword: nw });
      setCur(""); setNw(""); setMsg({ ok: true, t: "Password updated." });
    } catch (ex) { setMsg({ ok: false, t: ex.message }); }
  };
  return (
    <form className="card stack" onSubmit={submit}>
      <div className="card-title">Your password</div>
      <div className="grid2">
        <label className="field"><span className="label">Current password</span>
          <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} /></label>
        <label className="field"><span className="label">New password (min 8 characters)</span>
          <input type="password" autoComplete="new-password" value={nw} onChange={(e) => setNw(e.target.value)} /></label>
      </div>
      <div className="row">
        <button className="btn">Update password</button>
        {msg && <span className={"toast" + (msg.ok ? "" : " err")}>{msg.t}</span>}
      </div>
    </form>
  );
}

function UsersCard({ me }) {
  const emptyUser = { email: "", name: "", password: "", role: "admin" };
  const [users, setUsers] = useState([]);
  const [f, setF] = useState(emptyUser);
  const [msg, setMsg] = useState(null);
  const load = () => api.get("/api/admin/users").then(setUsers);
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    try { await api.post("/api/admin/users", f); setF(emptyUser); setMsg({ ok: true, t: "User added." }); load(); }
    catch (ex) { setMsg({ ok: false, t: ex.message }); }
  };
  const remove = async (u) => {
    if (!window.confirm(`Remove ${u.email}?`)) return;
    try { await api.del(`/api/admin/users/${u.id}`); load(); }
    catch (ex) { setMsg({ ok: false, t: ex.message }); }
  };

  return (
    <div className="card stack">
      <div className="card-title">Team members</div>
      <div>
        {users.map((u) => (
          <div className="line static" key={u.id}>
            <div className="grow">
              <div className="strong">{u.name || u.email}</div>
              <div className="muted small">{u.email}</div>
            </div>
            <span className="badge">{u.role === "superadmin" ? "Super admin" : "Admin"}</span>
            {u.id !== me.id && <button className="icon-btn danger" title="Remove" onClick={() => remove(u)}>×</button>}
          </div>
        ))}
      </div>
      <form onSubmit={add} className="stack">
        <div className="grid2">
          <label className="field"><span className="label">Email</span>
            <input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label className="field"><span className="label">Name</span>
            <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="field"><span className="label">Temporary password</span>
            <input type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
          <label className="field"><span className="label">Role</span>
            <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
              <option value="admin">Admin — builds & publishes quotes</option>
              <option value="superadmin">Super admin — also edits pricing & users</option>
            </select></label>
        </div>
        <div className="row">
          <button className="btn primary">Add user</button>
          {msg && <span className={"toast" + (msg.ok ? "" : " err")}>{msg.t}</span>}
        </div>
      </form>
    </div>
  );
}
