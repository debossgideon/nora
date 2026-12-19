import { readFileSync } from "node:fs";
const FIX = [["major", 76.95, "measure"], ["major", 79.19, "measure"], ["mass", 80.47, "man's"], ["make", 71.44, "made"], ["broke", 63.81, "brought"]];
const SERIF = { 19.85: ["willing to submit.", 4], 24: 0 };
const bare = (t) => t.toLowerCase().replace(/[^a-z']/g, "");
export const loadWords = (path) => JSON.parse(readFileSync(path, "utf8")).map((w) => {
  const fix = FIX.find(([from, at]) => bare(w.text) === from && Math.abs(w.start - at) < 0.3);
  return { text: fix ? w.text.replace(new RegExp(fix[0], "i"), fix[2]) : w.text, start: w.start, end: w.end };
});
// Key terms stay whole; "first" ones go italic serif.
const TERMS = ["leadership capacity", "leadership judgment", "background findings", "i do"];
const SERIF_AT = [1.36, 20.32, 24.24, 32.02, 48.55, 72.23, 78.56];
export const toCaptions = (words, end) => {
  const groups = [];
  for (let i = 0; i < words.length; ) {
    const a = words[i], b = words[i + 1];
    const term = b && TERMS.includes(`${bare(a.text)} ${bare(b.text)}`);
    const nextTerm = b && words[i + 2] && TERMS.includes(`${bare(b.text)} ${bare(words[i + 2].text)}`);
    const stops = /[.,?!]$/.test(a.text);
    const fits = b && `${a.text} ${b.text}`.length <= 13 && !stops && !nextTerm && b.start - a.start < 0.6;
    const take = term || fits ? 2 : 1;
    groups.push(words.slice(i, i + take));
    i += take;
  }
  return groups.map((g, i) => {
    const start = g[0].start, next = groups[i + 1]?.[0].start ?? end;
    const serif = SERIF_AT.some((t) => g.some((w) => Math.abs(w.start - t) < 0.06));
    return { text: g.map((w) => w.text).join(" "), start, end: Math.min(next, g.at(-1).end + 0.6), serif };
  });
};
