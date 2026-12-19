// Checks a cut lost no speech: compares the word sequence of the original
// transcript with a transcript of the cut (LCS diff) and lists missing words
// with their original timestamps. ASR noise means a few one-off mismatches are
// normal; clusters of missing words point at a bad cut.
// Usage: node verify-cut.mjs <original transcript.json> <cut transcript.json>
import { readFileSync } from "node:fs";

const [origPath, cutPath] = process.argv.slice(2);
if (!origPath || !cutPath) throw new Error("Usage: node verify-cut.mjs <original.json> <cut.json>");

const norm = (t) => t.toLowerCase().replace(/[^a-z0-9']/g, "");
const load = (p) => JSON.parse(readFileSync(p, "utf8")).map((w) => ({ ...w, n: norm(w.text) })).filter((w) => w.n);
const a = load(origPath);
const b = load(cutPath);

function lcsTable(x, y) {
  const t = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i -= 1) {
    for (let j = y.length - 1; j >= 0; j -= 1) {
      t[i][j] = x[i].n === y[j].n ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    }
  }
  return t;
}

function missingFrom(x, y) {
  const t = lcsTable(x, y);
  const missing = [];
  let i = 0;
  let j = 0;
  while (i < x.length) {
    if (j < y.length && x[i].n === y[j].n) { i += 1; j += 1; }
    else if (j < y.length && t[i][j + 1] >= t[i + 1][j]) j += 1;
    else { missing.push(x[i]); i += 1; }
  }
  return { missing, matched: t[0][0] };
}

const { missing, matched } = missingFrom(a, b);
process.stdout.write(`Original ${a.length} words, cut ${b.length} words, matched ${matched} (${((matched / a.length) * 100).toFixed(1)}%)\n`);
missing.forEach((w) => process.stdout.write(`  missing "${w.text}" @${w.start.toFixed(2)}\n`));
