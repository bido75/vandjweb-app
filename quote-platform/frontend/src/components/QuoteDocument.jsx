// The client-facing, read-only quote. Printed via window.print() → "Save as PDF".
function Row({ l, r }) {
  return (
    <div className="sum-row">
      <span>{l}</span>
      <span>{r}</span>
    </div>
  );
}

export default function QuoteDocument({ doc, meta }) {
  const adjC = doc.complexity.multiplier !== 1;
  const adjT = doc.timeline.multiplier !== 1;

  return (
    <article className="doc">
      <header className="doc-head">
        <div>
          <div className="doc-company">{doc.companyName}</div>
          <div className="muted small">Project Quote{meta.number ? ` · ${meta.number}` : ""}</div>
        </div>
        <div className="doc-meta">
          <div>{meta.date}</div>
          <div>Valid {doc.validityDays} days</div>
        </div>
      </header>

      <div className="doc-parties">
        <div>
          <div className="label-caps">Prepared for</div>
          <div className="strong">{meta.clientName || "—"}</div>
        </div>
        <div>
          <div className="label-caps">Project</div>
          <div className="strong">{meta.projectName || "—"}</div>
        </div>
      </div>

      {doc.sections.map((s) => (
        <section className="doc-section" key={s.id}>
          <h3>{s.name}</h3>
          {s.items.map((i) => (
            <div className="doc-line" key={i.id}>
              <div>
                <div className="strong">{i.name}</div>
                <div className="muted small">{i.explanation}</div>
              </div>
              <div className="doc-price">{i.priceDisplay}</div>
            </div>
          ))}
        </section>
      ))}

      <footer className="doc-totals">
        {(adjC || adjT) && (
          <>
            <Row l="Subtotal" r={doc.subtotalDisplay} />
            {adjC && <Row l={`Complexity adjustment — ${doc.complexity.name}`} r={`×${doc.complexity.multiplier}`} />}
            {adjT && <Row l={`Timeline adjustment — ${doc.timeline.name}`} r={`×${doc.timeline.multiplier}`} />}
          </>
        )}
        <div className="doc-grand">
          <span>Total estimated investment</span>
          <span>{doc.totalDisplay}</span>
        </div>
        {doc.showRange && <div className="muted small right">{doc.rangeDisplay}</div>}
        <div className="muted small right">{doc.depositDisplay}</div>
      </footer>

      {doc.terms && <p className="doc-terms">{doc.terms}</p>}
    </article>
  );
}
