import { useEffect, useState } from "react";
import { api, getToken } from "../../api";
import { fmtDate } from "../../lib/format";

const FILTERS = [["ANY", "Active on any channel"], ["SMS", "SMS opted in"], ["EMAIL", "Email opted in"], ["ALL", "All records"]];

export default function MarketingLeads() {
  const [channel, setChannel] = useState("ANY");
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setRows(null); setError("");
    api.get(`/api/admin/marketing-leads?channel=${channel}`).then(setRows).catch((e) => setError(e.message));
  }, [channel]);

  const download = async () => {
    const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
    const response = await fetch(`${base}/api/admin/marketing-leads?channel=${channel}&format=csv`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!response.ok) { setError("Could not export the current list."); return; }
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url; link.download = "marketing-leads.csv"; link.click();
    URL.revokeObjectURL(url);
  };

  return <div className="container">
    <div className="page-head">
      <div><h1>Marketing leads</h1><p className="muted small">Only contact people through channels marked OPTED_IN.</p></div>
      <div className="row">
        <label className="small">Filter <select value={channel} onChange={(e) => setChannel(e.target.value)}>{FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <button className="btn small" onClick={download}>Export CSV</button>
      </div>
    </div>
    {error && <div role="alert" className="card">{error}</div>}
    {!rows ? <div className="card" role="status">Loading…</div> : rows.length === 0 ? <div className="card muted">No matching marketing leads.</div> :
      <div className="card" style={{ overflowX: "auto" }} role="region" aria-label="Marketing leads" tabIndex="0">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <caption className="muted small" style={{ textAlign: "left", paddingBottom: 12 }}>{rows.length} preference records</caption>
          <thead><tr><th scope="col">Contact</th><th scope="col">Interest</th><th scope="col">SMS</th><th scope="col">Email</th><th scope="col">Updated</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}>
            <td><strong>{row.fullName || "Unnamed"}</strong><br /><span className="small">{row.email || "—"}<br />{row.phoneE164 || "—"}</span></td>
            <td>{row.interestTag || "—"}<br /><span className="muted small">{row.source || "—"}</span></td>
            <td><span className={`badge ${row.smsStatus === "OPTED_IN" ? "quoted" : "dismissed"}`}>{row.smsStatus}</span></td>
            <td><span className={`badge ${row.emailStatus === "OPTED_IN" ? "quoted" : "dismissed"}`}>{row.emailStatus}</span></td>
            <td className="small">{fmtDate(row.updatedAt)}</td>
          </tr>)}</tbody>
        </table>
      </div>}
  </div>;
}
