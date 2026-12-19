// overlays2.mjs: overlays.json + style.css for reels r6-r15. Every time is anchored to a spoken phrase in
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
  r6: () => ({
    pill: 1080, tag: "Marriages abroad: true or false?", word: "AGREE",
    hook: [4.0, "Divorce in", "the UK", "WHY NIGERIAN MARRIAGES CRASH", "YOUNG MONEY SAYS"],
    k: "divorce UK Nigerians wives poverty peacefully power money marriage",
    c: { ...fix("the business to", "the basis to"), ...fix("they're under some marriage", "they understand marriage"), ...fix("where the lady feels that he has power", "where the lady feels that she has power"), ...fix("she has, it cannot make its own money", "she can now make her own money") },
    g: [B("coming from nigeria", "Divorce in the UK: Nigerians?"), S("the business to", "Her question:", "The proof?"),
      B("indian guys", "Indian & Filipino couples stay"), B("divorcing often", "Nigerians divorcing often"),
      S("Most of these young ladies", "Reason one:", "Taking his place"), S("Secondly", "Reason two:", "Escape poverty", 2.6),
      B("Once they get to the UK", "In the UK: she has power", 3)],
    e: [E("escape poverty", "Marriage as a means to", "escape poverty"), E("they don't want marriage", "Once she has money,", "no marriage")],
  }),
  r7: () => ({
    pill: 1080, tag: "Would you marry a made woman?", word: "POWER",
    hook: [4.4, "Men avoid", "rich women?", "SHE'S ALREADY MADE", "WOMEN OVER 40, SINGLE"], tight: true,
    k: "career controlled control designed charge threatened superior crash power",
    c: { ...fix("so what about the wee men", "so what about the women"), ...fix("a man who is no to that", "a man who is lower to that") },
    g: [B("she's big", "“She's big, can't be controlled”", 2.8), B("running after those ones", "They chase who they can control", 3),
      B("once get married because of money", "Married for money?"), S("over 40", "Her question:", "Single at 40+?"),
      S("a man is designed to be in control", "His answer:", "Built to lead"), B("just get me", "“Let me express myself”", 2.2),
      B("most men seem threatened", "Men feel threatened", 2.6), B("that marriage will crash", "“That marriage will crash”")],
    e: [E("designed to be in charge", "A man is designed to be", "in charge"), E("because women abuse power", "Because women", "abuse power")],
  }),
  r8: () => ({
    pill: 1080, tag: "Do women abuse power?", word: "DISAGREE",
    hook: [4.0, "Do women", "abuse power?", "EVEN HIS MOTHER?", "HE SAID IT"], tight: true,
    k: "percentage generalize exception sisters mother masculinity misbehaving charge money",
    c: {},
    g: [S("I think you say some women", "Her pushback:", "Only some?", 3), B("85", "“85–90% means I can generalize”", 3),
      B("So you have sisters", "Do you have sisters?", 2.2), S("Now what do I mean", "What happens:", "He loses himself", 3.2),
      B("the man have to bow", "The man has to bow"), B("misbehaving", "She starts misbehaving"),
      B("scared of their", "Scared of her rising", 2.6)],
    e: [E("including my mother", "I mean including", "my mother"), E("married for the money", "As if she married for", "the money")],
  }),
  r9: () => ({
    pill: 1080, tag: "Is it a man's problem?", word: "LOVE",
    hook: [4.0, "Insecure", "men?", "THE HOST PUSHES BACK", "IS IT A MAN'S PROBLEM?"],
    k: "control inferiority subdue short legacy sustainability love",
    c: { ...fix("this is a mass problem", "this is a man's problem"), ...fix("on the mass part", "on the man's part"), ...fix("so be sure that", "so that"), ...fix("woman also control that is", "woman or to control the woman. That is"), ...fix("you actually mistreated me", "you, you"), ...fix("That was explaining", "I was explaining") },
    g: [B("scared", "Scared of women rising"),
      B("purpose of a marriage", "Marriage is for control?", 2.6), S("That is not what I said", "He fires back:", "Not what I said", 2.8),
      Kc("my question is", "Marriage is for…", [["love", "Love"], ["sustainability", "Sustainability"], ["legacy", "Legacy"]], true, 7)],
    e: [E("inferiority complex", "An inferiority", "complex?"), E("You caught me short", "You caught me", "short")],
  }),
  r10: () => ({
    pill: 1080, tag: "Who leads your home?", word: "LEAD",
    hook: [3.8, "Who is the", "head?", "OF THE HOME", "CONTROL OR LEAD?"],
    k: "leader head boat family headship control lead body leadership",
    c: { ...fix("take a hardship", "take the headship"), ...fix("your human past", "your human body"), ...fix("leadership demand actually", "leadership the man actually"), ...fix("is this what they call it", "is it social science, how you call it"), ...fix("Let's talk about this", "She just told this") },
    g: [S("In a marriage, who is the leader", "His question:", "Who leads?", 3), B("women want to be the head", "Women want to be the head", 2.6),
      S("In social science", "Social science:", "Man is head", 3), B("take a hardship", "“Women want the headship”", 2.4),
      B("your head, controls", "Head controls the body", 2.6), S("how about you say lead", "Her fix:", "Say “lead”", 3),
      B("you are the one saying control", "“You said control”", 2.4)],
    e: [E("two heads in a boat", "You can't have", "two heads"), E("I am not your head", "I am not", "your head"), E("leader of the family", "The man is the", "leader")],
  }),
  r11: () => ({
    pill: 1160, tag: "Part 2: what “I do” really means", word: "VISION",
    hook: [4.2, "Men with", "no vision", "MARRY ABOVE THEIR LEAGUE", "THE HOST'S TAKE"],
    k: "lead rebel husband infidelity responsible capacity vision foresight league",
    c: { ...fix("great summation", "Great submission."), ...fix("you find that that these", "you find out that these") },
    g: [B("men are supposed to lead", "Men are supposed to lead", 2.6), S("rebel against", "Why she rebels:", "He falls short", 3.4),
      B("infidelity", "Infidelity"), B("providing for the family", "Not providing", 2.2),
      Kc("Capacity", "What it takes", [["Capacity", "Capacity"], ["leadership", "Leadership"], ["insight", "Insight"], ["vision", "Vision"], ["foresight", "Foresight"]], true, 4.5),
      S("and then they complain", "Then he complains:", "She won't submit", 3.4), B("what do you say about that", "So what do you say?", 2.2),
      B("a man chooses a woman", "“A man chooses a woman”", 3)],
    e: [E("above their league", "They marry above their", "league"), E("nothing for you to lead with", "Nothing for you to", "lead with")],
  }),
  r12: () => ({
    pill: 1080, tag: "Her home too. Agree?", word: "PARTNER",
    hook: [4.0, "It's her", "home too", "MARRIAGE IS A PARTNERSHIP", "THE HOST SAYS"],
    k: "partnership mindset control rebel home men",
    c: { ...fix("their world is a fine asset", "their word is the final say") },
    g: [B("most men don't understand", "Most men don't get this", 2.8), S("they must control", "The problem:", "Control", 3.2),
      B("their world", "“His word is the final say”", 2.6), S("rebel", "Why she rebels:", "She has no say", 3.4),
      B("should be understood by men", "Men, understand this", 2.4)],
    e: [E("they need to be partnership", "Marriage needs", "partnership"), E("also the woman's home", "It's also", "her home")],
  }),
  r13: () => ({
    pill: 1080, tag: "Whose fault was it?", word: "CHARACTER",
    hook: [4.0, "Married as a", "virgin", "THEN HE STARTED CHEATING", "A TRUE STORY"],
    k: "cheat submit submissive virgin crying character wife",
    c: { ...fix("what do you mean a man is a virgin", "what you mean by married as a virgin"), ...fix("led him to such a thing", "led him to start cheating"), ...fix("now he's married now and he's not cheating", "is married now and he's now cheating") },
    g: [B("cheat on their wives", "Men cheat when she won't submit?", 3), S("a very submissive woman", "What if she's", "Submissive?", 3),
      B("one week", "She waits a whole week", 2.2), B("I didn't say in all cases", "“Most cases, not all”", 2.6),
      S("I met a guy", "His story:", "The virgin", 3), B("the guy told me", "A virgin until marriage", 2.6),
      S("based on the character", "His answer:", "Her character", 3), B("I don't think the man", "Can't he control himself?", 2.4)],
    e: [E("literally crying", "This guy was literally", "crying"), E("led him to such a thing", "The wife led him to", "cheat")],
  }),
  r14: () => ({
    pill: 1080, tag: "Polygamy: nature or choice?", word: "NATURE",
    hook: [4.0, "Are men", "polygamous?", "BY NATURE", "YOUNG MONEY SAYS"],
    k: "polygamists polygamy traditionally Islam sin Christianity societal character",
    c: { ...fix("the wars the western", "the world, the Western"), ...fix("share with one", "stay with one"), ...fix("side cheek", "side chick"), ...fix("Karata", "character."), ...fix("what people we see we", "what people will say, we") },
    g: [B("It's not a lie", "“It's not a lie, it's a fact”", 2.8), S("Christian marriage", "He means:", "One-wife marriage", 3.2),
      Kc("traditionally", "Polygamy is accepted in…", [["traditionally", "Tradition"], ["Islam", "Islam"], ["many religions", "Many religions"]], true, 6),
      S("western world", "Then came:", "The West", 3.2), B("societal factor", "One wife, because of society", 3),
      S("side cheek", "The result:", "A side chick", 3)],
    e: [E("polygamists in nature", "Men are polygamists", "by nature"), E("polygamy is not a sin", "Polygamy is not", "a sin"), E("led to this more often is a woman", "What led to this is", "the woman")],
  }),
  r15: () => ({
    pill: 1160, tag: "Let us hear men out", word: "LISTEN",
    hook: [4.0, "Men suffer", "in silence", "WHO HURTS MORE IN MARRIAGE?", "HOST VS GUEST"],
    k: "suffering vocal blackmail courting violence endured children society",
    c: { ...fix("always hearing about", "always yelling about"), ...fix("on alive themselves", "unalive themselves") },
    g: [S("I believe that men", "His claim:", "Men suffer more", 3.4), B("blackmail", "“Emotion to blackmail”", 2.4),
      B("was this man beating you", "Was he violent while courting?", 3), B("not endorsing domestic violence", "Not excusing domestic violence", 3),
      S("before a woman will come out", "Her reply:", "She endured years", 3.4), B("because of her children", "For her children", 2.2),
      B("society will be against them", "Society would be against them", 2.6), B("men are busy dying", "Men are dying quietly", 2.6)],
    e: [E("women cry out the more", "But women", "cry out"), E("99", "Men,", "99.99%"), E("let us hear men out", "Let us hear", "men out")],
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
