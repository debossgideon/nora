# Effects & transitions: the governing rules

**Set by the user on 2026-10-22 (training video 5):** "this should influence
the video overall edit in effects and transitions at every point." These rules
apply to every edit unless the user says otherwise for a specific video. The
other guides (intros, layouts, night-glass, city-pop) supply looks. This file
decides *how things move and connect*.

Reference: "Sky" (a content strategist), a 56 s single-take talking head ("the
ultimate storytelling caption for Instagram"). Frames in `fx/sky-frames/`:
`r1.jpg` + `r2.jpg` (12 key moments), `transA.jpg` + `transB.jpg` (8 entrances
at 10 fps), `sheet.jpg` (whole reel at 1 fps), `spectrogram-0-14s.png`.

## The core idea: motion graphics are the transitions

The reel has **zero cuts** (scene detection finds none in 56 s), yet it never
feels static, because something new enters or changes every **1–3 s**. The
speaker stays put; the space around them is the stage. Ideas connect by
graphics **morphing, building and handing off**, not by cutting away.

Rules:
1. **Never leave the frame idle for more than ~3 s.** Each spoken idea gets
   a visual beat: a graphic enters, a value changes, a list grows, a colour
   shifts.
2. **Prefer build-on to replace.** A graphic that was there keeps
   growing (the outline adds sections; the dot grid fills; the card gets a
   badge) rather than vanishing for a new one. Continuity = less jarring.
3. **Graphics live around the speaker, anchored to the body:** in the
   head-room (cards, lists), and **between or around the hands** (glows, grids,
   faces, phones), as if the speaker is holding or presenting them. Never on
   the face.
4. **Exit by dissolving, not cutting:** fade with a slight scale-down or a
   particle drift (dots float apart and fade). 0.2–0.4 s.
5. Hard cuts (silence trims, jump cuts) still happen, but **hide them under a
   graphic event**: let an entrance land on the cut frame so the eye follows
   the motion, not the jump.

## The entrance vocabulary (use these, in this voice)

| Effect | How it moves | Used for |
|---|---|---|
| **Draw-on card** | Rounded outline strokes in (0.3 s) → title types on → content bars fill line by line, each in its own colour | Introducing a framework / template / "the thing" |
| **Connector arc** | Dashed curve draws from one graphic to another (0.4 s) | Linking an idea to its name ("structure" → *Ultimate*) |
| **Glow word** | Serif-italic word in orange gradient blooms in with a soft glow (blur 12 → 0, glow fades to a rim) between the hands; a second line in white serif follows | The headline / promise of the video |
| **Rise-up cards** | 2–3 portrait thumbnails slide up from below (stagger 0.08 s); the middle one brightens and scales 1.08 | Examples, "every single video", proof clips |
| **Particle halo** | Ring of glowing dots (orange + white) blooms around the hands, twinkles, then drifts apart | Abstract groups ("non-followers"), energy, attention |
| **Fill-grid counter** | Dot grid fills dot by dot (left→right, top→bottom, ~0.6 s), big serif number beside it ("1000 comments"); then a subset recolours (orange → green) with labels | Any statistic / number / percentage |
| **Choice pair** | Two labelled options left and right of the hands with small icons; ticks turn green on "both" | Comparisons, either/or, two doors |
| **Hand-anchored faces/emoji** | Small avatars float beside the hands, short labels under them; they **tint by meaning** (red glow = wrong belief/pain, green glow = proof/win) | People, reactions, social proof |
| **Comment feed** | Real-looking comment rows fade in at the top, stacked, low contrast | Social proof, "people asked…" |
| **Building outline** | Vertical dashed timeline with coloured bullets; each section (title + 1–3 lines) types in when spoken; the list **scrolls up** as it grows; at the end it **zooms out** to show the whole structure | Step-by-step frameworks, lists of 4+ items |
| **App badge pop** | A small platform icon (Instagram) pops onto a card corner with `back.out` | Context (platform, tool) |
| **Confirmation toast** | Small notification card (e.g. "Appointment Confirmed") slides in at the bottom corner | CTA payoff |

Timing defaults: entrances 0.25–0.4 s, `power3.out` / `back.out(1.6)` for
pops; staggers 0.05–0.1 s; every entrance lands **on the word that names it**
(±2 frames).

## Look of the graphics

- **Dark, low-key base:** moody practical lighting, background falls to
  near-black. Graphics glow against it.
- **Palette:** warm orange as the primary accent (`#ff8a1f`→`#ffb347` glow),
  white text, and a **rainbow of section colours** for lists (red, yellow,
  purple, blue, cyan, magenta, white, green), one colour per section.
- **Type:** small, clean white bold sans for captions and labels; **orange
  serif italic** for the hero words (same bold-sans + serif-italic pairing as
  warm-serif).
- **Captions:** 2–3 words, small (~4% of frame height), white bold, centred
  at chest height, always on. Graphics sit around them, never on them.
- Thin outlines (1–2 px, ~40% white) for cards; glows instead of drop shadows.

## Sound design for effects

- **Every graphic entrance gets a soft UI sound:** pop, tick, tap, shimmer
  (sparkle tone under the glow word, ~0.5–2 s). Quiet: about 15–20 dB under
  the voice. They should be felt more than heard.
- Typing/ticks for text that types on; a soft pop for badges and choices; a
  short shimmer for glows and particles; a light whoosh for things that
  slide.
- **Constant low music bed** under the whole video; voice dominant; mix very
  even (loudness range ≈ 3 LU, −14 LUFS).

## How this combines with the other lessons

| Moment in the edit | Default treatment |
|---|---|
| Hook (first 2–4 s) | `intros/INTROS.md` hero word (behind the head if a matte is available) + **glow word** entrance |
| Each new idea / beat | an entrance from the vocabulary above, landing on its key word |
| Numbers, stats | fill-grid counter |
| Lists / steps / frameworks | building outline (or `layouts/` CARD/STACK for longer tutorials) |
| Examples / proof | rise-up cards, comment feed, green-tinted faces |
| Pain / wrong belief | red-tinted faces, dimmer glow |
| Silence-trim jump cuts | hidden under a graphic entrance on the cut frame (+ the warm-serif punch-in) |
| CTA / ending | comment card or confirmation toast + soft pop; the outline zooms out as a recap |
| Grade | **none**: keep the footage's own colour (user rule 2026-10-23; grade only on request) |
| Sound | music bed + UI sounds on every entrance (`grades/GRADES.md` mix recipe) |

## How to build it (implemented 2026-10-23, first used on IMG_8715 final)

`scripts/fx.mjs` (imported by `build-composition.mjs`) reads an `"fx"` array
in `overlays.json`. Every entry has `type`, `id`, `at`, `until`:

| type | extra fields | zone |
|---|---|---|
| `card` | `title`, `lines: [{at, text, color, check}]` | top (head-room) |
| `face` | `emoji`, `side: left/right`, `label`, `tints: [{at, tone: orange/red/green/calm}]` | frame edges, y≈1070 |
| `halo` | `dots`, `disperseAt` (optional drift-away exit) | low zone (shirt, y≈1700) |
| `grid` | `cols`, `cell`, `stages: [{at, count}]`, `labels: [{at, text}]`, `recolor: {at, keep}` | low zone (top 1545) |
| `badge` | `text`, `x`, `y` | anywhere, keep it off captions |
| `feed` | `items`, `tag` (label made-up comments "illustration") | top |
| `recap` | `items: [{at, text, color}]`, `shrinkAt` | top |
| `arc` | `from: [x,y]`, `to: [x,y]` (dashed connector, draws on) | full frame |

Sound: the synth kit is pre-generated in `library/sfx/synth/` (`sh library/setup.sh` stocks `sfx/`; `scripts/make-sfx.sh` only to rebuild it) (pop, tick, shimmer,
whoosh, thud, drop, impact; no samples, no licensing). The builder writes
`sfx-cues.json` (fx cues + `sfx-cues.mjs` cues for intro, sections, payoff
glows, layouts and comment card). After rendering:
`node scripts/mix-sfx.mjs output-raw.mp4 sfx-cues.json final.mp4 sfx` mixes
them ~17 dB under the voice and normalizes to −14 LUFS.

The builder prints **"Jump cuts under a graphic entrance: n/m"**. Entrances
stay pinned to their words, so only cuts that happen to sit within 0.4 s of
one are covered (IMG_8715: 8/48). The rest rely on punch-ins.

Lessons from building it:
- **The face moves.** In selfie footage the face sits anywhere from y≈500 to
  y≈1400. A "between the hands" zone at y≈1050–1350 covered the face, so
  grids and halos live in the low zone (shirt, under the captions), and faces
  stay at the frame edges.
- Grade in FFmpeg *before* the composition (`rough-graded.mp4`), redo the
  intro cut-out from the graded clip, and remove CSS `filter`s on the video so
  grades don't stack.
- SFX level: `BASE_DB = -26` in `mix-sfx.mjs`. The first mix at −17 sat only
  ~8 dB under the voice once loudnorm added ~+9 dB, which was too present.
- `bandpass` in the SFX synth produced near-silence. Use `highpass` +
  `lowpass` instead.
- If `npx hyperframes` errors with a missing `dist/*.js` after a self-update,
  `npm install -g hyperframes@<version>` fixes it.

## Status

Built and used for the IMG_8715 final (2026-10-23).
