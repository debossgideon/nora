// recase.mjs: fix capitals in each reel's check/transcript.json (a backup is kept as transcript.raw.json).
// Sentence starts (after . ? ! or a gap over 0.7 s, and the first word), "I"/"I'm"/…, and proper nouns.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const PROPER = { uk: "UK", nigeria: "Nigeria", nigerian: "Nigerian", nigerians: "Nigerians", indian: "Indian", philippine: "Philippine",
  islam: "Islam", christian: "Christian", christianity: "Christianity", bible: "Bible", western: "Western", african: "African", ceo: "CEO" };
for (const k of process.argv.slice(2)) {
  const raw = `${k}/check/transcript.raw.json`, p = `${k}/check/transcript.json`;
  if (!existsSync(raw)) writeFileSync(raw, readFileSync(p));
  const w = JSON.parse(readFileSync(raw, "utf8"));
  let n = 0;
  const out = w.map((x, i) => {
    let t = x.text;
    const m = /^([^a-z]*)([a-z][a-z']*)(.*)$/i.exec(t);
    if (m) {
      const [, pre, word, post] = m, lw = word.toLowerCase();
      let fixed = word;
      if (PROPER[lw]) fixed = PROPER[lw];
      else if (/^i('m|'ll|'ve|'d)?$/.test(lw)) fixed = "I" + word.slice(1);
      const prev = w[i - 1];
      const start = !prev || /[.?!]["”]?$/.test(prev.text) || x.start - prev.end > 0.7;
      if (start) fixed = fixed[0].toUpperCase() + fixed.slice(1);
      t = pre + fixed + post;
    }
    if (t !== x.text) n++;
    return { ...x, text: t };
  });
  writeFileSync(p, JSON.stringify(out, null, 1));
  console.log(k, "recased", n, "words");
}
