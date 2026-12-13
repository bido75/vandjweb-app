// Refreshes content/rate-card.snapshot.json from the live quote platform.
// The calculator loads live prices at runtime; this snapshot is only its offline fallback.
import { writeFile } from "node:fs/promises";

const base = (process.env.NEXT_PUBLIC_QUOTE_API_URL || "https://quotes.vandjwebdesign.com").replace(/\/$/, "");
const res = await fetch(`${base}/api/public/estimator`);
if (!res.ok) {
  console.error(`Could not load ${base}/api/public/estimator (HTTP ${res.status}).`);
  process.exit(1);
}
const data = await res.json();
await writeFile(new URL("../content/rate-card.snapshot.json", import.meta.url), JSON.stringify(data, null, 1));
console.log(`Saved ${data.items.length} line items and ${data.projectTypes.length} project types.`);
