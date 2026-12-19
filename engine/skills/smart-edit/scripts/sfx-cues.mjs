// SFX cues for the non-fx elements (intro hit, hook title, section titles,
// emphasis lines, layout moves/headers/chips/items, comment/DM card, outro).
// Combined with fx.mjs cues by the builder and written to sfx-cues.json for
// mix-sfx.mjs. Kinds beyond the synth kit (sweep, popup, check, message,
// typing, chime) fall back to the nearest synth sound in mix-sfx.mjs.
const cue = (t, kind, gain = 0) => ({ t, kind, gain });

// Every frame move is a transition (enter, chained switch, back to FULL);
// the step number lands with a hit, the chip clicks, each card pops up.
function layoutCues(layouts = []) {
  const blocks = [...layouts].sort((a, b) => a.at - b.at);
  return blocks.flatMap((b, i) => {
    const next = blocks[i + 1];
    const backToFull = !next || next.at - b.until > 0.3;
    return [
      cue(b.at, "whoosh", -3),
      ...(b.header ? [cue(b.at + 0.1, "thud", -6)] : []),
      ...(b.kicker ? [cue(b.at + 0.25, "check", -6)] : []),
      ...(b.items ?? []).flatMap((it) => (it.type === "flow"
        ? it.nodes.map((n) => cue(n.at, "pop", -3))
        : [cue(Math.max(it.at ?? 0, b.at + 0.42), "popup", -4)])),
      ...(backToFull ? [cue(b.until, "whoosh", -7)] : []),
    ];
  });
}

function hookCues(h) {
  if (!h) return [];
  return [cue(h.start + 0.02, "sweep", -3), cue(h.start + 0.2, "tick", -6), cue(h.start + 0.42, "popup", -2)];
}

function commentCues(c) {
  if (!c) return [];
  const typeAt = c.at + 0.5;
  const sendAt = c.sendAt ?? typeAt + c.text.length * 0.12 + 0.3;
  const typing = c.variant === "dm"
    ? [cue(typeAt, "typing", -4)]
    : [...c.text].map((_, i) => cue(typeAt + i * 0.12, "tick", -6));
  return [cue(c.at, "popup", -3), ...typing, cue(sendAt, c.variant === "dm" ? "message" : "pop", c.variant === "dm" ? -1 : 0)];
}

export function baseCues(overlays) {
  const intro = overlays.intro
    ? [cue(overlays.intro.start + 0.03, "impact"), cue(overlays.intro.start + 0.45, "shimmer"), cue(overlays.intro.heroSpokenAt, "pop", -4)]
    : [];
  const sections = (overlays.sections ?? []).map((s) => cue(s.at, "whoosh", -2));
  const emphasis = (overlays.emphasis ?? []).flatMap((e) => [cue(e.from, "tick", -6), cue(e.from + 0.35, "shimmer", -3), ...(e.repeats ?? []).map((t) => cue(t, "thud", -4))]);
  const o = overlays.outro;
  const outro = o ? [cue(o.at, "sweep", -5), cue(o.at + 0.25, "chime", -4)] : [];
  return [...intro, ...hookCues(overlays.hookTitle), ...sections, ...emphasis, ...layoutCues(overlays.layouts), ...commentCues(overlays.commentCard), ...outro];
}
