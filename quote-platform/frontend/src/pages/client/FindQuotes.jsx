import { useState } from "react";
import { api } from "../../api";
import QuoteDocument from "../../components/QuoteDocument";
import { fmtDate } from "../../lib/format";

export default function FindQuotes() {
  const [query, setQuery] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [results, setResults] = useState(null);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const search = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true); setSelected(null);
    try {
      setResults(await api.post("/api/public/quotes/lookup", { query }));
      setLastQuery(query.trim());
    } catch (ex) {
      setErr(ex.status === 429 ? "Too many attempts. Please wait a minute and try again." : ex.message);
    } finally {
      setBusy(false);
    }
  };

  if (selected) {
    return (
      <div className="container doc-wrap">
        <div className="doc-actions no-print">
          <button className="btn" onClick={() => setSelected(null)}>← Back to my quotes</button>
          <button className="btn primary" onClick={() => window.print()}>Download / Print PDF</button>
        </div>
        <QuoteDocument
          doc={selected.document}
          meta={{ number: selected.number, clientName: selected.clientName, projectName: selected.projectName, date: fmtDate(selected.date) }}
        />
      </div>
    );
  }

  return (
    <div className="container narrow stack">
      <form className="card stack" onSubmit={search}>
        <div>
          <h2>Find my quotes</h2>
          <p className="muted small">
            For your privacy, enter the <strong>exact full company/client name</strong> or the{" "}
            <strong>full project name</strong> as it appears on your quote. Partial names won't match.
          </p>
        </div>
        <div className="row">
          <input className="grow" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Acme Corporation or Acme Customer Portal Redesign" />
          <button className="btn primary" disabled={busy || query.trim().length < 3}>
            {busy ? "Searching…" : "Find quotes"}
          </button>
        </div>
        {err && <div className="error">{err}</div>}
      </form>

      {results && results.length === 0 && (
        <div className="card muted">
          No quotes match "{lastQuery}". Check the spelling, or contact us if you haven't received your quote yet.
        </div>
      )}

      {results && results.length > 0 && (
        <div className="cards">
          {results.map((r) => (
            <div className="card stack tight" key={r.id}>
              <div className="muted small">{r.number} · {fmtDate(r.date)}</div>
              <h3>{r.projectName}</h3>
              <div className="muted small">{r.clientName} · {r.projectTypeName}</div>
              <div className="big-sm">{r.document?.totalDisplay}</div>
              <button className="btn primary" onClick={() => setSelected(r)}>View &amp; download</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
