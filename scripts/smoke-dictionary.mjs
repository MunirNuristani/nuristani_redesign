#!/usr/bin/env node
// Post-deploy smoke test for the dictionary API.
// Usage: node scripts/smoke-dictionary.mjs [baseUrl]   (default https://nuristani.info)
// Exits non-zero if a known word is missing from either dictionary.
const base = (process.argv[2] || "https://nuristani.info").replace(/\/$/, "");
const checks = [
  { dict: "dariToNuristani", q: "خانه" },
  { dict: "nuristaniToPashtoDari", q: "تَته" },
];
let failed = 0;
for (const { dict, q } of checks) {
  const url = `${base}/api/dictionary/search?dict=${dict}&q=${encodeURIComponent(q)}&mode=search`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    const n = data.exactMatches?.length ?? 0;
    console.log(`${n > 0 ? "PASS" : "FAIL"}  ${dict}  "${q}"  -> ${n} exact, ${data.similarWords?.length ?? 0} similar`);
    if (n === 0) failed++;
  } catch (err) {
    console.log(`FAIL  ${dict}  "${q}"  -> ${err.message}`);
    failed++;
  }
}
process.exit(failed ? 1 : 0);
