# Explainer layouts (tutorial / step-by-step videos)

Learned 2026-10-21 from training video 2: a 1:51 selfie-in-the-car tutorial
("how to edit your videos with Claude", 6 numbered steps). Frames in
`layouts/explainer-frames/`: `row1.jpg` + `row2.jpg` (14 key moments),
`trans.jpg` (two layout changes at 10 fps), `whole.jpg` (whole reel at 1 frame
per ~3.7 s).

**Core idea:** the speaker never leaves, but the frame keeps re-arranging
around them. Changing layout *is* the cut: the reel has only 6 hard cuts in
111 s, yet it never feels static because the layout changes every 3–10 s.

## The three layouts

| Layout | What it looks like | When it's used |
|---|---|---|
| **FULL** | Talking head full-bleed. Small title text at the top, lower-third captions. | Hook, emotional/opinion lines, transitions between steps, ending. |
| **STACK** | A light panel takes the top ~30% (`#ececf1`); the video slides down and fills the rest. The panel holds a kicker chip, cards, a diagram or a UI mock-up. | Supporting detail inside a step: "2 things before you start", what a plugin does, a list of what Claude adjusts. |
| **CARD** (PiP) | Whole canvas is the light panel. Big step header and graphics in the top half. The speaker shrinks into a rounded portrait card bottom-left (~360×460, soft shadow); captions sit to the right of the card in black. | Chapter openers ("01 Install Remotion", "02 Build your folder", "04 Upload & brief") and any moment where the graphic matters more than the face. |

Rhythm: a step usually goes CARD (announce the step) → FULL (talk about it) →
STACK (show a detail) → FULL. Never more than ~10 s in one layout.

### Transitions between layouts

- **FULL → STACK:** the video slides down to y≈30% in **0.2 s** (power3.out);
  the panel is already there underneath, and its graphics fade or slide in
  0.1 s later.
- **STACK/FULL → CARD:** the video shrinks into the bottom-left card in
  **0.3 s** (power3.out), corners rounding as it goes; the step number appears
  instantly and the title types or slides in after.
- **Back to FULL:** the reverse move, same speed. No fades, no wipes. The
  motion of the video frame is the transition.

## Graphic system

- **Canvas:** cool light gray `#ececf1`; white rounded cards (radius ~14 px,
  soft shadow); **one accent: coral `#e2633d`**, plus black text.
- **Step header:** huge coral number "01" (heavy sans, ~190 px) + title on
  two lines: line 1 bold black sans ("Build your"), line 2 coral **italic serif**
  ("folder"). Same bold-sans + italic-serif pairing as warm-serif.
- **Kicker chips:** tiny uppercase pills, coral fill and white text ("BEFORE
  YOU START · 2 THINGS", "DON'T SKIP THIS"), or black pills under a graphic
  ("THE ENGINE", "SCREEN RECORDING"). They label a graphic in 2–4 words.
- **Explainer graphics:** each one shows the step instead of describing it:
  - numbered checklist cards ("1 Paid Claude plan ✓ I'm on Pro");
  - node diagrams ("Claude — ⚙ Remotion — 🎬 your video");
  - file/folder icons (talking video, screen recording, "my reel folder");
  - phone mock-ups of example reels;
  - fake UI (a Claude chat box with attachments and typing cursor, a plugin
    search field, a download progress bar);
  - a small icon list (fonts / captions / transitions / pacing).
  Graphics build in one element at a time, synced to the word that names them.
- **Captions:**
  - FULL/STACK: 1–3 words, lowercase white bold sans, lower-middle, with the
    keyword in italic serif (gold/coral).
  - CARD: black bold sans beside the speaker card, keyword in coral italic
    serif.
- **Brand bug:** small Instagram glyph + @handle at mid-left, low opacity, on
  the whole time.

## Hook and ending patterns

- **Hook (0–9 s):** white bold title in the sky area ("everybody is saying you
  can / **edit your videos**"), a fake comment-section card ("comment
  'GUIDE' 👇") naming the annoying trend, then "i'll show you exactly how /
  *right here* ↓" in white + gold italic serif with an arrow. Calls out the
  enemy (gated "comment GUIDE" posts) and promises the payoff in-video.
- **Ending:** "*that's it*" in big gold italic serif, a red pill "✕ no need to
  comment" (pays off the hook), then "just save this video" with a bookmark
  icon that gets clicked by a cursor. Then an **outro card**: the video dims
  and blurs, with the Instagram logo, @handle and a tagline centred.

## Building it with our stack

- Layout moves = GSAP tweens of `#video-wrap` `left/top/width/height` +
  `border-radius` (the talking-head-recut skill's stack/pip recipe). Keep the
  video `object-fit: cover`, with `object-position` set so the face stays
  centred in the CARD.
- Panel = a full-canvas `#ececf1` div *under* the video; graphics are clips on
  top of it.
- Diagrams/cards/UI mock-ups = plain HTML + CSS; emoji or simple SVG icons.
- Needs from the user: their @handle (brand bug + outro), and screenshots or
  screen recordings if a step should show real UI.

## How to build it (implemented 2026-10-21, tested on IMG_8715 v4, 1:29–2:24)

`scripts/layouts.mjs` (imported by `build-composition.mjs`) reads a
`"layouts"` array in `overlays.json`. Time between blocks is FULL.

```json
{ "at": 88.81, "until": 95.6, "mode": "card",
  "kicker": "LESSON ONE",
  "header": { "num": "01", "line1": "The", "line2": "audience" },
  "items": [
    { "at": 91.61, "icon": "🎤", "title": "You step up to speak", "sub": "the room goes quiet" },
    { "type": "flow", "nodes": [
      { "at": 99.95, "icon": "🚶", "label": "they came" },
      { "at": 100.81, "icon": "👀", "label": "their attention" } ] } ] }
```

- `mode`: `card` | `stack`. Items: info cards (`icon/title/sub`) or `flow`
  diagrams (nodes joined by coral links). Each item or node appears at its
  `at`: set it to the word that names it.
- Blocks closer than 0.3 s chain directly (no bounce back to FULL).
- Captions restyle automatically: black beside the speaker card (`.cap-card`),
  lower in STACK (`.cap-stack`, so they stay clear of the mouth). This only
  happens when the whole caption is inside one block.
- Section titles that a step header replaces should be removed.

Implementation rules learned while building it:
- The video frame moves with `x/y` + `width/height` + `borderRadius`.
  `left/top` fail lint (they snap to whole pixels). Punch-in zooms go on the
  `<video>` *inside* `#video-wrap`, so the frame itself is free to move.
- The warm haze lives *inside* `#video-wrap` (it travels with the video). A
  full-screen overlay whose opacity is tweened fails lint.
- `#panel` (`#ececf1`) sits under everything and shows wherever the video
  isn't.
- Scale for 1080×1920: card titles 58 px, node icons 100 px, labels 38 px.
  Smaller leaves the CARD layout looking empty.

## Status

Built and tested on a story video (lessons as steps). Not yet used on a real
tutorial.

## Re-study 2026-10-24 (same reel, sent again as the style to copy)

- Pacing: 380 words in 109 s (3.5 words/s), no pause over 0.25 s anywhere.
  Dead space is cut out completely; breaths stay only where they're needed.
- Loudness: −14.2 LUFS integrated (matches our `finish.sh` target).
- When the user sends a tutorial and says "copy this sample", this guide is
  the style, combined with the sound/dead-space/clean-cut rules in SKILL.md.
