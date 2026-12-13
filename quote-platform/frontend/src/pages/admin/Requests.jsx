import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { fmtDate } from "../../lib/format";

const FILTERS = [["new", "New"], ["quoted", "Quoted"], ["dismissed", "Dismissed"], ["all", "All"]];

export default function Requests() {
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState("new");
  const nav = useNavigate();

  const load = () => api.get("/api/admin/requests").then(setRows);
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => { await api.patch(`/api/admin/requests/${id}`, { status }); load(); };
  const remove = async (id) => {
    if (!window.confirm("Delete this request permanently?")) return;
    await api.del(`/api/admin/requests/${id}`);
    load();
  };

  const count = (f) => (rows || []).filter((r) => f === "all" || r.status === f).length;
  const list = (rows || []).filter((r) => filter === "all" || r.status === filter);

  return (
    <div className="container">
      <div className="page-head">
        <h1>Quote requests</h1>
        <div className="pills">
          {FILTERS.map(([v, l]) => (
            <button key={v} className={"pill" + (filter === v ? " active" : "")} onClick={() => setFilter(v)}>{l} ({count(v)})</button>
          ))}
        </div>
      </div>

      {!rows ? <div className="card">Loading…</div>
        : list.length === 0 ? <div className="card muted">Nothing here yet.</div>
        : (
          <div className="stack">
            {list.map((r) => (
              <div className="card stack tight" key={r.id}>
                <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div className="stack tight" style={{ gap: 2 }}>
                    <h3>{r.projectName}</h3>
                    <div className="muted small">
                      {r.name}{r.company && ` · ${r.company}`} · <a href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`}
                    </div>
                    <div className="muted small">
                      {r.projectTypeName}{r.pagesBased ? ` · ${r.pagesCount} pages` : ""} · {r.timelineName} timeline
                    </div>
                  </div>
                  <div className="row">
                    <span className={"badge " + r.status}>{r.status}</span>
                    <span className="muted small">{fmtDate(r.createdAt)}</span>
                  </div>
                </div>
                {r.estimate && (
                  <div className="estimate-note small">
                    Calculator estimate: <strong>${Number(r.estimate.low).toLocaleString("en-US")} – ${Number(r.estimate.high).toLocaleString("en-US")}</strong>
                    {" "}({Object.keys(r.estimate.selections || {}).length} features, {r.estimate.complexity} complexity)
                  </div>
                )}
                {r.source && <div className="muted small">Source: {r.source}</div>}
                <p className="pre" style={{ margin: 0 }}>{r.description}</p>
                <div className="row">
                  {r.status === "quoted" && r.quoteId
                    ? <button className="btn small" onClick={() => nav(`/admin/builder/${r.quoteId}`)}>Open quote</button>
                    : <button className="btn primary small" onClick={() => nav(`/admin/builder?request=${r.id}`)}>Create quote from this</button>}
                  {r.status === "new" && <button className="btn small" onClick={() => setStatus(r.id, "dismissed")}>Dismiss</button>}
                  {r.status === "dismissed" && <button className="btn small" onClick={() => setStatus(r.id, "new")}>Restore</button>}
                  <button className="btn small danger" onClick={() => remove(r.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
