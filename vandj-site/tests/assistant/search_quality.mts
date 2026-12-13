import { searchSite } from "../../lib/assistant/tools";

const questions: [string, string][] = [
  ["Do you build mobile apps for iPhone and Android?", "/services/mobile-app-development"],
  ["Can you build a Shopify store?", "/services/ecommerce"],
  ["Do you do SEO for local businesses?", "/services/seo"],
  ["My office wifi keeps dropping", "/services/computer-networking"],
  ["Can I keep my phone number if I switch to VoIP?", "/services/voip"],
  ["Do you fix slow laptops?", "/services/computer-repair"],
  ["I need a customer portal for my business", "/services/web-app-development"],
  ["Will a redesign hurt my Google rankings?", "/services/website-redesign"],
  ["Do you back up Microsoft 365?", "/services/backup-storage"],
  ["Can you move my website from my current host?", "/services/web-hosting"],
  ["Where are you located?", "/contact"],
];

let passed = 0;
for (const [question, expected] of questions) {
  const results = searchSite(question, 3).map((result) => result.url);
  const ok = results[0] === expected || (expected === "/contact" && results.includes(expected));
  if (ok) passed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${question} -> ${results.join(", ")}`);
}
console.log(`${passed}/${questions.length} search checks passed`);
process.exitCode = passed === questions.length ? 0 : 1;
