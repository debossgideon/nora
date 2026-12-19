// overlays3.mjs: overlays.json + style.css for the fresh reels r16-r21 (same rules as overlays2.mjs). Every time is anchored to a spoken phrase in
// <reel>/check/transcript.json, so a re-cut only needs a re-run. Graphics share one band: each one is
// trimmed to end 0.1 s before the next starts. Prints any phrase it cannot find.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";

const H = homedir() + "/.claude/skills/smart-edit/styles/";
const base = readFileSync(H + "warm-serif/style.css", "utf8") + readFileSync(H + "brand-fonts.css", "utf8");
const css = (pill, tight) => base + `
/* graphics on the chest/lap; place.mjs lowers the ones that share the screen with the host */
.hook{top:810px}.pill-wrap{top:${pill}px}
.section{top:800px}.section .label{display:block}
.fx-top{top:810px}.comment{top:820px}
.cap{top:1300px}.emph{top:1180px}
.fx-badge>.in{display:flex;justify-content:center;align-items:flex-start}
.fx-pill{position:relative;left:0!important;font-size:46px;padding:16px 34px;background:rgba(14,11,9,.78)}
.fx-card{background:rgba(14,11,9,.78)}
.section.onhost .star{visibility:hidden}
.hook.onhost>.in{background:radial-gradient(closest-side,rgba(38,2,12,.88),rgba(38,2,12,.72) 62%,rgba(38,2,12,0))}
.hook .title{white-space:normal}${tight ? ".hook .title{font-size:104px}" : ""}
`;

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9%]/g, "");
let W = [], K = "", missing = 0;
const find = (phrase, nth = 1) => {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  const n = W.map((x) => norm(x.text));
  let hit = 0;
  for (let i = 0; i + p.length <= n.length; i++) {
    if (p.every((q, j) => n[i + j] === q) && ++hit === nth) return [i, i + p.length - 1];
  }
  console.log(K, "PHRASE NOT FOUND:", phrase); missing++; return null;
};
const t = (ph, nth) => { const r = find(ph, nth); return r ? +(W[r[0]].start).toFixed(2) : 0; };
const te = (ph, nth) => { const r = find(ph, nth); return r ? +(W[r[1]].end).toFixed(2) : 0; };

// graphic builders (until = soft end; trimmed later so nothing overlaps)
const S = (ph, label, title, len = 3.4) => ({ kind: "section", at: t(ph), len, label, title });
const B = (ph, text, len = 2.4) => ({ kind: "badge", at: t(ph), len, text });
const Kc = (ph, title, lines, check = true, len) => ({ kind: "card", at: t(ph), len, title, lines, check });
const E = (ph, lead, big) => { const r = find(ph); return r ? { from: +W[r[0]].start.toFixed(2), to: +(W[r[1]].end + 0.5).toFixed(2), lead, big } : null; };
// corrections: phrase as heard -> phrase as said (word-for-word when counts match, else on the first word)
const fix = (heard, said) => {
  const r = find(heard); if (!r) return {};
  const a = said.split(" "), out = {};
  const ids = W.slice(r[0], r[1] + 1).map((x) => `${x.text}@${x.start.toFixed(2)}`);
  if (a.length === ids.length) ids.forEach((id, i) => { if (W[r[0] + i].text !== a[i]) out[id] = a[i]; });
  else ids.forEach((id, i) => { out[id] = i === 0 ? said : ""; });
  return out;
};


