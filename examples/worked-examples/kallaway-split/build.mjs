// Builds public/index.html + sfx-cues.json from words, scenes and style.
import { readFileSync, writeFileSync } from "node:fs";
import { loadWords, toCaptions } from "./lib/words.mjs";
import { makeStage, r } from "./lib/kit.mjs";
import { SCENES } from "./lib/scenes.mjs";
const END = 93.5, K = 940 / 1080, TOP = 270;
const FULL = { x: 0, y: 0, width: 1080, height: 1920, borderRadius: 0 }, CARD = { x: 70, y: 1410, width: 940, height: 510, borderRadius: "40px 40px 0 0" };
const S = makeStage();
const words = loadWords("transcript.json");
const snap = (t) => r(Math.round(t * 30) / 30);
const scenes = SCENES.map((s) => ({ ...s, from: snap(s.from), to: snap(s.to) }));
const clip = (id, cls, from, to, track, inner = "") => `<div class="clip ${cls}" ${id ? `id="${id}"` : ""} data-start="${r(from)}" data-duration="${r(to - from)}" data-track-index="${track}">${inner}</div>`;
const bodies = scenes.map((s) => {
  const inner = s.build(S);
  S.fromTo(`#${s.id}-gz`, { scale: 1 }, { scale: 1.035, duration: r(s.to - s.from), ease: "none" }, s.from);
  return { bg: clip("", `cv ${s.light ? "light" : ""}`, s.from, s.to, 0), fg: clip(s.id, `scene ${s.light ? "light" : ""}`, s.from, s.to, 4, `<div class="in" id="${s.id}-gz">${inner}</div>`) };
});
const at = (t) => scenes.find((s) => t >= s.from - 0.001 && t < s.to - 0.001);
const edges = [...new Set([0, ...scenes.flatMap((s) => [s.from, s.to])])].filter((t) => t < END).sort((a, b) => a - b);
let prev = null;
edges.forEach((t) => {
  const split = !!at(t); if (split === prev) return; prev = split;
  S.set("#frame", split ? CARD : FULL, t);
  S.set("#vid", split ? { scale: K, x: 0, y: -TOP * K } : { scale: 1.3, x: -110, y: 0 }, t);
  S.set("#pop", { opacity: split ? 1 : 0 }, t);
  if (t) S.cue(t, "whoosh", -6);
});
const caps = toCaptions(words, 90.95).flatMap((c) => {
  const s = at(c.start + 0.05);
  return clip("", `cap ${s ? (s.light ? "ink" : "") : "full"}`, c.start, Math.max(c.end, c.start + 0.1), 6, `<span class="${c.serif ? "se" : ""}">${c.text}</span>`);
});
const N = 935 / 30;
const pops = [0, 1, 2].map((i) => `<video id="pop${i}" src="m${i}.webm" muted playsinline data-start="${r(i * N)}" data-duration="${r(i < 2 ? N : END - 2 * N)}" data-track-index="3" style="top:${r(1410 - TOP * K - 1176)}px"></video>`).join("\n");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${readFileSync("lib/style.css", "utf8")}</style></head><body>
<div id="stage" data-composition-id="edit" data-start="0" data-duration="${END}" data-fps="30" data-width="1080" data-height="1920">
${bodies.map((b) => b.bg).join("\n")}
<div id="frame"><video id="vid" src="input-video.mp4" playsinline data-has-audio="true" data-start="0" data-duration="${END}" data-track-index="1"></video></div>
<div id="pop">${pops}</div>
${bodies.map((b) => b.fg).join("\n")}
${caps.join("\n")}
<script src="vendor/gsap.min.js"></script><script>(function(){
const tl = gsap.timeline({ paused: true });
${S.tl.join("\n")}
window.__timelines["edit"] = tl;
})();</script></div></body></html>`;
writeFileSync("public/index.html", html);
writeFileSync("sfx-cues.json", JSON.stringify([...S.cues].sort((a, b) => a.t - b.t), null, 1));
const full = END - scenes.reduce((n, s) => n + s.to - s.from, 0);
console.log(`captions ${caps.length}, cues ${S.cues.length}, full-face ${full.toFixed(1)}s of ${END}`);
