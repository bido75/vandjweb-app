import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { fmtDate } from "../../lib/format";

export default function Quotes() {
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const nav = useNavigate();

  const load = () => api.get("/api/admin/quotes").then(setRows);
  useEffect(() => { load(); }, []);

  const duplicate = async (id) => {
    const q = await api.post(`/api/admin/quotes/${id}/duplicate`);
    nav(`/admin/builder/${q.id}`);
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete ${r.number}? This can't be undone.`)) return;
    await api.del(`/api/admin/quotes/${r.id}`);
    load();
  };

  const s = search.trim().toLowerCase();
  const list = (rows || []).filter((r) =>
    (filter === "all" || r.status === filter) &&
    (!s || [r.number, r.clientName, r.projectName, r.clientEmail].some((v) => (v || "").toLowerCase().includes(s)))
  );

  return (
    <div className="container wide">
      <div className="page-head">
        <h1>Saved quotes</h1>
        <div className="row">
          <div className="pills">
            {[["all", "All"], ["sent", "Published"], ["draft", "Drafts"]].map(([v, l]) => (
              <button key={v} className={"pill" + (filter === v ? " active" : "")} onClick={() => setFilter(v)}>{l}</button>
            ))}
          </div>
          <input style={{ width: 260 }} placeholder="Search number, client, project…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {!rows ? <div className="card">Loading…</div>
        : list.length === 0 ? <div className="card muted">No quotes found.</div>
        : (
          <div className="cards">
            {list.map((r) => (
              <div className="card stack tight" key={r.id}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span className="muted small">{r.number}</span>
                  <span className={"badge " + r.status}>{r.status === "sent" ? "Published" : "Draft"}</span>
                </div>
                <h3>{r.projectName || "(untitled project)"}</h3>
                <div className="muted small">{r.clientName || "No client name"} · {r.projectTypeName}</div>
                <div className="muted small">Updated {fmtDate(r.updatedAt)}</div>
                <div className="big-sm">{r.totalDisplay}</div>
                <div className="row">
                  <button className="btn primary small grow" onClick={() => nav(`/admin/builder/${r.id}`)}>Open</button>
                  <button className="btn small" onClick={() => duplicate(r.id)}>Duplicate</button>
                  <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
