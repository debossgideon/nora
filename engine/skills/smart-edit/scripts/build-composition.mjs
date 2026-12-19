// Generates public/index.html: the cut video (input-video.mp4) plus captions,
// an optional hook intro (intro.mjs) or hook title, section titles, emphasis
// lines, a comment/DM card and an outro card, all driven by
// edl.json (cut points) and overlays.json (content). Styling lives in style.css.
// Usage: node build-composition.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { FPS, q, esc, clip, enterExit } from "./lib.mjs";
import { buildIntro } from "./intro.mjs";
import { buildLayouts } from "./layouts.mjs";
import { buildFx } from "./fx.mjs";
import { baseCues } from "./sfx-cues.mjs";
import { buildCaptions } from "./captions.mjs";

const PUNCH_SCALE = 1.13;

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

function loadWords(overlays) {
  const raw = readJson(overlays.transcript);
  return raw.map((w) => {
    const key = `${w.text}@${w.start.toFixed(2)}`;
    return { ...w, text: overlays.corrections[key] ?? w.text };
  }).filter((w) => w.text);
}

// The last shot runs on through edl.holdSec (the frozen frame cut.mjs adds).
function segmentBounds(edl) {
  const bounds = edl.segments.reduce((acc, s) => {
    const start = acc.length ? acc[acc.length - 1].end : 0;
    return [...acc, { start, end: start + (s.out - s.in) }];
  }, []);
  const last = bounds[bounds.length - 1];
  return [...bounds.slice(0, -1), { ...last, end: last.end + (edl.holdSec ?? 0) }];
}

// Captions follow the layout only when the whole caption sits inside one block.
function captionClass(startMode, endMode) {
  if (startMode !== endMode || startMode === "full") return "cap";
  return `cap cap-${startMode}`;
}


// emphasis.repeats: times the big word is said again ("right now, right now");
// each one punches it bigger with a shake.
function repeatTweens(id, repeats = []) {
  return repeats.flatMap((t, k) => [
    `tl.fromTo("#${id} .big", { scale: ${(1 + 0.15 * k).toFixed(2)} }, { scale: ${(1 + 0.15 * (k + 1)).toFixed(2)}, duration: 0.2, ease: "back.out(3)", immediateRender: false }, ${q(t)});`,
    `tl.fromTo("#${id} .big", { x: -16, rotation: -3 }, { x: 0, rotation: 0, duration: 0.35, ease: "elastic.out(1.2, 0.3)", immediateRender: false }, ${q(t)});`,
  ]);
}

function buildEmphasis(overlays) {
  return overlays.emphasis.map((e, i) => {
    const id = `emph-${i}`;
    const inner = `<div class="lead">${esc(e.lead)}</div><span class="big serif-i">${esc(e.big)}</span>`;
    return {
      html: clip(id, "emph", e.from, e.to - e.from, inner, 3),
      js: [
        ...enterExit(id, e.from, e.to - e.from, { from: "{ opacity: 0 }", to: "opacity: 1", d: 0.2, ease: "power2.out" }),
        `tl.fromTo("#${id} .big", { opacity: 0, scale: 0.7, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.7)" }, ${q(e.from + 0.35)});`,
        `tl.fromTo("#${id} .big", { textShadow: "0 0 50px rgba(255,154,60,0.95), 0 0 18px rgba(255,154,60,0.9)" }, { textShadow: "0 2px 14px rgba(20,12,4,0.55)", duration: 0.8, ease: "power2.out" }, ${q(e.from + 0.5)});`,
        ...repeatTweens(id, e.repeats),
      ],
    };
  });
}

function buildHook({ hookTitle: h }) {
  if (!h) return null;
  const title = `<div class="title">${esc(h.plain)} <span class="serif-i">${esc(h.accent)}</span></div><div class="caps">${esc(h.caps)}</div>`;
  const dur = h.end - h.start;
  return {
    html: [clip("hook", "hook", h.start, dur, title, 4), clip("pill", "pill-wrap", h.start + 0.4, dur - 0.4, `<span class="pill">${esc(h.pill)}</span>`, 4)].join("\n"),
    js: [
      ...enterExit("hook", h.start, dur, { from: "{ opacity: 0, y: -20 }", to: "opacity: 1, y: 0", d: 0.35, ease: "power2.out" }),
      ...enterExit("pill", h.start + 0.4, dur - 0.4, { from: "{ opacity: 0, scale: 0.6 }", to: "opacity: 1, scale: 1", d: 0.4, ease: "back.out(2)" }),
    ],
  };
}

