export const r = (n) => Math.round(n * 1000) / 1000;
export const makeStage = () => {
  const tl = [], cues = [];
  const cue = (t, kind, gain = -6) => cues.push({ t: r(t), kind, gain });
  const fromTo = (sel, a, b, t) => tl.push(`tl.fromTo(${JSON.stringify(sel)}, ${JSON.stringify(a)}, ${JSON.stringify(b)}, ${r(t)});`);
  const to = (sel, b, t) => tl.push(`tl.to(${JSON.stringify(sel)}, ${JSON.stringify(b)}, ${r(t)});`);
  const set = (sel, b, t) => tl.push(`tl.set(${JSON.stringify(sel)}, ${JSON.stringify(b)}, ${r(t)});`);
  const rise = (sel, t, sound, d = 0.35) => { fromTo(sel, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: d, ease: "power3.out" }, t); if (sound) cue(t, sound); };
  const draw = (sel, t, d = 0.4) => fromTo(sel, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut" }, t);
  return { tl, cues, cue, fromTo, to, set, rise, draw };
};
// Title words: "*word*" = italic serif. bar = red bar behind line 2.
export const title = (S, id, t, l1, l2, { bar = false } = {}) => {
  let n = 0;
  const line = (txt, cls) => `<div class="tl ${cls}">${txt.split(/(\*[^*]+\*)/).filter((s) => s.trim()).flatMap((p) =>
    p.startsWith("*") ? p.slice(1, -1).split(" ").map((w) => `<span class="w se" id="${id}-w${n++}">${w}</span>`) : p.trim().split(" ").map((w) => `<span class="w" id="${id}-w${n++}">${w}</span>`)).join(" ")}</div>`;
  const html = `<div class="title">${line(l1, "")}${bar ? `<div class="barwrap"><div class="bar" id="${id}-bar"></div>${line(l2, "onbar")}</div>` : line(l2, "")}</div>`;
  for (let i = 0; i < n; i++) S.fromTo(`#${id}-w${i}`, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.32, ease: "power3.out" }, t + i * 0.08);
  if (bar) S.fromTo(`#${id}-bar`, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power3.out" }, t + 0.05);
  return html;
};
export const person = (her) => `<svg viewBox="0 0 100 100" class="pp">${her ? '<path d="M27 62C22 20 38 10 50 10s28 10 23 52z" fill="currentColor" opacity=".55"/>' : ""}<circle cx="50" cy="36" r="18" fill="currentColor"/><path d="M14 100c0-26 15-38 36-38s36 12 36 38z" fill="currentColor"/></svg>`;
export const tick = `<svg viewBox="0 0 24 24" class="tick"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const typed = (S, id, text, from, until) => {
  const ch = [...text];
  S.tl.push(`tl.fromTo("#${id} i", {opacity:0}, {opacity:1, duration:0.01, stagger:${r(Math.max(0.01, (until - from) / ch.length))}}, ${r(from)});`);
  S.cue(from, "typing", -10);
  return `<span class="typed" id="${id}">${text.split(" ").map((w) => `<b>${[...w].map((c) => `<i>${c}</i>`).join("")}</b>`).join(" ")}</span>`;
};
// Document card. entries: {at, color, head, text?, from?, until?}
export const doc = (S, id, t, name, entries, { rowH = 170, height = 760 } = {}) => {
  S.rise(`#${id}`, t + 0.1, "popup");
  const rows = entries.map((e, i) => {
    const y = 120 + i * rowH;
    S.rise(`#${id}-r${i}`, e.at, "tick", 0.3);
    S.to(`#${id}-ln`, { y: y + (e.text ? rowH - 10 : 80), duration: 0.35, ease: "power3.out" }, e.at - 0.05);
    if (i) S.fromTo(`#${id}-c${i}`, { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "power2.out" }, e.at);
    return `${i ? `<div class="conn" id="${id}-c${i}" style="top:${y - rowH + 50}px;height:${rowH - 50}px"></div>` : ""}
    <div class="entry" id="${id}-r${i}" style="top:${y}px"><span class="dot" style="background:${e.color};box-shadow:0 0 22px ${e.color}88"></span><div><div class="eh">${e.head}</div>${e.text ? `<div class="et">${typed(S, `${id}-t${i}`, e.text, e.from ?? e.at + 0.15, e.until)}</div>` : ""}</div></div>`;
  }).join("");
  return `<div class="doc" id="${id}" style="height:${height}px"><div class="dname">${name}</div>${rows}<div class="lines" id="${id}-ln">${"<u></u>".repeat(16)}</div></div>`;
};
export const row = (S, id, n, text, t, named) => {
  S.rise(`#${id}`, t, n === 1 ? "popup" : null);
  S.fromTo(`#${id} .rt`, { filter: "blur(16px)", opacity: 0.45 }, { filter: "blur(0px)", opacity: 1, duration: 0.35, ease: "power2.out" }, named);
  S.fromTo(`#${id} .rowin`, { scale: 1 }, { scale: 1.04, duration: 0.3, ease: "power3.out" }, named);
  S.cue(named, "pop");
  return `<div class="row" id="${id}"><div class="rowin"><em></em><span class="rn">${n}</span><span class="rt">${text}</span></div></div>`;
};
