// merge.mjs: every word + timing from check/transcript.medium-v1.json (complete), punctuation and capitals from
// check/transcript.raw.json (punctuated pass), matched word-by-word (LCS). Unmatched words keep their own text.
import { readFileSync, writeFileSync } from "node:fs";
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9%]/g, "");
for (const k of process.argv.slice(2)) {
  const A = JSON.parse(readFileSync(`${k}/check/transcript.medium-v1.json`, "utf8"));
  const B = JSON.parse(readFileSync(`${k}/check/transcript.raw.json`, "utf8"));
  const a = A.map((x) => norm(x.text)), b = B.map((x) => norm(x.text));
  const L = Array.from({ length: a.length + 1 }, () => new Int32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const map = new Array(a.length).fill(-1);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { map[i++] = j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const out = A.map((x, i) => ({ ...x, text: map[i] >= 0 ? B[map[i]].text : x.text.toLowerCase() }));
  // sentence starts after . ? ! get a capital even on unmatched words
  out.forEach((x, i) => { if ((i === 0 || /[.?!]$/.test(out[i - 1].text)) && /^[a-z]/.test(x.text)) x.text = x.text[0].toUpperCase() + x.text.slice(1); });
  writeFileSync(`${k}/check/transcript.raw.json`, JSON.stringify(out, null, 1));
  console.log(k, "words", out.length, "matched", map.filter((v) => v >= 0).length);
}
