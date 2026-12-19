// Shared helpers for the composition builders: frame-quantized times, HTML
// escaping, timed clip markup and the standard enter/exit tween pair.
export const FPS = 30;

export const q = (t) => (Math.round(t * FPS) / FPS).toFixed(4);
export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function clip(id, cls, start, dur, inner, track) {
  return `<div id="${id}" class="clip ${cls}" data-start="${q(start)}" data-duration="${q(dur)}" data-track-index="${track}"><div class="in">${inner}</div></div>`;
}

export function enterExit(id, start, dur, enter) {
  const sel = `#${id} > .in`;
  const end = start + dur;
  return [
    `tl.fromTo("${sel}", ${enter.from}, { ${enter.to}, duration: ${enter.d}, ease: "${enter.ease}" }, ${q(start)});`,
    `tl.to("${sel}", { opacity: 0, duration: 0.15, ease: "power1.in" }, ${q(Math.max(start, end - 0.15))});`,
  ];
}
