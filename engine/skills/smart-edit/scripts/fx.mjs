// Motion-graphics "transitions" (see the smart-edit skill's fx/EFFECTS.md):
// draw-on cards, hand-anchored faces that tint by meaning, particle halos,
// fill-grid counters, badges, a comment feed, a recap outline and connector
// arcs. Each builder returns { html, js, cues }; cues are SFX hits
// ({ t, kind, gain }) mixed in later by mix-sfx.mjs.
// Driven by overlays.json "fx": [{ type, id, at, until, ... }].
import { q, esc, clip } from "./lib.mjs";

const TRACK = 5;
// Low zone (shirt, under the captions) for grids/halos so they never cover the face.
const LOW_Y = 1700;
const TONES = { orange: "#ff9a3c", red: "#ff3b3b", green: "#39d98a", calm: "#ffd9a8" };
const glow = (c) => `drop-shadow(0 0 18px ${c}) drop-shadow(0 0 5px ${c})`;
const cue = (t, kind, gain = 0) => ({ t, kind, gain });

// Deterministic pseudo-random (no Math.random in render paths).
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const exit = (id, until) => `tl.to("#${id} > .in", { opacity: 0, scale: 0.94, duration: 0.3, ease: "power2.in" }, ${q(until - 0.3)});`;

function card(e) {
  const title = [...e.title].map((c) => `<span class="ch">${esc(c)}</span>`).join("");
  const lines = e.lines.map((l, i) => `<div class="fx-line" id="${e.id}-l${i}"><span class="fx-bullet" style="background:${l.color ?? TONES.orange}"></span><span>${esc(l.text)}</span>${l.check ? `<span class="fx-ok" id="${e.id}-ok${i}">✓</span>` : ""}</div>`).join("");
  const inner = `<div class="fx-card"><div class="fx-card-title">${title}</div>${lines}</div>`;
  return {
    html: clip(e.id, "fx fx-top", e.at, e.until - e.at, inner, TRACK),
    js: [
      `tl.fromTo("#${e.id} .fx-card", { clipPath: "inset(0 0 100% 0 round 26px)", opacity: 0.4 }, { clipPath: "inset(0 0 0% 0 round 26px)", opacity: 1, duration: 0.4, ease: "power3.out" }, ${q(e.at)});`,
      `tl.from("#${e.id} .fx-card-title .ch", { opacity: 0, duration: 0.01, stagger: 0.035 }, ${q(e.at + 0.2)});`,
      ...e.lines.flatMap((l, i) => [
        `tl.fromTo("#${e.id}-l${i}", { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.3, ease: "power3.out" }, ${q(l.at)});`,
        ...(l.check ? [`tl.fromTo("#${e.id}-ok${i}", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(3)" }, ${q(l.at + 0.3)});`] : []),
      ]),
      exit(e.id, e.until),
    ],
    cues: [cue(e.at, "tick"), cue(e.at + 0.25, "tick", -4), ...e.lines.flatMap((l) => [cue(l.at, "tick"), ...(l.check ? [cue(l.at + 0.3, "pop", -3)] : [])])],
  };
}

function face(e) {
  const first = TONES[e.tints?.[0]?.tone ?? "orange"];
  const inner = `<div class="fx-face fx-${e.side}"><span class="fx-emoji" style="filter:${glow(first)}">${esc(e.emoji)}</span>${e.label ? `<span class="fx-face-label">${esc(e.label)}</span>` : ""}</div>`;
  const tints = (e.tints ?? []).slice(1);
  return {
    html: clip(e.id, "fx fx-hands", e.at, e.until - e.at, inner, TRACK),
    js: [
      `tl.fromTo("#${e.id} .fx-face", { opacity: 0, scale: 0.4, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, ${q(e.at)});`,
      ...tints.map((t) => `tl.to("#${e.id} .fx-emoji", { filter: "${glow(TONES[t.tone])}", scale: ${t.tone === "red" ? 1.12 : 1}, duration: 0.3 }, ${q(t.at)});`),
      exit(e.id, e.until),
    ],
    cues: [cue(e.at, "pop"), ...tints.map((t) => cue(t.at, t.tone === "red" ? "thud" : "pop", -2))],
  };
}

