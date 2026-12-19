// Caption builder with style presets (2026-12-12). Pick one per video with
// overlays.captionStyle (default "warm-serif", the approved house look) and an
// optional overlays.captionAccent colour. Styles live in styles/captions.css.
// Word-level presets animate each word on its own spoken time:
//   highlight: the word being said turns the accent colour and grows (Hormozi / neon)
//   karaoke:   the whole line is shown dimmed; each word lights up as it's said
//   pop:       1–2 words at a time, each word punches in on its start (MrBeast)
//   reveal:    words appear one by one as they're spoken (typewriter feel)
import { q, esc, clip, enterExit } from "./lib.mjs";

export const CAPTION_PRESETS = {
  "warm-serif": { maxWords: 4, maxChars: 24, gap: 0.35, word: null, accent: "#f2e27a" },
  hormozi: { maxWords: 3, maxChars: 18, gap: 0.3, word: "highlight", accent: "#ffd400" },
  karaoke: { maxWords: 5, maxChars: 28, gap: 0.35, word: "karaoke", accent: "#ffffff" },
  beast: { maxWords: 2, maxChars: 14, gap: 0.25, word: "pop", accent: "#ffe600" },
  minimal: { maxWords: 6, maxChars: 34, gap: 0.45, word: null, accent: "#ffffff" },
  reveal: { maxWords: 5, maxChars: 30, gap: 0.35, word: "reveal", accent: "#f2e27a" },
  neon: { maxWords: 3, maxChars: 20, gap: 0.3, word: "highlight", accent: "#39f3ff" },
};

const ENTER = {
  default: { from: "{ opacity: 0, y: 14, scale: 0.96 }", to: "opacity: 1, y: 0, scale: 1", d: 0.16, ease: "power2.out" },
  beast: { from: "{ opacity: 0, scale: 0.75 }", to: "opacity: 1, scale: 1", d: 0.14, ease: "back.out(2.5)" },
  minimal: { from: "{ opacity: 0, y: 6 }", to: "opacity: 1, y: 0", d: 0.2, ease: "power1.out" },
  karaoke: { from: "{ opacity: 0 }", to: "opacity: 1", d: 0.12, ease: "power1.out" },
};

export const bare = (s) => s.toLowerCase().replace(/[^a-z']/g, "");

export function presetFor(overlays) {
  const name = overlays.captionStyle ?? "warm-serif";
  const preset = CAPTION_PRESETS[name];
  if (!preset) throw new Error(`Unknown captionStyle "${name}". Use one of: ${Object.keys(CAPTION_PRESETS).join(", ")}`);
  return { name, ...preset, accent: overlays.captionAccent ?? preset.accent };
}

export function chunkWords(words, { maxWords, maxChars, gap }) {
  return words.reduce((chunks, w, i) => {
    const last = chunks[chunks.length - 1];
    const prev = words[i - 1];
    const text = last ? [...last.words, w].map((x) => x.text).join(" ") : w.text;
    const startNew = !last || last.closed || last.words.length >= maxWords
      || text.length > maxChars || (prev && w.start - prev.end > gap);
    const closes = /[.,?!]$/.test(w.text);
    if (startNew) return [...chunks, { words: [w], closed: closes }];
    return [...chunks.slice(0, -1), { words: [...last.words, w], closed: closes }];
  }, []);
}

function captionHtml(chunk, keywords, preset) {
  const kwIndex = chunk.words.findIndex((w) => keywords.has(bare(w.text)));
  return chunk.words.map((w, i) => {
    const cls = [preset.word ? `w w${i}` : "", i === kwIndex ? "kw" : ""].filter(Boolean).join(" ");
    return cls ? `<span class="${cls}">${esc(w.text)}</span>` : esc(w.text);
  }).join(" ");
}

// Per-word tweens. All fromTo + immediateRender:false so out-of-order seeking renders right.
function wordTweens(id, chunk, end, preset, keywords) {
  const ir = "immediateRender: false";
  return chunk.words.flatMap((w, i) => {
    const sel = `#${id} .w${i}`;
    const t = Math.max(w.start, chunk.words[0].start);
    const next = Math.min(chunk.words[i + 1]?.start ?? end, end);
    const isKw = keywords.has(bare(w.text));
    if (preset.word === "highlight") {
      const color = isKw ? "" : `color: "#ffffff", `;
      const lit = isKw ? "" : `color: "${preset.accent}", `;
      return [
        `tl.fromTo("${sel}", { ${color}scale: 1 }, { ${lit}scale: 1.08, duration: 0.06, ease: "power2.out", ${ir} }, ${q(t)});`,
        ...(next < end - 0.02 ? [`tl.fromTo("${sel}", { ${lit}scale: 1.08 }, { ${color}scale: 1, duration: 0.08, ease: "power1.out", ${ir} }, ${q(next)});`] : []),
      ];
    }
    if (preset.word === "karaoke") {
      return [`tl.fromTo("${sel}", { opacity: 0.38 }, { opacity: 1, duration: 0.06, ease: "none", ${ir} }, ${q(t)});`];
    }
    if (preset.word === "pop") {
      return [`tl.fromTo("${sel}", { opacity: 0, scale: 0.55, y: 12 }, { opacity: 1, scale: 1, y: 0, duration: 0.16, ease: "back.out(3)", ${ir} }, ${q(t)});`];
    }
    if (preset.word === "reveal") {
      return [`tl.fromTo("${sel}", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.08, ease: "power1.out", ${ir} }, ${q(t)});`];
    }
    return [];
  });
}

// Captions under 0.3 s (fast talkers, 1-word chunks) skip the entrance and only fade
// out, so the enter and exit tweens never overlap; others shrink the entrance to fit.
function captionInOut(id, start, end, enter) {
  const dur = end - start;
  if (dur < 0.3) {
    return [`tl.fromTo("#${id} > .in", { opacity: 1 }, { opacity: 0, duration: ${Math.min(0.08, dur / 3).toFixed(3)}, ease: "power1.in", immediateRender: false }, ${q(end - Math.min(0.08, dur / 3))});`];
  }
  return enterExit(id, start, dur, { ...enter, d: Math.min(enter.d, dur - 0.2) });
}

function inWindows(word, windows) {
  return windows.some((e) => word.start >= e.from - 0.05 && word.start < e.to);
}

// captionClassFor(start, end) returns the layout class ("cap" / "cap cap-card" …).
export function buildCaptions(words, overlays, duration, hidden, captionClassFor) {
  const preset = presetFor(overlays);
  const keywords = new Set((overlays.keywords ?? []).map(bare));
  const emphasis = overlays.emphasis ?? [];
  const chunks = chunkWords(words.filter((w) => !inWindows(w, [...emphasis, ...hidden])), preset);
  const enter = ENTER[preset.name] ?? (preset.word === "karaoke" ? ENTER.karaoke : ENTER.default);
  return chunks.map((c, i) => {
    const start = c.words[0].start;
    const next = chunks[i + 1]?.words[0].start ?? duration;
    const nextEmphasis = Math.min(...emphasis.map((e) => e.from).filter((f) => f > start), duration);
    const end = Math.min(next, nextEmphasis, c.words[c.words.length - 1].end + 0.6, duration);
    const id = `cap-${i}`;
    const cls = `${captionClassFor(start, end)} cs-${preset.name}`;
    return {
      html: clip(id, cls, start, end - start, captionHtml(c, keywords, preset), 3),
      js: [...captionInOut(id, start, end, enter), ...wordTweens(id, c, end, preset, keywords)],
    };
  });
}
