// Explainer layouts (see the smart-edit skill's layouts/LAYOUTS.md). Moves the
// video between FULL, STACK (graphics panel on top) and CARD (speaker in a
// bottom-left card) and builds each block's header, kicker chip and graphics.
// Driven by overlays.json "layouts": [{ at, until, mode, kicker, header, items }].
import { q, esc, clip } from "./lib.mjs";

const MOVE = 0.25;
const BOUNDS = {
  full: { x: 0, y: 0, width: 1080, height: 1920, borderRadius: 0 },
  stack: { x: 0, y: 600, width: 1080, height: 1320, borderRadius: 0 },
  card: { x: 40, y: 1150, width: 400, height: 560, borderRadius: 30 },
};

const bounds = (mode) => JSON.stringify(BOUNDS[mode]).slice(1, -1).replace(/"(\w+)":/g, "$1: ");

function headerHtml(h) {
  if (!h) return "";
  return `<div class="l-header"><span class="l-num">${esc(h.num)}</span><span class="l-title"><b>${esc(h.line1)}</b><i>${esc(h.line2)}</i></span></div>`;
}

function itemHtml(item, id) {
  if (item.type === "flow") {
    const nodes = item.nodes.map((n, i) => `${i ? `<span class="l-link" id="${id}-k${i}"></span>` : ""}<span class="l-node" id="${id}-n${i}"><span class="l-icon">${esc(n.icon)}</span><span class="l-label">${esc(n.label)}</span></span>`).join("");
    return `<div class="l-flow" id="${id}">${nodes}</div>`;
  }
  const sub = item.sub ? `<span class="l-sub">${esc(item.sub)}</span>` : "";
  return `<div class="l-card" id="${id}"><span class="l-icon">${esc(item.icon)}</span><span class="l-text"><b>${esc(item.title)}</b>${sub}</span></div>`;
}

function blockHtml(block, i) {
  const items = (block.items ?? []).map((it, j) => itemHtml(it, `lay-${i}-i${j}`)).join("");
  const kicker = block.kicker ? `<span class="l-kicker">${esc(block.kicker)}</span>` : "";
  const inner = `<div class="l-area l-mode-${block.mode}">${kicker}${headerHtml(block.header)}<div class="l-items">${items}</div></div>`;
  return clip(`lay-${i}`, "lay", block.at, block.until - block.at, inner, 4);
}

function itemTweens(item, id, earliest) {
  const at = (t) => q(Math.max(t ?? earliest, earliest));
  if (item.type !== "flow") {
    return [`tl.fromTo("#${id}", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${at(item.at)});`];
  }
  return item.nodes.flatMap((n, k) => [
    ...(k ? [`tl.fromTo("#${id}-k${k}", { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power2.out" }, ${at(n.at - 0.15)});`] : []),
    `tl.fromTo("#${id}-n${k}", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, ${at(n.at)});`,
  ]);
}

// Frame moves are fromTo with explicit start bounds: the renderer seeks frames
// out of order, so a plain .to() would record a wrong start position.
const move = (from, to, t) => `tl.fromTo("#video-wrap", { ${bounds(from)} }, { ${bounds(to)}, duration: ${MOVE}, ease: "power3.out", immediateRender: false }, ${q(t)});`;

function blockTweens(block, i, next, prev) {
  const id = `lay-${i}`;
  const t = block.at;
  const backToFull = !next || next.at - block.until > 0.3;
  const chainedFromPrev = prev && block.at - prev.until <= 0.3;
  return [
    move(chainedFromPrev ? prev.mode : "full", block.mode, t),
    `tl.fromTo("#${id} > .in", { opacity: 0 }, { opacity: 1, duration: 0.12 }, ${q(t)});`,
    `tl.from("#${id} .l-title", { opacity: 0, x: 40, duration: 0.3, ease: "power3.out" }, ${q(t + 0.1)});`,
    `tl.from("#${id} .l-kicker", { opacity: 0, y: -10, duration: 0.25, ease: "power2.out" }, ${q(t + 0.15)});`,
    ...(block.items ?? []).flatMap((it, j) => itemTweens(it, `${id}-i${j}`, t + 0.3)),
    `tl.to("#${id} > .in", { opacity: 0, duration: 0.15 }, ${q(block.until - 0.15)});`,
    ...(backToFull
      ? [
        move(block.mode, "full", block.until),
      ]
      : []),
  ];
}

export function buildLayouts(overlays) {
  const blocks = [...(overlays.layouts ?? [])].sort((a, b) => a.at - b.at);
  const bad = blocks.find((b) => !BOUNDS[b.mode] || !(b.until > b.at));
  if (bad) throw new Error(`Bad layout block: ${JSON.stringify(bad)}`);
  return {
    html: blocks.map(blockHtml).join("\n"),
    js: [...blocks.flatMap((b, i) => blockTweens(b, i, blocks[i + 1], blocks[i - 1]))],
    modeAt: (time) => blocks.find((b) => time >= b.at && time < b.until)?.mode ?? "full",
  };
}