function halo(e, seed) {
  const r = rng(seed);
  const n = e.dots ?? 28;
  const dots = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r() * 0.3;
    const x = Math.round(540 + Math.cos(a) * (300 + r() * 50));
    const y = Math.round(LOW_Y + Math.sin(a) * (95 + r() * 30));
    const s = Math.round(10 + r() * 14);
    const white = r() > 0.65;
    return { x, y, s, white, dx: Math.round((r() - 0.5) * 140), dy: -Math.round(80 + r() * 200) };
  });
  const html = dots.map((d, i) => `<span class="fx-dot${d.white ? " w" : ""}" id="${e.id}-d${i}" style="left:${d.x - d.s / 2}px;top:${d.y - d.s / 2}px;width:${d.s}px;height:${d.s}px"></span>`).join("");
  const twinkle = Math.max(1, Math.floor(((e.disperseAt ?? e.until) - e.at - 1) / 0.6));
  return {
    html: clip(e.id, "fx fx-full", e.at, e.until - e.at, html, TRACK),
    js: [
      `tl.from("#${e.id} .fx-dot", { opacity: 0, scale: 0, x: (i, el) => 540 - el.offsetLeft, y: (i, el) => ${LOW_Y} - el.offsetTop, duration: 0.55, ease: "power3.out", stagger: 0.015 }, ${q(e.at)});`,
      `tl.to("#${e.id} .fx-dot", { opacity: 0.45, duration: 0.3, yoyo: true, repeat: ${twinkle}, ease: "sine.inOut", stagger: { each: 0.04, from: "random" } }, ${q(e.at + 0.6)});`,
      ...(e.disperseAt
        ? dots.map((d, i) => `tl.to("#${e.id}-d${i}", { x: ${d.dx}, y: ${d.dy}, opacity: 0, duration: 1.4, ease: "power1.out" }, ${q(e.disperseAt + (i % 7) * 0.05)});`)
        : [exit(e.id, e.until)]),
    ],
    cues: [cue(e.at, "shimmer"), ...(e.disperseAt ? [cue(e.disperseAt, "shimmer", -6)] : [])],
  };
}