function buildSections({ sections }) {
  return sections.map((s, i) => {
    const id = `sec-${i}`;
    const stars = [0, 1, 2, 3, 4].map((n) => `<span class="star">${n === 4 ? "✦" : "+"}</span>`).join("");
    const inner = `<span class="sparkles">${stars}</span><span class="label">${esc(s.label)}</span> <span class="title serif-i">${esc(s.title)}</span>`;
    return {
      html: clip(id, "section", s.at, s.dur, inner, 4),
      js: [
        ...enterExit(id, s.at, s.dur, { from: "{ opacity: 0, y: -16 }", to: "opacity: 1, y: 0", d: 0.35, ease: "power2.out" }),
        `tl.from("#${id} .title", { opacity: 0, x: 40, duration: 0.4, ease: "power2.out" }, ${q(s.at + 0.2)});`,
        `tl.from("#${id} .star", { opacity: 0, scale: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.07 }, ${q(s.at + 0.25)});`,
        `tl.to("#${id} .star", { opacity: 0.35, duration: 0.4, yoyo: true, repeat: ${Math.max(1, Math.floor((s.dur - 0.7) / 0.4) - 1)}, ease: "sine.inOut", stagger: 0.1 }, ${q(s.at + 0.7)});`,
      ],
    };
  });
}

// variant "dm": an Instagram direct-message card (paper plane instead of a heart).
function buildComment({ commentCard: c }) {
  if (!c) return null;
  const dm = c.variant === "dm";
  const letters = [...c.text].map((ch) => `<span class="ch">${esc(ch)}</span>`).join("");
  const head = c.head ?? (dm ? "New message" : "Comments");
  const who = c.who ?? (dm ? "you → DM" : "you · now");
  const icon = dm ? "➤" : "♥";
  const inner = `<div class="head">${esc(head)}</div><div class="row"><div class="avatar"></div><div><div class="who">${esc(who)}</div><div class="typed">${letters}</div></div><div class="heart${dm ? " send" : ""}">${icon}</div></div>`;
  const typeAt = c.at + 0.5;
  return {
    html: clip("comment", `comment${dm ? " dm" : ""}`, c.at, c.dur, inner, 4),
    js: [
      ...enterExit("comment", c.at, c.dur, { from: "{ opacity: 0, y: -60 }", to: "opacity: 1, y: 0", d: 0.4, ease: "power3.out" }),
      `tl.from("#comment .ch", { opacity: 0, duration: 0.01, stagger: 0.12 }, ${q(typeAt)});`,
      `tl.fromTo("#comment .heart", { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, ${q(c.sendAt ?? typeAt + c.text.length * 0.12 + 0.3)});`,
    ],
  };
}

// Outro card (layouts/LAYOUTS.md ending): the picture dims, then the Instagram
// glyph, @handle and an optional tagline settle in the centre.
function buildOutro({ outro: o }, duration) {
  if (!o) return null;
  const dur = duration - o.at;
  const tagline = o.tagline ? `<div class="o-tag serif-i">${esc(o.tagline)}</div>` : "";
  const inner = `<div class="o-dim"></div><div class="o-box"><div class="o-glyph"><span></span></div><div class="o-handle">${esc(o.handle)}</div>${tagline}</div>`;
  return {
    html: clip("outro", "outro", o.at, dur, inner, 6),
    js: [
      `tl.fromTo("#outro .o-dim", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, ${q(o.at)});`,
      `tl.fromTo("#outro .o-glyph", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.2)" }, ${q(o.at + 0.2)});`,
      `tl.fromTo("#outro .o-handle", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${q(o.at + 0.4)});`,
      `tl.fromTo("#outro .o-tag", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${q(o.at + 0.6)});`,
    ],
  };
}

function buildPunchIns(bounds) {
  return bounds.flatMap((b, i) => {
    const base = i % 2 ? PUNCH_SCALE : 1;
    return [
      `tl.set("#video-wrap > video, #subject-wrap > video", { scale: ${base} }, ${q(b.start)});`,
      `tl.to("#video-wrap > video, #subject-wrap > video", { scale: ${(base + 0.025).toFixed(3)}, duration: ${q(b.end - b.start - 1 / FPS)}, ease: "none" }, ${q(b.start)});`,
    ];
  });
}

