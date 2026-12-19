// Hook intro (see the smart-edit skill's intros/INTROS.md): a negative-flash hit,
// a blurred punch-in, small support words, a giant hero word that sits BEHIND
// the speaker (cut-out video layered on top), a script accent word and a hand-off
// line at the caption position. Driven by overlays.json "intro".
import { q, esc, clip } from "./lib.mjs";

const SUBJECT_TRACK = 6;

function chars(text) {
  return [...text].map((c) => `<span class="ch">${esc(c)}</span>`).join("");
}

function layers(intro) {
  const dur = intro.end - intro.start;
  const back = clip("intro-hero", "intro-hero", intro.start, dur, `<div class="hero">${chars(intro.hero)}</div>`, 2);
  const subject = intro.matte
    ? `<div id="subject-wrap" class="subject-wrap"><video id="subject-video" src="${esc(intro.matte)}" muted playsinline data-has-audio="false" data-start="${q(intro.start)}" data-duration="${q(dur)}" data-track-index="${SUBJECT_TRACK}"></video></div>`
    : "";
  const support = intro.top.map((line, i) => `<div class="sup sup-${i}">${esc(line)}</div>`).join("");
  const sparkles = ["+", "✦", "+"].map((s, i) => `<span class="spark spark-${i}">${s}</span>`).join("");
  const front = [
    clip("intro-top", "intro-top", intro.start, dur, support + sparkles, 7),
    clip("intro-accent", "intro-accent", intro.start, dur, `<span class="accent">${esc(intro.accent)}</span>`, 7),
    clip("intro-handoff", "intro-handoff", intro.start, dur, intro.handoff, 7),
    clip("intro-flash", "intro-flash", intro.start, 0.1, "", 8),
  ].join("\n");
  return { back, subject, front };
}

function timeline(intro) {
  const t = (s) => q(intro.start + s);
  const end = intro.end;
  const heroLand = 0.5;
  const fadeOut = (sel) => `tl.to("${sel}", { opacity: 0, duration: 0.15, ease: "power1.in" }, ${q(end - 0.15)});`;
  return [
    // Hit: 2-frame negative flash, then blurred punch-in that settles.
    `tl.fromTo("#intro-flash > .in", { opacity: 1 }, { opacity: 0, duration: 0.07, ease: "none" }, ${t(0.03)});`,
    `tl.fromTo("#video-wrap, #subject-wrap", { filter: "blur(16px)" }, { filter: "blur(0px)", duration: 0.35, ease: "power2.out" }, ${t(0)});`,
    // Support words stagger in small.
    `tl.from("#intro-top .sup", { opacity: 0, y: -18, duration: 0.25, ease: "power2.out", stagger: 0.12 }, ${t(0.12)});`,
    // Hero lands from blur + glow + oversize.
    `tl.fromTo("#intro-hero .ch", { opacity: 0, scale: 1.35, filter: "blur(18px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "back.out(1.4)", stagger: 0.035 }, ${t(heroLand - 0.12)});`,
    `tl.fromTo("#intro-hero .hero", { textShadow: "0 0 60px rgba(255,214,90,0.95)" }, { textShadow: "0 0 0px rgba(255,214,90,0)", duration: 0.6, ease: "power2.out" }, ${t(heroLand + 0.2)});`,
    // Script accent pops on, sparkles twinkle.
    `tl.fromTo("#intro-accent .accent", { opacity: 0, scale: 0.4, rotation: -20 }, { opacity: 1, scale: 1, rotation: -8, duration: 0.45, ease: "back.out(2.2)" }, ${t(heroLand + 0.35)});`,
    `tl.fromTo("#intro-top .spark", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)", stagger: 0.08 }, ${t(heroLand + 0.5)});`,
    // Hand-off line, then a pulse on the hero when the word is actually spoken.
    `tl.fromTo("#intro-handoff > .in", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${q(intro.handoffAt)});`,
    `tl.to("#intro-hero .hero", { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" }, ${q(intro.heroSpokenAt)});`,
    ...["#intro-hero > .in", "#intro-top > .in", "#intro-accent > .in", "#intro-handoff > .in"].map(fadeOut),
  ];
}

export function buildIntro(overlays) {
  const intro = overlays.intro;
  if (!intro) return null;
  return { ...layers(intro), js: timeline(intro), window: { from: intro.start, to: intro.end } };
}
