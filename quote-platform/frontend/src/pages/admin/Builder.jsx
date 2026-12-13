import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../../api";
import { buildDocument, itemPriceDisplay } from "../../lib/pricing";
import { fmtDate } from "../../lib/format";
import QuoteDocument from "../../components/QuoteDocument";

const defaultsFor = (card, ptId) => {
  const pt = card.projectTypes.find((p) => p.id === ptId);
  const selections = {};
  (pt?.defaultItems || []).forEach((id) => { selections[id] = true; });
  return { projectTypeId: ptId, complexity: pt?.complexity || "standard", timeline: pt?.timeline || "standard", selections };
};

const blank = (card) => ({
  clientName: "", clientEmail: "", projectName: "", notes: "", requestId: null, pagesCount: 5,
  mode: card.settings.defaultMode || "fixed",
  ...defaultsFor(card, card.projectTypes[0]?.id),
});

export default function Builder() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const nav = useNavigate();

  const [card, setCard] = useState(null);
  const [q, setQ] = useState(null);
  const [meta, setMeta] = useState({});
  const [preview, setPreview] = useState(false);
  const [toast, setToast] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setErr(""); setPreview(false);
        const rc = await api.get("/api/admin/rate-card");
        if (!alive) return;
        setCard(rc);
        const requestId = params.get("request");
        if (id) {
          const s = await api.get(`/api/admin/quotes/${id}`);
          if (!alive) return;
          setQ({
            clientName: s.clientName, clientEmail: s.clientEmail, projectName: s.projectName,
            projectTypeId: s.projectTypeId, mode: s.mode, complexity: s.complexity, timeline: s.timeline,
            pagesCount: s.pagesCount, selections: s.selections || {}, notes: s.notes || "", requestId: s.requestId,
          });
          setMeta({ id: s.id, number: s.number, status: s.status });
        } else if (requestId) {
          const r = await api.get(`/api/admin/requests/${requestId}`);
          if (!alive) return;
          const base = blank(rc);
          const ptId = rc.projectTypes.some((p) => p.id === r.projectTypeId) ? r.projectTypeId : base.projectTypeId;
          // If the lead came from the website price calculator, start from exactly what the client picked.
          const est = r.estimate;
          const fromEstimate = est && est.selections ? {
            selections: est.selections,
            complexity: est.complexity || "standard",
            timeline: est.timeline || r.timeline || "standard",
            pagesCount: est.pagesCount || r.pagesCount || 5,
          } : {};
          setQ({
            ...base, ...defaultsFor(rc, ptId),
            timeline: r.timeline || "standard",
            clientName: r.company || r.name, clientEmail: r.email, projectName: r.projectName,
            pagesCount: r.pagesCount || 5, requestId: r.id,
            ...fromEstimate,
            notes: `Request from ${r.name} <${r.email}>${r.phone ? `, ${r.phone}` : ""}`
              + (est ? `\nWebsite calculator estimate: $${Number(est.low).toLocaleString("en-US")} – $${Number(est.high).toLocaleString("en-US")}` : "")
              + `\n\n${r.description}`,
          });
          setMeta({});
        } else {
          setQ(blank(rc));
          setMeta({});
        }
      } catch (ex) {
        if (alive) setErr(ex.message);
      }
    })();
    return () => { alive = false; };
  }, [id, location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const doc = useMemo(() => (card && q ? buildDocument(q, card) : null), [card, q]);

  if (err) return <div className="container"><div className="card error">{err}</div></div>;
  if (!card || !q || !doc) return <div className="container"><div className="card">Loading…</div></div>;

  const cur = card.settings.currency;
  const pages = Math.max(1, parseInt(q.pagesCount) || 1);
  const pt = card.projectTypes.find((p) => p.id === q.projectTypeId);
  const set = (k, v) => setQ((x) => ({ ...x, [k]: v }));
  const toggle = (itemId) => setQ((x) => ({ ...x, selections: { ...x.selections, [itemId]: !x.selections[itemId] } }));
  const flash = (t, bad = false) => { setToast({ t, bad }); setTimeout(() => setToast(null), 3500); };

  const pickType = (ptId) => {
    if (ptId === q.projectTypeId) return;
    const hasSel = Object.values(q.selections).some(Boolean);
    if (hasSel && !window.confirm("Switching project type resets the selected line items to that type's defaults. Continue?")) return;
    setQ((x) => ({ ...x, ...defaultsFor(card, ptId) }));
  };

  const save = async (status) => {
    if (status === "sent" && (!q.clientName.trim() || !q.projectName.trim() || doc.sections.length === 0)) {
      flash("To publish, add a client name, a project name and at least one line item.", true);
      return;
    }
    setBusy(true);
    try {
      const body = { ...q, status };
      const saved = meta.id ? await api.put(`/api/admin/quotes/${meta.id}`, body) : await api.post("/api/admin/quotes", body);
      setMeta({ id: saved.id, number: saved.number, status: saved.status });
      flash(status === "sent" ? `Published ${saved.number}. The client can now find it.` : `Draft ${saved.number} saved.`);
      if (!meta.id) nav(`/admin/builder/${saved.id}`, { replace: true });
    } catch (ex) {
      flash(ex.message, true);
    } finally {
      setBusy(false);
    }
  };

  if (preview) {
    return (
      <div className="container doc-wrap">
        <div className="doc-actions no-print">
          <button className="btn" onClick={() => setPreview(false)}>← Back to editing</button>
          <button className="btn primary" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
        <QuoteDocument doc={doc} meta={{ number: meta.number, clientName: q.clientName, projectName: q.projectName, date: fmtDate(new Date()) }} />
      </div>
    );
  }

  return (
    <div className="container wide">
      <div className="builder-grid">
        <div className="stack">
          <div className="card stack">
            <div className="card-title">
              Client &amp; project
              {meta.number && <span className={"badge " + meta.status}>{meta.number} · {meta.status === "sent" ? "Published" : "Draft"}</span>}
            </div>
            <div className="grid3">
              <label className="field"><span className="label">Client / company name</span>
                <input value={q.clientName} onChange={(e) => set("clientName", e.target.value)} placeholder="Acme Corporation" /></label>
              <label className="field"><span className="label">Client email</span>
                <input type="email" value={q.clientEmail} onChange={(e) => set("clientEmail", e.target.value)} /></label>
              <label className="field"><span className="label">Project name</span>
                <input value={q.projectName} onChange={(e) => set("projectName", e.target.value)} placeholder="Customer Portal Redesign" /></label>
            </div>
            <div className="field">
              <span className="label">Project type</span>
              <div className="type-grid">
                {card.projectTypes.map((p) => (
                  <button type="button" key={p.id} onClick={() => pickType(p.id)}
                    className={"type-card" + (p.id === q.projectTypeId ? " selected" : "")}>
                    <strong>{p.name}</strong><span>{p.description}</span>
                  </button>
                ))}
              </div>
            </div>
            {pt?.pagesBased && (
              <label className="field"><span className="label">Number of pages</span>
                <input type="number" min="1" className="w-120" value={q.pagesCount} onChange={(e) => set("pagesCount", e.target.value)} /></label>
            )}
          </div>

          <div className="card stack">
            <div className="card-title">Pricing assumptions</div>
            <div className="field"><span className="label">Pricing mode</span>
              <div className="pills">
                {[["fixed", "Fixed price"], ["hourly", "Hourly"], ["both", "Both"]].map(([v, l]) => (
                  <button type="button" key={v} className={"pill" + (q.mode === v ? " active" : "")} onClick={() => set("mode", v)}>{l}</button>
                ))}
              </div>
            </div>
            <div className="field"><span className="label">Complexity</span>
              <div className="pills">
                {card.complexityMultipliers.map((c) => (
                  <button type="button" key={c.id} title={c.blurb} className={"pill" + (q.complexity === c.id ? " active" : "")}
                    onClick={() => set("complexity", c.id)}>{c.name} ×{c.multiplier}</button>
                ))}
              </div>
            </div>
            <div className="field"><span className="label">Timeline</span>
              <div className="pills">
                {card.timelineMultipliers.map((t) => (
                  <button type="button" key={t.id} title={t.blurb} className={"pill" + (q.timeline === t.id ? " active" : "")}
                    onClick={() => set("timeline", t.id)}>{t.name} ×{t.multiplier}</button>
                ))}
              </div>
            </div>
          </div>

          {card.phases.map((ph) => {
            const items = card.items.filter((i) => i.phaseId === ph.id);
            if (!items.length) return null;
            const sec = doc.sections.find((s) => s.id === ph.id);
            return (
              <details className="card phase" open key={ph.id}>
                <summary><span>{ph.name}</span><span className="accent">{sec ? sec.subtotalDisplay : "—"}</span></summary>
                <p className="muted small">{ph.blurb}</p>
                {items.map((i) => (
                  <label className="line" key={i.id}>
                    <input type="checkbox" checked={!!q.selections[i.id]} onChange={() => toggle(i.id)} />
                    <div className="grow">
                      <div>{i.name}</div>
                      <div className="muted small">{i.explanation}</div>
                    </div>
                    <div className="strong nowrap">{itemPriceDisplay(i, q.mode, pages, cur)}</div>
                  </label>
                ))}
              </details>
            );
          })}

          <div className="card stack tight">
            <div className="card-title">Internal notes</div>
            <p className="muted small">Never shown to the client.</p>
            <textarea rows={4} value={q.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </div>

        <aside className="card sticky">
          <div className="card-title">Summary</div>
          {doc.sections.length === 0 && <p className="muted small">Select line items to build the quote.</p>}
          {doc.sections.map((s) => (
            <div className="sum-row" key={s.id}><span>{s.name}</span><span>{s.subtotalDisplay}</span></div>
          ))}
          <div className="sum-total">
            <div className="sum-row"><span>Subtotal</span><span>{doc.subtotalDisplay}</span></div>
            <div className="sum-row"><span>Complexity · {doc.complexity.name}</span><span>×{doc.complexity.multiplier}</span></div>
            <div className="sum-row"><span>Timeline · {doc.timeline.name}</span><span>×{doc.timeline.multiplier}</span></div>
          </div>
          <div className="sum-total">
            <div className="label">Estimated total</div>
            <div className="big">{doc.totalDisplay}</div>
            {doc.showRange && <div className="muted small">{doc.rangeDisplay}</div>}
            <div className="muted small">{doc.depositDisplay}</div>
            <div className="muted small">{doc.totalHours} estimated hours</div>
          </div>
          <div className="stack tight" style={{ marginTop: 18 }}>
            <button className="btn primary" disabled={busy} onClick={() => save("sent")}>
              {meta.status === "sent" ? "Save & keep published" : "Save & publish to client"}
            </button>
            <button className="btn" disabled={busy} onClick={() => save("draft")}>
              {meta.status === "sent" ? "Unpublish (save as draft)" : "Save draft"}
            </button>
            <button className="btn" onClick={() => setPreview(true)}>Preview client quote</button>
          </div>
          {toast && <div className={"toast" + (toast.bad ? " err" : "")} style={{ marginTop: 12 }}>{toast.t}</div>}
          <p className="muted small" style={{ marginTop: 14 }}>
            Clients find published quotes by entering the exact client name or project name.
          </p>
        </aside>
      </div>
    </div>
  );
}