function grid(e) {
  const total = Math.max(...e.stages.map((s) => s.count));
  const dots = Array.from({ length: total }, (_, i) => `<span class="fx-cell" id="${e.id}-c${i}"></span>`).join("");
  const labels = (e.labels ?? []).map((l, i) => `<span class="fx-grid-label" id="${e.id}-t${i}">${esc(l.text)}</span>`).join("");
  const inner = `<div class="fx-grid-wrap"><div class="fx-grid" style="grid-template-columns:repeat(${e.cols}, ${e.cell ?? 26}px)">${dots}</div><div class="fx-grid-labels">${labels}</div></div>`;
  const stageJs = e.stages.flatMap((s, k) => {
    const from = k ? e.stages[k - 1].count : 0;
    const ids = Array.from({ length: s.count - from }, (_, i) => `#${e.id}-c${from + i}`).join(", ");
    return [`tl.fromTo("${ids}", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(2)", stagger: ${(0.7 / Math.max(1, s.count - from)).toFixed(4)} }, ${q(s.at)});`];
  });
  const recolor = e.recolor
    ? [`tl.to("${Array.from({ length: total - e.recolor.keep }, (_, i) => `#${e.id}-c${e.recolor.keep + i}`).join(", ")}", { backgroundColor: "#7a1f1f", boxShadow: "0 0 0 rgba(0,0,0,0)", opacity: 0.35, duration: 0.25, stagger: 0.004 }, ${q(e.recolor.at)});`]
    : [];
  const labelJs = (e.labels ?? []).flatMap((l, i) => [
    `tl.fromTo("#${e.id}-t${i}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${q(l.at)});`,
    ...(e.labels[i + 1] ? [`tl.to("#${e.id}-t${i}", { opacity: 0, y: -10, duration: 0.2 }, ${q(e.labels[i + 1].at - 0.05)});`] : []),
  ]);
  return {
    html: clip(e.id, "fx fx-low", e.at, e.until - e.at, inner, TRACK),
    js: [...stageJs, ...recolor, ...labelJs, exit(e.id, e.until)],
    cues: [...e.stages.flatMap((s) => [cue(s.at, "tick"), cue(s.at + 0.2, "tick", -3), cue(s.at + 0.45, "tick", -5)]), ...(e.recolor ? [cue(e.recolor.at, "drop")] : [])],
  };
}

function badge(e) {
  return {
    html: clip(e.id, "fx fx-badge", e.at, e.until - e.at, `<span class="fx-pill" style="top:${e.y ?? 1040}px;left:${e.x ?? 640}px">${esc(e.text)}</span>`, TRACK),
    js: [`tl.fromTo("#${e.id} .fx-pill", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.6)" }, ${q(e.at)});`, exit(e.id, e.until)],
    cues: [cue(e.at, "popup", -2)],
  };
}

function feed(e) {
  const rows = e.items.map((t, i) => `<div class="fx-comment" id="${e.id}-r${i}"><span class="fx-avatar" style="background:${["#ff9a3c", "#39d98a", "#7a8cff", "#ff5fa2"][i % 4]}"></span><span>${esc(t)}</span></div>`).join("");
  const tag = e.tag ? `<span class="fx-tag">${esc(e.tag)}</span>` : "";
  return {
    html: clip(e.id, "fx fx-top", e.at, e.until - e.at, `<div class="fx-feed">${rows}${tag}</div>`, TRACK),
    js: [`tl.from("#${e.id} .fx-comment", { opacity: 0, y: 20, duration: 0.3, ease: "power3.out", stagger: 0.28 }, ${q(e.at)});`, `tl.from("#${e.id} .fx-tag", { opacity: 0, duration: 0.3 }, ${q(e.at + 0.4)});`, exit(e.id, e.until)],
    cues: e.items.map((_, i) => cue(e.at + i * 0.28, "pop", -4)),
  };
}

function recap(e) {
  const items = e.items.map((it, i) => `<div class="fx-recap-item" id="${e.id}-i${i}"><span class="fx-bullet" style="background:${it.color}"></span><span>${esc(it.text)}</span></div>`).join("");
  return {
    html: clip(e.id, "fx fx-top", e.at, e.until - e.at, `<div class="fx-recap">${items}</div>`, TRACK),
    js: [
      `tl.fromTo("#${e.id} .fx-recap", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.3, ease: "power2.out" }, ${q(e.at)});`,
      ...e.items.map((it, i) => `tl.fromTo("#${e.id}-i${i}", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.25, ease: "power3.out" }, ${q(it.at)});`),
      `tl.to("#${e.id} .fx-recap", { scale: 0.42, x: 300, y: -60, opacity: 0, duration: 0.5, ease: "power2.in" }, ${q(e.shrinkAt)});`,
    ],
    cues: [...e.items.map((it) => cue(it.at, "tick")), cue(e.shrinkAt, "whoosh", -4)],
  };
}

function arc(e) {
  const [x1, y1] = e.from;
  const [x2, y2] = e.to;
  const d = `M${x1},${y1} Q${Math.round((x1 + x2) / 2)},${Math.min(y1, y2) - 220} ${x2},${y2}`;
  const svg = `<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs><mask id="${e.id}-m"><path id="${e.id}-mp" d="${d}" stroke="#fff" stroke-width="10" fill="none" /></mask></defs><path d="${d}" stroke="rgba(255,255,255,0.75)" stroke-width="3" stroke-dasharray="10 12" fill="none" mask="url(#${e.id}-m)" /></svg>`;
  return {
    html: clip(e.id, "fx fx-full", e.at, e.until - e.at, svg, TRACK),
    js: [
      `(function(){const el=document.querySelector("#${e.id}-mp");if(el){const L=el.getTotalLength();tl.set(el,{strokeDasharray:L,strokeDashoffset:L},${q(e.at)});tl.to(el,{strokeDashoffset:0,duration:0.5,ease:"power2.inOut"},${q(e.at)});}})();`,
      exit(e.id, e.until),
    ],
    cues: [cue(e.at, "whoosh", -6)],
  };
}

// A labelled bar that fills to pct (e.g. "trust: not enough yet"). Light card,
// for STACK panels; x/y place it, default top-centre of the panel. fromPct
// starts the bar there instead of empty, so it can drain (fromPct 100, pct 8).
function meter(e) {
  const inner = `<div class="fx-meter" style="top:${e.y ?? 330}px"><div class="fx-meter-row"><b>${esc(e.label)}</b><span class="fx-meter-note" id="${e.id}-note">${esc(e.note ?? "")}</span></div><div class="fx-meter-track"><span class="fx-meter-fill" id="${e.id}-fill" style="background:${e.color ?? "#e2633d"}"></span></div></div>`;
  const fillAt = e.fillAt ?? e.at + 0.3;
  return {
    html: clip(e.id, "fx fx-full", e.at, e.until - e.at, inner, TRACK),
    js: [
      `tl.fromTo("#${e.id} .fx-meter", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${q(e.at)});`,
      `tl.fromTo("#${e.id}-fill", { width: "${e.fromPct ?? 0}%" }, { width: "${e.pct}%", duration: 0.7, ease: "power2.out" }, ${q(fillAt)});`,
      `tl.fromTo("#${e.id}-note", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${q(fillAt + 0.6)});`,
      exit(e.id, e.until),
    ],
    cues: [cue(e.at, "popup", -3), cue(fillAt, "whoosh", -8), cue(fillAt + 0.6, "thud", -6)],
  };
}

// A three-corner framework diagram ("content triangle"): a glass panel in the
// head-room, edges draw on, then each corner lights up in its colour with a
// label as it is named. corners: [{at, label, sub, color}] in the order
// bottom-left, bottom-right, apex. A corner with at <= e.at starts lit, so a
// second entry can bring the finished triangle back as a recap.
const TRI_PTS = [[330, 300], [750, 300], [540, 46]];
const TRI_LABEL = [
  (y) => `right:${1080 - 296}px;top:${y + 262}px;text-align:right`,
  (y) => `left:784px;top:${y + 262}px`,
  (y) => `left:596px;top:${y + 8}px`,
];
function triangle(e) {
  const y = e.y ?? 230;
  const per = Math.ceil(TRI_PTS.reduce((s, [x1, y1], i) => {
    const [x2, y2] = TRI_PTS[(i + 1) % 3];
    return s + Math.hypot(x2 - x1, y2 - y1);
  }, 0));
  const dots = TRI_PTS.map(([x, cy], i) => `<circle id="${e.id}-d${i}" cx="${x}" cy="${cy}" r="20" fill="rgba(255,255,255,0.35)" />`).join("");
  const svg = `<svg class="fx-tri-svg" style="top:${y}px" width="1080" height="360" viewBox="0 0 1080 360"><polygon id="${e.id}-p" points="${TRI_PTS.map((p) => p.join(",")).join(" ")}" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.8)" stroke-width="5" stroke-linejoin="round" stroke-dasharray="${per}" stroke-dashoffset="${per}" />${dots}</svg>`;
  const labels = e.corners.map((c, i) => `<div class="fx-tri-label" id="${e.id}-t${i}" style="${TRI_LABEL[i](y)}"><b style="color:${c.color}">${esc(c.label)}</b><span>${esc(c.sub ?? "")}</span></div>`).join("");
  const inner = `<div class="fx-tri-panel" style="top:${y - 20}px"></div>${svg}${labels}`;
  const lit = (c, i) => {
    const t = Math.max(c.at, e.at + 0.5);
    return [
      `tl.fromTo("#${e.id}-d${i}", { attr: { r: 20, fill: "rgba(255,255,255,0.35)" } }, { attr: { r: 30, fill: "${c.color}" }, duration: 0.35, ease: "back.out(3)" }, ${q(t)});`,
      `tl.fromTo("#${e.id}-t${i}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${q(t + 0.05)});`,
    ];
  };
  return {
    html: clip(e.id, "fx fx-tri", e.at, e.until - e.at, inner, TRACK),
    js: [
      `tl.fromTo("#${e.id} .fx-tri-panel", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${q(e.at)});`,
      `tl.fromTo("#${e.id}-p", { attr: { "stroke-dashoffset": ${per} } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.5, ease: "power2.inOut" }, ${q(e.at)});`,
      ...e.corners.flatMap(lit),
      exit(e.id, e.until),
    ],
    cues: [cue(e.at, "whoosh", -6), ...e.corners.map((c) => cue(Math.max(c.at, e.at + 0.5), "shimmer", -3))],
  };
}

const BUILDERS = { card, face, halo, grid, badge, feed, recap, arc, meter, triangle };

export function buildFx(overlays) {
  const list = overlays.fx ?? [];
  const bad = list.find((e) => !BUILDERS[e.type] || !(e.until > e.at) || !e.id);
  if (bad) throw new Error(`Bad fx entry: ${JSON.stringify(bad)}`);
  const built = list.map((e, i) => BUILDERS[e.type](e, i + 1));
  return {
    html: built.map((b) => b.html).join("\n"),
    js: built.flatMap((b) => b.js),
    cues: built.flatMap((b) => b.cues),
    entrances: list.map((e) => e.at),
  };
}