// How many jump cuts land under a graphic entrance (within 0.4 s) — the
// governing fx rule hides cuts under motion where possible.
function reportHiddenCuts(bounds, entrances) {
  const cuts = bounds.slice(1).map((b) => b.start);
  const hidden = cuts.filter((c) => entrances.some((t) => Math.abs(t - c) <= 0.4)).length;
  process.stdout.write(`Jump cuts under a graphic entrance: ${hidden}/${cuts.length}\n`);
}

// Keeps SFX hits >= MIN_GAP apart (rule: no stacked hits). A hit that lands
// too close is nudged later by up to MAX_NUDGE, otherwise dropped.
// Per-letter typing ticks (same kind, 0.12 s apart) are left alone.
const MIN_GAP = 0.15;
const MAX_NUDGE = 0.12;
function spaceCues(cues) {
  return [...cues].sort((a, b) => a.t - b.t).reduce((kept, c) => {
    const prev = kept[kept.length - 1];
    if (!prev || c.t - prev.t >= MIN_GAP || (c.kind === "tick" && prev.kind === "tick")) return [...kept, c];
    const t = prev.t + MIN_GAP;
    return t - c.t <= MAX_NUDGE ? [...kept, { ...c, t: Math.round(t * 1000) / 1000 }] : kept;
  }, []);
}

function render() {
  const edl = readJson("edl.json");
  const overlays = readJson("overlays.json");
  const bounds = segmentBounds(edl);
  const duration = bounds[bounds.length - 1].end;
  const intro = buildIntro(overlays);
  const layouts = buildLayouts(overlays);
  const fx = buildFx(overlays);
  // hookTitle.hideCaptions: drop captions under the hook title when both share
  // the top of the frame (captions moved up off a low face).
  const h = overlays.hookTitle;
  const hidden = [...(intro ? [intro.window] : []), ...(h?.hideCaptions ? [{ from: h.start, to: h.end }] : [])];
  const parts = [
    ...buildCaptions(loadWords(overlays), overlays, duration, hidden, (a, b) => captionClass(layouts.modeAt(a), layouts.modeAt(b - 0.05))),
    ...buildEmphasis(overlays),
    buildHook(overlays),
    ...buildSections(overlays),
    buildComment(overlays),
    buildOutro(overlays, duration),
    { html: layouts.html, js: layouts.js },
    { html: fx.html, js: fx.js },
    intro && { html: intro.front, js: intro.js },
  ].filter(Boolean);
  const css = readFileSync("style.css", "utf8");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
${css}</style></head>
<body>
<div id="stage" data-composition-id="edit" data-start="0" data-duration="${q(duration)}" data-fps="${FPS}" data-width="1080" data-height="1920">
<div id="panel"></div>
<div id="video-wrap"><video id="bg-video" src="input-video.mp4" playsinline data-has-audio="true" data-start="0" data-duration="${q(duration)}" data-track-index="1"></video><div class="haze"></div></div>
${intro ? `${intro.back}\n${intro.subject}` : ""}
${parts.map((p) => p.html).join("\n")}
<script src="vendor/gsap.min.js"></script>
<script>
(function () {
  const tl = window.gsap.timeline({ paused: true });
${[...buildPunchIns(bounds), ...parts.flatMap((p) => p.js)].map((l) => "  " + l).join("\n")}
  window.__timelines = window.__timelines || {};
  window.__timelines["edit"] = tl;
})();
</script>
</div></body></html>
`;
  writeFileSync("public/index.html", html);
  const cues = spaceCues([...baseCues(overlays), ...fx.cues].filter((c) => c.t < duration - 0.05));
  writeFileSync("sfx-cues.json", JSON.stringify(cues, null, 1) + "\n");
  reportHiddenCuts(bounds, [...fx.entrances, ...(overlays.layouts ?? []).map((b) => b.at), ...(overlays.sections ?? []).map((x) => x.at), ...(overlays.emphasis ?? []).map((e) => e.from)]);
  process.stdout.write(`Wrote public/index.html (${duration.toFixed(2)}s, ${parts.length} overlay clips)\n`);
}

render();
