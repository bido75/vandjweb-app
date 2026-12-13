import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { estimate, type EstimateInput, type RateCard } from "../lib/pricing.ts";

const backend = path.resolve(process.cwd(), "..", "quote-platform", "backend");
const sourceCard = JSON.parse(readFileSync(path.join(backend, "seed_data.json"), "utf8"));
const card = { ...sourceCard, ...sourceCard.settings } as RateCard;
const cases: EstimateInput[] = [];

for (const projectType of card.projectTypes) {
  for (const complexity of card.complexityMultipliers) {
    for (const timeline of card.timelineMultipliers) {
      for (const pagesCount of [1, 3, 7, 23]) {
        cases.push({
          projectTypeId: projectType.id,
          complexity: complexity.id,
          timeline: timeline.id,
          pagesCount,
          selections: Object.fromEntries(projectType.defaultItems.map((id) => [id, true])),
        });
      }
    }
  }
}

const python = process.env.PYTHON_BIN || (process.platform === "win32" ? "C:\\Python314\\python.exe" : "python3");
const run = spawnSync(python, [path.join(process.cwd(), "scripts", "pricing-reference.py")], {
  input: JSON.stringify({ card: sourceCard, cases }), encoding: "utf8",
});
if (run.error) throw run.error;
if (run.status !== 0) throw new Error(run.stderr || `Python exited with ${run.status}`);
const expected = JSON.parse(run.stdout) as Array<{ min: number; total: number; max: number; deposit: number }>;

cases.forEach((testCase, index) => {
  const actual = estimate(testCase, card);
  const fields = [["low", "min"], ["total", "total"], ["high", "max"], ["deposit", "deposit"]] as const;
  for (const [jsKey, pyKey] of fields) {
    if (actual[jsKey] !== expected[index][pyKey]) {
      throw new Error(`Pricing mismatch for case ${index} (${jsKey}): JS=${actual[jsKey]}, Python=${expected[index][pyKey]}`);
    }
  }
});

console.log(`Pricing parity passed for ${cases.length} generated cases.`);