const REELS = {
  r16: () => ({
    pill: 1080, tag: "Designed to lead? You decide", word: "DISAGREE",
    hook: [4.0, "Not designed", "to lead?", "WOMEN AND POWER", "YOUNG MONEY SAYS"], tight: true,
    k: "defend problem divorce data UK law power abuse designed nature head",
    c: { ...fix("Also, great so Over the man yeah.", "Awesome. Great submission. Over the men. Yeah.") },
    g: [S("where the problem is coming from", "He says:", "The problem?", 3), S("Most divorce happen in the UK", "His claim:", "UK divorces", 3), B("a law to protect", "A law to protect men?", 2.6),
      B("find something to cause an issue", "“They find an issue”", 2.6), S("once you give a woman power", "His reason:", "Power", 3)],
    e: [E("defend the men", "I'm not here to", "defend men"), E("tend to abuse it", "They tend to", "abuse it"), E("not designed from nature", "Not designed to be", "the head")],
  }),
  r17: () => ({
    pill: 1080, tag: "Dads, be present", word: "PRESENT",
    hook: [4.0, "The soldier", "dad", "KIDS TURNED AGAINST HIM", "YOUNG MONEY'S STORY"], tight: true,
    k: "career job present military nation leave poisoned kids families fathers",
    c: { ...fix("Just that We also", "You also"), ...fix("so few men", "some few men"), ...fix("On a ditipus whom", "…"), ...fix("don't Against", "don't turn the children against") },
    g: [B("based on their career", "Some jobs keep dads away", 2.6), S("military man", "Imagine:", "A soldier", 3),
      B("won't allow him", "No leave allowed", 2.2), S("Beautiful submission", "Her reply:", "Good women exist", 3),
      S("present in their families", "Her take:", "Be present", 3)],
    e: [E("poisoned the kids", "The wife already poisoned", "the kids"), E("vice versa", "Against their fathers,", "vice versa")],
  }),
  r18: () => ({
    pill: 1160, tag: "Next: 3 things every wife must do", word: "KING",
    hook: [4.4, "You need", "to change", "HIS FINAL WORD", "YOUNG MONEY"], tight: true,
    k: "marriage beautiful change king best communication listen talk irritating",
    c: { ...fix("I mean, man,", "I'm a man."), ...fix("in a home", "in the home") },
    g: [S("final word", "Her question:", "Final word?", 3), B("Marriage is a beautiful thing", "“Marriage is a beautiful thing”", 2.8),
      B("Men are going through a lot", "Men are going through a lot", 2.6), S("feel like a king", "His advice:", "Make him king", 3),
      B("Keep treating him right", "Keep treating him right", 2.6),
      Kc("Try to know what he likes", "Know your man", [["what he likes", "What he likes"], ["irritating him", "What irritates him"], ["men don't speak", "Men don't always speak"]], true, 9),
      S("Communication is a very vital thing", "The key:", "Communicate", 3.2), B("he will tell you", "He will tell you", 2.2)],
    e: [E("you guys need to change", "African women, you need to", "change"), E("best of him", "He brings out the", "best of him"), E("always listen", "When he's pointing,", "listen")],
  }),
  r19: () => ({
    pill: 1080, tag: "What really causes cheating?", word: "CAUSE",
    hook: [3.6, "What causes", "cheating?", "YOUNG MONEY'S ANSWER", "HE SAYS IT'S THIS"], tight: true,
    k: "lead wife authority suggestion cheating truth society",
    c: { ...fix("lead a right", "lead aright"), ...fix("he says most men", "you see most men") },
    g: [S("must work with the wife", "Rule one:", "Work together", 3), B("ready to be worked with", "If she's willing", 2.2),
      B("not taking a suggestion", "She won't take suggestions", 2.6)],
    e: [E("start cheating", "You begin to see them", "cheating"), E("that is the truth", "That is", "the truth")],
  }),
  r20: () => ({
    pill: 1080, tag: "Full episode: Degxifi Connect", word: "BLOOPER",
    hook: [3.4, "Before the", "show", "BEHIND THE SCENES", "TAKE ONE"],
    k: "ready topic action everyone guest camera",
    c: { ...fix("And it's the first time I'm seeing him when I'm talking to him, he has brought him so much", "(studio chatter)"),
      ...fix("misaiwe Gideon Desmonte, popular in the national Money.", "Mr. Gideon Desmond, popularly known as Young Money."),
      ...fix("You're not a beginner, you're a programmer, You're a beginner.", "You're not looking at your camera.") },
    g: [B("woman topic", "“It's the woman topic?”", 2.6), S("Good day, everyone", "Take one:", "Rolling", 3),
      B("excited to be back", "Take one: rolling", 2.6), B("amazing guest", "An amazing guest", 2.6), B("very crucial topic", "“A very crucial topic”", 2.6), B("introduce yourself", "Guest intro…", 2.2),  B("all right", "Take two coming up", 2.2)],
    e: [E("Let's do it", "Okay,", "let's do it")],
  }),
  r21: () => ({
    pill: 1080, tag: "Watch every part on @degxifi", word: "WHY",
    hook: [3.8, "Young Money", "is here", "DEGXIFI CONNECT · EPISODE 1", "NEW EPISODE"], tight: true,
    k: "Degxifi guest crucial money wealthy unmarried Nigeria",
    c: { ...fix("dexify", "Degxifi"), ...fix("misai wigirion. This month,", "Mr. Gideon Desmond,"), ...fix("battlers", "bachelors") },
    g: [B("special guest", "A special guest", 2.4), S("dissect today", "Today's topic:", "Rich & single", 3.2)],
    e: [E("your name sounds like money", "Your name sounds like", "money"), E("unmarried battlers", "Young, wealthy,", "unmarried")],
  }),
};

