import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import Field from "../../components/Field";

const empty = {
  name: "", company: "", email: "", phone: "", projectName: "",
  projectTypeId: "", pagesCount: 5, timeline: "standard", description: "", website: "",
};

export default function RequestQuote() {
  const [cfg, setCfg] = useState(null);
  const [f, setF] = useState(empty);
  const [err, setErr] = useState("");
  const [fieldErr, setFieldErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api.get("/api/public/config")
      .then((c) => { setCfg(c); setF((x) => ({ ...x, projectTypeId: c.projectTypes[0]?.id || "" })); })
      .catch(() => setErr("We couldn't load the form. Please refresh the page."));
  }, []);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pt = cfg?.projectTypes.find((p) => p.id === f.projectTypeId);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(""); setFieldErr({});
    try {
      await api.post("/api/public/requests", { ...f, pagesCount: Number(f.pagesCount) || 1 });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (ex) {
      setErr(ex.status === 429 ? "Too many submissions. Please try again in a minute." : ex.message);
      setFieldErr(ex.data?.fields || {});
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="container narrow">
        <div className="card center stack">
          <h2>Thanks — your request is in!</h2>
          <p className="muted">
            We'll review your project and follow up by email with a detailed quote. Once it's ready you can
            view and download it any time under <Link to="/my-quotes">Find My Quotes</Link> using your full
            company name or full project name.
          </p>
          <div>
            <button className="btn" onClick={() => { setF({ ...empty, projectTypeId: f.projectTypeId }); setDone(false); }}>
              Submit another request
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!cfg) return <div className="container narrow"><div className="card">{err || "Loading…"}</div></div>;

  return (
    <div className="container narrow">
      <form className="card stack" onSubmit={submit} noValidate>
        <div>
          <h2>Tell us about your project</h2>
          <p className="muted small">We'll use this to prepare a detailed, itemized quote for you.</p>
        </div>

        <div className="grid2">
          <Field label="Your full name *" error={fieldErr.name}>
            <input value={f.name} onChange={set("name")} autoComplete="name" />
          </Field>
          <Field label="Company (optional)">
            <input value={f.company} onChange={set("company")} autoComplete="organization" />
          </Field>
          <Field label="Email *" error={fieldErr.email}>
            <input type="email" value={f.email} onChange={set("email")} autoComplete="email" />
          </Field>
          <Field label="Phone (optional)">
            <input value={f.phone} onChange={set("phone")} autoComplete="tel" />
          </Field>
        </div>

        <Field label="Project name *" error={fieldErr.projectName}>
          <input value={f.projectName} onChange={set("projectName")} placeholder="e.g. New company website" />
        </Field>

        <Field label="Project type *">
          <div className="type-grid">
            {cfg.projectTypes.map((p) => (
              <button type="button" key={p.id}
                className={"type-card" + (p.id === f.projectTypeId ? " selected" : "")}
                onClick={() => setF({ ...f, projectTypeId: p.id })}>
                <strong>{p.name}</strong>
                <span>{p.description}</span>
              </button>
            ))}
          </div>
        </Field>

        {pt?.pagesBased && (
          <Field label="Roughly how many pages?">
            <input type="number" min="1" className="w-120" value={f.pagesCount} onChange={set("pagesCount")} />
          </Field>
        )}

        <Field label="Preferred timeline">
          <div className="pills">
            {cfg.timelines.map((t) => (
              <button type="button" key={t.id} title={t.blurb}
                className={"pill" + (t.id === f.timeline ? " active" : "")}
                onClick={() => setF({ ...f, timeline: t.id })}>
                {t.name}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Tell us more about what you need *" error={fieldErr.description}>
          <textarea rows={5} value={f.description} onChange={set("description")}
            placeholder="Goals, must-have features, sites or apps you like, budget range if you have one…" />
        </Field>

        {/* Honeypot: hidden from people, catches spam bots */}
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />

        {err && <div className="error">{err}</div>}
        <div>
          <button className="btn primary" disabled={busy}>{busy ? "Submitting…" : "Submit request"}</button>
        </div>
      </form>
    </div>
  );
}
