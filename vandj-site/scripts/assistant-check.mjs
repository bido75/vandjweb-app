#!/usr/bin/env node
const base = (process.argv[2] || "http://localhost:3001").replace(/\/$/, "");
const response = await fetch(`${base}/api/assistant`).catch((error) => ({ ok: false, status: 0, json: async () => ({ error: String(error) }) }));
const data = await response.json().catch(() => ({}));
if (!data.checks) {
  console.log(`Could not run the check (${response.status}): ${data.error || "is the site running?"}`);
  process.exitCode = 1;
} else {
  for (const check of data.checks) console.log(`${check.ok ? "PASS" : "FAIL"} ${check.step}: ${check.detail}`);
  process.exitCode = data.ok ? 0 : 1;
}