for (const [k, spec] of Object.entries(REELS)) {
  K = k; W = JSON.parse(readFileSync(`${k}/check/transcript.json`, "utf8"));
  const r = spec();
  const edl = JSON.parse(readFileSync(`${k}/edl.json`, "utf8"));
  const sum = edl.segments.reduce((s, x) => s + x.out - x.in, 0);
  const [hookEnd, plain, accent, caps, pill] = r.hook;
  const em = r.e.filter(Boolean);
  // band items in time order, each ends before the next starts; emphasis keeps its own band
  const ctaAt = +(sum - 5).toFixed(2);
  const band = [{ kind: "hook", at: 0.05, end: hookEnd }, ...r.g.map((g) => ({ ...g, end: g.at + (g.len ?? 3) }))]
    .filter((g) => g.at < ctaAt - 1.2).sort((a, b) => a.at - b.at);
  // nothing starts while the hook is up: hold it until just after the hook
  for (const g of band) if (g.kind !== "hook" && g.at < hookEnd + 0.1) { const d = g.end - g.at; g.at = +(hookEnd + 0.1).toFixed(2); g.end = g.at + d; }
  // nothing in the band sits on a split screen: move it to just after the split (or drop it)
  let tt = 0; const splits = edl.segments.map((x) => { const a = tt; tt += x.out - x.in; return { cam: x.cam, a, b: tt }; }).filter((x) => x.cam === "S");
  for (const g of band) for (let sp; (sp = splits.find((x) => g.at < x.b && g.end > x.a)) && g.kind !== "hook";) { const d = g.end - g.at; g.at = +(sp.b + 0.1).toFixed(2); g.end = g.at + d; g.moved = true; }
  band.sort((a, b) => a.at - b.at);
  for (let i = band.length - 1; i > 0; i--) if (band[i].at < band[i - 1].at + 1.2 && band[i].moved) { console.log(k, "DROPPED (split)", band[i].title ?? band[i].text); band.splice(i, 1); }
  band.push({ kind: "cta", at: ctaAt });
  band.forEach((g, i) => { if (g.kind === "cta") return; const nx = band[i + 1]; if (nx && g.end > nx.at - 0.1) g.end = nx.at - 0.1; if (g.end - g.at < 1.2) console.log(k, "SHORT", g.kind, g.title ?? g.text, (g.end - g.at).toFixed(2)); });
  band.pop();
  let n = 0;
  const fx = band.filter((g) => g.kind === "badge" || g.kind === "card").map((g) => g.kind === "badge"
    ? { type: "badge", id: "b" + n++, at: g.at, until: +g.end.toFixed(2), text: g.text, y: 900, x: 0 }
    : { type: "card", id: "c" + n++, at: g.at, until: +g.end.toFixed(2), title: g.title, lines: g.lines.map(([ph, text]) => ({ at: t(ph), text, ...(g.check ? { check: true } : {}) })) });
  const sections = band.filter((g) => g.kind === "section").map((g) => ({ at: g.at, dur: +(g.end - g.at).toFixed(2), label: g.label, title: g.title }));
  const ov = {
    transcript: "check/transcript.json", corrections: r.c, keywords: r.k.split(" "),
    hookTitle: { start: 0.05, end: +band[0].end.toFixed(2), plain, accent, caps, pill },
    sections, emphasis: em, fx,
    commentCard: { at: ctaAt, dur: +(sum - ctaAt).toFixed(2), text: r.word, who: "@degxifi" },
    outro: { at: +(sum + 0.1).toFixed(2), handle: "@degxifi", tagline: r.tag },
  };
  writeFileSync(`${k}/overlays.json`, JSON.stringify(ov, null, 1));
  writeFileSync(`${k}/style.css`, css(r.pill, r.tight));
  console.log(k, "cut", sum.toFixed(1) + "s", "| sections", sections.length, "emphasis", em.length, "fx", fx.length, "cta", ctaAt);
}
if (missing) console.log("MISSING PHRASES:", missing);
