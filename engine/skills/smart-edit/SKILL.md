---
name: smart-edit
description: Edit a raw talking-head video into a short-form reel in the user's approved house style. Keeps the story in its original order and removes only dead air between phrases (default), then adds the "warm-serif" look (white captions with yellow italic-serif keywords, serif hook title + yellow pill, sparkle section titles, punch-in jump cuts, warm grade, comment-card CTA). Use whenever the user drops a raw selfie/talking video and asks to edit it, cut it, make it a reel, or "edit like last time" / "use my style".
---

# Smart Edit

The user is teaching their editing style bit by bit. This skill is what's been
learned so far. **Follow the user's editorial rules exactly, and add new
lessons to "Lessons from the user" when they teach something new.**

## No colour grading (user rule, 2026-10-23)

**Do not colour grade.** No FFmpeg grade, no CSS `filter` on the video, no
warm/cool tint, unless the user asks for a grade on that specific video. Keep
the footage's own colour. (The user approved the IMG_8715 final but said
afterwards: "Except for the color grade. Can we stop color grading in the
future.") `grades/` stays as reference only.

## Always export in 4K (user rule, 2026-11-02)

Every edit renders and exports at **2160×3840 (4K portrait)**. `tighten.mjs`
writes `output: {width: 2160, height: 3840}` into `edl.json` so the rough cut
keeps the footage's full 4K, and the render uses `--resolution portrait-4k`
(the composition stays 1080×1920 and Chrome draws it at 2× scale, so text and
graphics are sharp 4K, not upscaled). For a hand-written EDL, set the same
`output` size. If a source is below 4K, still render at 4K and tell the user
the footage itself was upscaled. The phone preview stays 720p (< 30 MB).

## Asset library (user rule, 2026-10-24)

Every reusable asset lives in **one folder, `SKILL_DIR/library/`**:
fonts, SFX kits (Mixkit + pre-generated synth), music, vendor code. The
catalogue is `library/LIBRARY.md`. The user asked for this "so you don't have
to recreate them each time":

- Stock each work dir with `sh SKILL_DIR/library/setup.sh`. Never re-download
  or re-synthesize an asset that is already there.
- A new asset from the user or a free site goes into `library/` and gets a
  row in `LIBRARY.md`, with its source and licence.
- **Music:** the user's own track "Rising Pulse" (`library/music/rising-pulse.mp3`,
  ~122 BPM, 2:05) is registered. The user said they will now send "more videos
  and an audio". When a video comes with a track, or the user asks for music,
  lay it with `scripts/mix-music.mjs` (workflow step 10). Otherwise stay
  SFX-only and ask in the storyboard whether to use Rising Pulse.

## Post captions (user rule, 2026-10-24)

After **every** edit, send two caption options with the finished video:

1. **Short:** one or two punchy lines plus 5–10 relevant hashtags. Mix niche
   and broad tags, and include the brand tag (#pamtechmedia) on brand videos.
2. **Long:** about 80–150 words. Open with a hook line that restates the
   video's promise, add 2–4 short value paragraphs or bullets in the
   speaker's own words and points, and end with a CTA that matches the
   video's (e.g. "DM us LET'S TALK"). Put a few hashtags at the end.

Write them in the speaker's voice, plain and human, with no slop phrases.
Save both to `captions.md` in the work dir and paste them in the reply.

## Sound design, dead space, clean cuts (user rules, 2026-10-24)

The user asked for these on every edit from now on:

1. **Sound effects are part of the edit, not an extra.** Every graphic
   entrance, layout move, step header, chip, checklist tick and CTA gets a
   UI sound (`fx/EFFECTS.md` → "Sound design for effects").
   **Default kit = real samples from Mixkit** (free commercial licence, no
   credit; ids in `library/sfx/mixkit/SOURCES.md`): `library/setup.sh` puts
   it in `sfx/` (synth fills drop/impact). Mix with
   `node SKILL_DIR/scripts/mix-sfx.mjs output-raw.mp4 sfx-cues.json mixed.mp4 sfx -21`
   (the user asked on 2026-10-24 for real copyright-free sounds, louder, on
   transitions, popups and text; −21 puts hits ~12 dB under the voice; the
   old synth kit from `make-sfx.sh` at −26 was too quiet to notice).
   Map (built by `sfx-cues.mjs` / `fx.mjs`): sweep = hook title + outro;
   whoosh = every layout move in, between and back to FULL; thud = step
   number; check = kicker chip; popup = each card, badge, meter, DM card;
   tick = hook caps + emphasis lead line; shimmer = emphasis big word;
   typing = DM typing; message = DM sent; chime = outro. The builder's
   `spaceCues` keeps hits ≥ 0.15 s apart (nudges ≤ 0.12 s or drops); per-letter
   ticks are exempt. Land each on the first frame of its graphic. Builder now also has a DM
   card (`commentCard.variant: "dm"`, `sendAt`), an `outro` card
   `{at, handle, tagline}` and an fx `meter` `{label, note, pct, fillAt}`;
   all carry their own SFX cues. Hold the last shot ~1.5 s past the final
   word (extend the last EDL segment) so the outro has room.
2. **No dead space.** The reference reel has *no pause over 0.25 s anywhere*
   (nothing below −55 dB, 3.5 words/s). Default tighten is now
   `node SKILL_DIR/scripts/tighten.mjs SRC transcript.json edl.json 0.25 -35 0.08`
   (pauses > 0.25 s shortened to 0.08 s of air each side). Fall back to
   `0.30 … 0.10` only if a phrase sounds rushed. Still never drop a word
   (rule 1 below).
3. **Clean cuts.** A cut is clean when you can't hear it:
   - cut in the silence, never inside a word: no clipped first consonant or
     cut-off last syllable, no half-breath left at a boundary;
   - 20 ms audio fades at every boundary (`audioFadeSec` in edl.json) so there
     are no clicks;
   - `verify-cut.mjs` must show equal word counts; listen to any boundary it
     flags and nudge `in`/`out` by 0.02–0.04 s;
   - hide each jump cut visually: alternate punch-in scale (1.00/1.13) or
     land a graphic entrance / layout move on it (`fx/EFFECTS.md`);
   - keep the room tone/music bed continuous under cuts so the background
     never drops out.

## Voice clean-up and skin retouch (user rule, 2026-12-03)

On **every** edit, after the rough cut and before overlays, run the clean-up below.
The recipe is in the IMG_0168 lesson. Mux the results into `rough-clean.mp4` and link it as
`public/input-video.mp4`. Never touch `rough.mp4` or the source.

1. **Vocal isolation** (CapCut-style): DeepFilterNet3 (`library/vendor/dfnet`).
   Remove noise without changing the voice's tone. Check the speech bands stay within ~0.5 dB.
2. **Studio voice** (Shure SM7B-style chain): high-pass, slight warmth, −2.5 dB
   at 320 Hz, +2.5 dB presence at 4.5 kHz, de-ess, soft expander, 3:1 compression.
   Confirm with `earshot ab` that it isn't noisier than the isolated voice.
3. **Light skin retouch**: edge-aware Gaussian (bilateral) at 55%, then +2 sharpen
   (unsharp 0.35) for texture. Check a 900 px face crop before and after. It must stay
   subtle: pores visible, eyes and beard crisp.
Mention both steps in the storyboard's sound/look notes.

## Brand fonts (user's sans set, 2026-10-24)

The user supplied their sans fonts "for my videos". Use them on every edit:
build `style.css` as
`cat SKILL_DIR/styles/warm-serif/style.css SKILL_DIR/styles/brand-fonts.css SKILL_DIR/styles/captions.css > style.css`
(+ any per-video overrides). `library/setup.sh` copies the fonts to
`public/fonts/`.

| Font | Role | Licence |
|---|---|---|
| Montserrat 500–900 | captions (700), cards, body | SIL OFL |
| League Spartan Bold | step numbers, layout titles, pills, @handle | SIL OFL |
| Glacial Indifference | kickers, card subs, DM meta, hook caps | SIL OFL |
| Instrument Serif *italic* | keyword/accent (unchanged) | SIL OFL |
| Milker | **not used**: personal-use-only licence (`library/fonts/personal-use-only/`). Only after the user buys the commercial licence. |

League Spartan sits higher than Inter: `brand-fonts.css` gives `.l-num` a
full line box so the kicker chip doesn't overlap the number.

## Brand Nat style codes (installed 2026-10-26)

The user installed the **Brand Nat Style Pack** as its own skill:
`~/.claude/skills/brand-nat-styles/` (`styles.md` = every code, `guide/index.html`
= visual picker). When the user sends codes like `H10 C9 L4 X1 M1 S2`, read
`styles.md` and build those styles in this pipeline (HyperFrames, library assets,
storyboard, captions). Codes the pipeline already covers: H1/H5 ≈ hook title,
C1 ≈ warm-serif captions, C6 ≈ emphasis, L4/L6 = full frame + top-third graphics,
M1/M6 = punch-ins, S1/S2/S3 = SFX kit + `mix-music.mjs`, V17 = comment card.
Anything needing a cutout (H1, L1, X1, X2, X4, X17) uses
`npx hyperframes remove-background`.

**PM codes = the user's own house styles** (added to the guide 2026-10-27,
in `guide/pamtech-styles.js` + `styles.md`). Map to this pipeline:
PM1 captions · PM2 `hookTitle` · PM3 `intro.mjs` · PM4 `sections` ·
PM5 `emphasis` (+ `repeats`) · PM6 punch-ins · PM7 `layouts.mjs` FULL/STACK/CARD ·
PM8 layout `flow` · PM9 fx `card` · PM10 fx `grid` · PM11 fx `face` ·
PM12 fx `halo` · PM13 fx `badge` + `meter` · PM14 fx `recap` · PM15 `commentCard` ·
PM16 `outro` + `holdSec` · PM17 `brand-fonts.css` · PM18 SFX kit + `mix-music.mjs` ·
PM19 fx `triangle` (corners `[{at,label,sub,color}]`: bottom-left, bottom-right, apex).
When a new look is approved, add it as the next PM code there too.

**The user's rules override the pack's:** keep every spoken word (the pack says
cut false starts and repeats — don't, unless the user asks on that video), no
colour grading (G1, G5, G6 grades only if the user picks them for that video),
storyboard approval, @pamtechmedia, two post captions. Keep the pack's
safe zone (clear of top 220 px, bottom 450 px, 35 px sides) and never-cover-the-face rule.

## Editorial rules (from the user)

1. **Default cut = keep the story progression, remove only dead space.** Every
   spoken word stays, in original order (fillers and repeats included). Only the
   silences between phrases are removed (`scripts/tighten.mjs`). The user
   rejected a restructured cut (hook pulled from mid-video, lines removed) on
   2026-10-21: "I don't like the cuts at all."
2. **Storyboard first, always** — before rendering, show the user the plan: where
   the hook title, section titles, payoff lines and CTA land (with the spoken line
   at each), and how long the tightened video is. Get approval.
3. **HOOK / MESSAGE / END is applied with graphics, not by re-ordering:** the hook
   title + pill frame the opening line, section titles mark the message beats,
   and the comment-card CTA + final payoff line carry the end.
4. Only restructure or cut content (move a hook line up, drop detours/fillers) if
   the user explicitly asks for it on that video. Then: storyboard table of kept
   lines, list everything removed, flag judgment calls (possible catchphrases).
5. Typical result: ~88% of raw length (3:01 raw → 2:40).

## Effects & transitions (governing rules — apply at every point)

The user ruled (2026-10-22) that **`fx/EFFECTS.md` governs effects and
transitions across the whole edit**: motion graphics are the transitions
(something enters or changes every 1–3 s), graphics build on rather than
replace, sit around the speaker anchored to the hands, every entrance lands on
its key word with a soft UI sound, and jump cuts hide under graphic entrances.
Read it before planning any edit; other guides supply looks, this one decides
how things move and connect.

## Workflow

Work dir: `videos/<clip-name>/` inside the project. `SKILL_DIR` = this folder.

1. **Probe + audio**: `ffprobe` the source (iPhone .MOV is often rotated 90° —
   ffmpeg autorotates). `ffmpeg -i SRC -vn -q:a 2 audio.mp3`.
2. **Transcribe** with **Deepgram** (default since 2026-10-29, user's request):
   `node SKILL_DIR/scripts/transcribe-deepgram.mjs audio.mp3 transcript.json "pamtechmedia,Claude"`
   (nova-3 cloud; key in `~/.config/deepgram/key`, which the user saved themselves — never
   print or ask for it in chat). Add names from the video as keyterms. Language defaults
   to `multi`, which keeps more Pidgin words (pass `en` as the 4th arg for pure English).
   Video files are sent as a small mono mp3, so re-transcribing `rough.mp4` takes ~5 s.
   Tested on IMG_8776 (2026-10-29): Deepgram is better than Parakeet on English, punctuation,
   "Nigeria", "video editing"; it still drops or garbles some fast Pidgin ("AI don do",
   "na editor"), so check those lines against the audio and use `corrections`. Use it for the
   verify-cut re-transcribe too (`check/transcript.json`), so both sides use the same ASR.
   Fallback when there's no key or no internet: local Parakeet,
   `npx hyperframes transcribe audio.mp3 -d . --json`. Both output a
   flat word array `[{id,text,start,end}]`. Print words with index + time to plan cuts.
3. **Tighten (default)**: `node SKILL_DIR/scripts/tighten.mjs SRC transcript.json edl.json 0.35 -35`
   — measures real pauses with ffmpeg `silencedetect` (>0.35s below −35 dB) and
   leaves 0.12s of air on each side. **Since 2026-10-24 use the tighter
   `0.25 -35 0.08`** (see "Sound design, dead space, clean cuts"). Don't use transcript gaps to find silence:
   Parakeet word times run edge-to-edge and start early.
   *(Only if the user asks for a restructured cut: hand-write `edl.json` segments
   `{beat,in,out}` in story order instead — see `examples/edl.IMG_8715.restructured.json`.)*
4. **Story + style + storyboard**: label the beats and plan the hook, re-hook and CTA
   with **`STORY.md`**; use the style the user chose at intake (asked per **`styles/STYLE-LIBRARY.md`**, default
   warm-serif) and say which in the storyboard. After writing `overlays.json` (step 7 can
   be drafted now), run `node SKILL_DIR/scripts/retention-check.mjs` (aim ≥ 80/100, no
   FAIL) and put the score in the storyboard. Then get approval (see rule 2).
5. **Rough cut**: `node SKILL_DIR/scripts/cut-fast.mjs edl.json rough.mp4` (default since
   2026-12-12: parallel chunks, hardware encode, HDR auto-detect, holdSec, clamps the last
   `out`). `cut.mjs` is the slow single-pass fallback if cut-fast ever errors.
6. **Verify the cut by re-transcribing** `rough.mp4` (to `check/`), then
   `node SKILL_DIR/scripts/verify-cut.mjs transcript.json check/transcript.json`.
   ~98% match with equal word counts = clean (the rest is ASR spelling noise:
   "saying"/"seeing", "somebody is"/"somebody's" — check each in context). A run of
   missing words = a bad cut: nudge that segment's `in`/`out` and re-cut.
7. **Overlays**: copy `SKILL_DIR/styles/warm-serif/style.css` into the work dir and
   write `overlays.json` (see `examples/overlays.IMG_8715.json`) against the
   **rough cut's** transcript (`check/transcript.json`):
   - `corrections`: `"word@start": "Fixed"` for ASR/punctuation fixes.
   - `keywords`: words that turn yellow serif (max one per caption).
   - `emphasis`: 3–4 payoff moments `{from,to,lead,big}` — hook promise, story
     turn, lesson punchline, final line.
   - `captionStyle`: `warm-serif` (default) · `hormozi` · `beast` · `karaoke` · `minimal` ·
     `reveal` · `neon` (`scripts/captions.mjs`, `styles/captions.css`), optional `captionAccent`.
   - `hookTitle` `{plain, accent, caps, pill}`, `sections[]` `{at,dur,label,title}`
     at each beat change, `commentCard` `{at,dur,text}` over the END.
8. **Build + check stills**:
   ```bash
   sh SKILL_DIR/library/setup.sh                      # fonts, gsap, sfx/ from the library
   ln -sf ../rough.mp4 public/input-video.mp4
   node SKILL_DIR/scripts/build-composition.mjs      # reads edl.json, overlays.json, style.css
   npx hyperframes lint public                        # must be 0 errors (warnings are fine)
   PRODUCER_BROWSER_GPU_MODE=hardware npx hyperframes snapshot public --at 1.8,5.6,9.2,40,70 --no-end -o snaps
   ```
   Read `snaps/contact-sheet.jpg`. **Captions must not cover the mouth/face** —
   adjust `.cap`/`.emph` `top` and `#video-wrap` `transform-origin` per footage.
9. **Render in 4K** (background; 4K takes several times longer than 1080p):
   `PRODUCER_BROWSER_GPU_MODE=hardware npx hyperframes render public -o output-raw.mp4 --fps 30 --resolution portrait-4k --gpu --video-bitrate 40M`
   (hardware encode, 2026-12-12: IMG_3133's 1:35 took 2:41–3:20 instead of 5:52; encode 2:39 → 0:43.
   Always pass `--video-bitrate 40M` with `--gpu`: on its own `--gpu` gave a thin 10 Mb/s 4K master.)
10. **Sound**: run `node SKILL_DIR/scripts/build-composition.mjs`, which writes
    `sfx-cues.json`, then
    `node SKILL_DIR/scripts/mix-sfx.mjs output-raw.mp4 sfx-cues.json mixed.mp4 sfx -21`.
    With music, also run
    `node SKILL_DIR/scripts/mix-music.mjs mixed.mp4 SKILL_DIR/library/music/<track> mixed-music.mp4 <fromSec> -18`
    (start offsets per track are in `LIBRARY.md`).
11. **Finish**: `sh SKILL_DIR/scripts/finish.sh mixed[-music].mp4 final.mp4 final-preview.mp4`
    (−14 LUFS for Instagram; 720p preview < 30 MB to send to the user's phone).
    Spot-check a contact sheet of `final.mp4` for overlaps before sending.
12. **Captions**: write the short and long post captions ("Post captions"),
    save them to `captions.md`, and send them with the preview.

## Hook intros

For the first ~2 s (the hook line), build a designed intro around the speaker:
a hero word, small support words, a script accent word, one scene colour,
optional depth (text behind the head) and proof cards (no grade switch-on:
colour grading is off).
Full anatomy, animation timing, fonts and tooling: **`intros/INTROS.md`**.

## Explainer layouts

For tutorials and step-by-step videos, re-arrange the frame instead of
cutting: FULL (talking head) ↔ STACK (graphics panel on top) ↔ CARD (speaker in
a bottom-left card, big step header and diagrams). Numbered step headers,
kicker chips, UI mock-ups, coral on light gray. Full guide:
**`layouts/LAYOUTS.md`**.

## "night-glass" style (transitions, sound, background FX)

Dark cinematic look: speaker cut out over a replaced night background with a
frosted UI layer behind them, exposure-flash cuts frame-locked to SFX hits,
hard music cuts, heavy wide red/white titles, glass cards and a progress ladder.
Full guide: **`styles/night-glass/STYLE.md`**.

## "kallaway-split" style (graphics stage on top, cut-out presenter below)

On request only. Near-black grid canvas, self-building diagrams in the top 60%, speaker in a
rounded card at the bottom with head and hands popping over its edge, hard cuts to full-screen
face, 1-2 word captions. Guide: **`styles/kallaway-split/STYLE.md`**.

## Kallaway reference pack (K1–K4)

Four reference styles from the user (2026-12-18): K1 Dark Canvas Split (= kallaway-split),
K2 Neon Glass Concept Board, K3 Red-Line Receipts, K4 Midnight Glass Long-Form (16:9).
Index, notes and an offline gallery: **`styles/kallaway-pack/README.md`**. At intake, always ask
which style (default warm-serif or one of these), which platform and what kind of video;
see `styles/STYLE-LIBRARY.md` "Picking a style".

## Colour grades and sound mixes

**Grading is off by default (see "No colour grading").** `scripts/grade-stats.mjs` measures any reference's grade (black and white
points, split-toning, saturation per hue). Grades are FFmpeg filter files in
`grades/` (first one: **city-pop**: true blacks, soft cool highlights, red +
blue pop, olive greens), with a matching music-bed mix recipe. Guide:
**`grades/GRADES.md`**.

## The "warm-serif" style (approved 2026-10-21)

Learned from @brand.nat's reel. Reference stills: `styles/warm-serif/frames/`.

| Element | Spec |
|---|---|
| Captions | 2–4 words / ≤24 chars, break at punctuation or >0.35s gap. Inter 600, 64px, white, soft brown shadow, `top:1430px`. Pop-in 0.16s (y 14→0, scale .96→1). |
| Keyword | Instrument Serif *italic*, yellow `#f2e27a`, 1.32em. One per caption. |
| Emphasis | Lead line Inter 600 56px + huge Instrument Serif italic 168px yellow, pops with `back.out` 0.35s after the lead. Captions end before it starts. |
| Hook title | First ~4s, top: "Plain *Accent*" serif 124px (accent yellow italic), tracked caps 40px under it; tilted (−3°) yellow pill `#f4e36b`, Inter 800 60px black, `top:440px` (under the title, clear of the bottom emphasis). |
| Section titles | Top 150px: "Label:" Inter 600 52px + *Title* serif italic 112px yellow, row of twinkling `+ + + + ✦` sparkles above. ~3s. |
| Punch-ins | Alternate scale 1.00 / 1.13 at every cut + slow 2.5% push-in within each shot. |
| Grade | **None** (user rule 2026-10-23). Only a neutral black gradient at the top/bottom for caption readability, with no colour tint. |
| CTA | White rounded Instagram "Comments" card at top over the END; types a one-word comment, heart pops. |
| Audio | −14 LUFS integrated, −1.5 dBTP. |

Not used yet (reference has them; needs assets from the user): B-roll / screen
recordings with circle-reveal, profile card + Follow tap (needs handle + photo).

## Lessons from the user

- 2026-10-21: First edit (IMG_8715, "Everybody's secretly rooting for you").
  v1 restructured cut (1:17, hook pulled from 1:37, lines removed) — the style
  was approved, but then the user said "I don't like the cuts at all. Keep the
  story progression and just remove dead spaces between the speeches." v2 = full
  story, 48 pauses trimmed, 2:40. v1 files kept in `videos/IMG_8715/v1/`.
  **v2 approved** (same warm-serif style, retimed overlays, pill moved under the
  hook title). This is the reference result for future edits.
- 2026-10-21 · Training 1/5 (intro): studied an @aslaniedits portfolio reel of
  7 raw → edited hook intros → `intros/INTROS.md`. Applied to IMG_8715 as v3
  ("ROOTING" behind the head, scripts/intro.mjs). **Intro approved.**
- 2026-10-21 · Training 2/5 (layouts): studied a 1:51 car-selfie tutorial (6
  numbered steps) → `layouts/LAYOUTS.md`. Built `scripts/layouts.mjs` and
  tested it on IMG_8715 v4 (Lesson 1 + 2 as CARD/STACK steps, 1:29–2:24).
  **Layouts approved** (coral panels kept as-is).
- 2026-10-21 · Training 3/5 (transitions, sound design, font, motion graphics,
  background effects): studied a 27 s @devinjatho showcase reel →
  `styles/night-glass/STYLE.md`. Not built or applied yet.
- 2026-10-21 · Training 4/5 (colour grading + sound): studied a 21 s
  @iamgrant_pictures Abuja city montage → `grades/GRADES.md`. Built
  `grades/city-pop.ffmpeg` and tested it on IMG_8715 stills. v1 turned skin too
  red, v2 cuts reds/magentas back. **Grade approved** (v2).
- 2026-10-22 · Training 5/5 (effects & transitions everywhere): studied a 56 s
  single-take "Sky" reel (zero cuts; motion graphics are the transitions) →
  `fx/EFFECTS.md`, made the governing rule set for every edit.
- 2026-10-23 · Final edit of IMG_8715 (all five lessons): storyboard approved
  as is, city-pop grade, synthesized SFX and no music (user's choice). Built
  `scripts/fx.mjs` + SFX kit/mixer. Graphics moved off the face after the
  stills check. **Final edit approved** (but the user then ruled: no colour
  grading in future) — `videos/IMG_8715/final.mp4` is the
  reference result for all five lessons combined.
- 2026-10-24 · IMG_0718 (business tips, 74.7 s → 62.9 s, 213/213 words):
  first edit with the new sound/dead-space/clean-cut rules + tutorial
  layouts. Storyboard approved as is, SFX only, no music. Found + fixed: HDR
  footage broke the render (see Gotchas), and tiny <0.25 s word-tail pieces
  (tighten.mjs now merges them). Final: `videos/IMG_0718/final.mp4`.
  v2 same day: user asked for SFX on transitions, popup notifications and
  key text, a copyright-free source, and @pamtechmedia instead of
  @itzmediaigwe → Mixkit kit (11 sounds), 43 cues, base −21.
- 2026-10-24 · IMG_0711 (CEO/media-team pitch for Pamtech Media, 4K HDR,
  121.9 s → 110.0 s, 390 words): first edit in the brand fonts. Storyboard
  approved; 9 layout blocks, 5 emphasis lines, DM card "LET'S TALK", 66 SFX.
  Four-node flows overflowed 952 px → compact-node CSS for 7-child flows.
  The user twice sent a button reply with the blank to fill left empty
  (handle, then a name): build with a neutral placeholder and ask once.
  The user then kept the placeholder "👏 this CEO" as final, so a neutral
  role tag is acceptable in place of a name. **Final approved.**
- 2026-10-24 · IMG_8776 (comic Pidgin promo for Pamtech's AI-editing
  training, 88.8 s → 79.8 s, SDR, first edit with Rising Pulse + captions).
  Storyboard approved with all defaults.
  - **Noisy outdoor room:** plain silencedetect found almost no pauses
    (noise ≈ voice floor). `tighten.mjs` now takes a 7th arg `denoise`
    (highpass/lowpass/afftdn before detection). The voice got quieter
    halfway, so the two halves were cut at −36 and −40 and spliced at a
    pause both runs share. Splice at a shared pause or a segment gets lost.
  - **Pidgin:** Parakeet mangles it (91% verify match, all ASR noise). Fix
    the captions with corrections and confirm unclear lines in the
    storyboard. A slur the ASR hears is captioned neutrally ("guy") unless
    the user says otherwise.
  - **Low face (selfie from below):** bottom captions sat on the mouth.
    Moved `.cap`/`.emph`/badges into the empty top third
    (`.cap{top:330px}`, `.emph{top:240px}`, `.cap-stack{top:650px}`, badge
    y 540) and set `hookTitle.hideCaptions` so the hook isn't overprinted.
  - **New builder options:** `edl.holdSec` (freeze the last frame so the
    outro has room when the clip ends on the last word), emphasis
    `repeats: [t…]` (the big word punches bigger with a shake and a thud on
    each repeat, e.g. "right now ×3"), meter `fromPct` (a bar that drains).
- 2026-10-24 · Re-study: the user sent "WhatsApp Video 2026-10-21 at
  06.47.00.mp4" to copy its full style. It is byte-identical to training
  video 2 (`videos/training/02/reel.mp4`, md5 d34e2f54…), so its look is
  `layouts/LAYOUTS.md` (warm-serif captions + FULL/STACK/CARD steps, coral
  on light gray, comment-GUIDE hook, "that's it / just save this video"
  ending with an Instagram outro card). New measurements: no pause > 0.25 s
  anywhere, −14.2 LUFS. The user added three standing rules: SFX in the sound
  design, remove dead space, keep cuts clean → section "Sound design, dead
  space, clean cuts". `tighten.mjs` now takes a 6th `padSec` arg. Work files:
  `videos/training/06/`.
- 2026-10-30 · CAR_CHARGER (handheld trade-show vlog, 3:48 4K, OA City Garden
  EV-ready homes + Qiyuan Q05 car price; first edit on Deepgram). Hall noise
  sat at voice level (mean −16 dB), so silencedetect found nothing even with
  `denoise`: new `tighten.mjs … 0.5 words 0.15` mode cuts transcript gaps
  instead (3:48 → 2:51, every word kept). Defaults approved for length (full),
  estate name, price card ("About $13,000 ≈ ₦18.6M, excl. shipping": the
  speakers' figures are muddled, so the card hedges) and CTA (handle only).
  Hook over a busy sign needed a heavier shadow + dark caps chip. Re-transcribe
  scores ~92% in crowd crosstalk; check that each "missing" word sits inside a
  kept segment before nudging cuts. 2:52 previews come out ~35 MB from
  `finish.sh`: re-encode at 720p, `-b:v 1150k` for < 30 MB.
- 2026-11-01 · 1022 ("content triangle" lesson, 2:10, 4K). It came in
  **already edited** (no gaps between words, B-roll cutaways baked in, mono
  audio), so: no tightening, a single-segment `edl.json` + `holdSec` for the
  outro, and overlays keyed to the original transcript (no re-transcribe).
  Spot pre-edited clips by `tighten` finding 0 pauses + scene changes at
  B-roll (`select='gt(scene,0.25)'`). New fx `triangle` (PM19) builds the
  framework corner by corner in the head-room and returns complete on the
  recap line. The webinar date in the audio had passed: the card dropped the
  date (approved default). Rising Pulse at −20 dB since a faint bed might
  already exist. Keep triangle `sub` labels to two items (three wrap).

- 2026-11-04 · IMG_1778 (SMFS talk invite, true 4K): first edit on the 4K default.
  Deepgram `multi` timestamps ran past the file's end on this English clip, so
  `en` was used for the transcript and the check. Type over a wall logo needs a
  chip: dark `.hook .caps` and `.section` panels fixed it.

- 2026-11-23 · IMG_3133 (Pidgin hiring call for Abuja, 4K HDR, 2:02 → 1:35,
  every word kept). Deepgram unreachable (DNS) → Parakeet fallback; its two passes
  heard the cities differently ("Ugu"/"Enugu"), so names went on screen as the
  best guess and were flagged. Built on storyboard defaults (user approved without
  answering the open questions). A badge at default x 640 ran off the right edge:
  set `x` ~150 for long pill text. finish.sh landed −14.8 LUFS / −1.3 dBTP here:
  a two-pass loudnorm (I −14, TP −2) fixed it to −14.3 / −2.0. **Final approved as delivered.**

- 2026-12-03 · IMG_0169 + IMG_0167 (influencer-marketing series, parts 3 and 1,
  4K SDR, studio room). Plain silencedetect only trimmed 6 s; `denoise` mode
  found the real pauses (104 s → 90 s, 86 s → 72 s, every word kept). Both
  storyboards approved, Rising Pulse from 7 s at −18. `finish.sh` landed −1.0 dBTP
  again: use the two-pass loudnorm (I −14, TP −2, linear) by default; it gave
  −14.0 LUFS / −1.9 dBTP. A meter `note` longer than ~16 chars and a section
  title over ~14 chars run off the right edge: keep them short.

- 2026-12-03 · IMG_0168 (Part 2, "healthy pages"): the user asked for **vocal
  isolation like CapCut** ("reduce background noise without distorting the voice
  or its EQ") + a **Shure-studio sound**, and a **light skin retouch: Gaussian
  blur, then +2 sharpening for texture**. **Made a default for every edit**
  (user: "Yes, every edit"); see "Voice clean-up and skin retouch". Recipe (runs on the rough cut, before overlays):
  1. Isolation: DeepFilterNet3 in `library/vendor/dfnet` (uv venv, py3.11, torch
     2.0.1 + torchaudio 2.0.2; newer torchaudio breaks it):
     `ffmpeg -i rough.mp4 -vn -ac 1 -ar 48000 audio/voice-raw.wav` then
     `library/vendor/dfnet/bin/deepFilter audio/voice-raw.wav -o audio/df-full`.
     Speech bands stayed within 0.3 dB; pause floor −47.5 → −54 dB.
  2. Studio chain (SM7B-style): `highpass=f=75:poles=2,agate=threshold=0.006:ratio=2:range=0.2:attack=5:release=150:knee=3,lowshelf=f=120:g=1.5,equalizer=f=320:t=o:w=1.2:g=-2.5,equalizer=f=4500:t=o:w=1.3:g=2.5,highshelf=f=10000:g=1.5,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=2:knee=4,alimiter=limit=0.89:level=false`.
     The gentle expander matters: without it the compressor lifts the floor back to −48 dB.
  3. Skin: a chroma skin mask fails in warm rooms (walls and shirt key as skin), so use
     the edge-aware Gaussian (bilateral) on luma, 55% mix, then unsharp 0.35:
     `[0:v]format=yuv444p,split[o][b];[b]bilateral=sigmaS=8:sigmaR=0.05:planes=1[s];[o][s]blend=all_expr='A*0.45+B*0.55':c1_expr=A:c2_expr=A,unsharp=lx=5:ly=5:la=0.35:cx=5:cy=5:ca=0,format=yuv420p`
     (~2.5× realtime at 4K with h264_videotoolbox 80M). Mux both into
     `rough-clean.mp4` and point `public/input-video.mp4` at it.
     The commentCard now also takes `head`/`who` in the comments variant (for @pamtechmedia).

- 2026-12-05 · IMG_9674 (Kuda layoffs career advice, 4K SDR, 3:45). Face sat in the lower
  half (phone below chin), so all type went into the ceiling head-room: `.cap{top:440px}`,
  `.emph{top:190px}`, `.section{top:110px}`, badges y 560. Denoise tighten gave only 3:23, so the
  user chose **"Trim under 3:00"**: dropped five side passages (CEO stumble, a Pidgin aside,
  three "so much I can say / I'll make another video" lines) by word index → 2:57.
  Deepgram word times were bunched at one drop and clipped "Join": find the true splice by
  rendering 2–3 candidate splices to mp3 and re-transcribing each (5 s per check).
  fx `recap` items need their own `at` plus `shrinkAt`, or nothing shows. On a busy
  background, give `.fx-recap` a dark glass panel. Keep emphasis `big` ≤ ~12 chars or it wraps. **Final approved as delivered.**

- 2026-12-12 · **Training 6: 10 top editor styles** (user: "seek out 10 top video editors
  and styles … train my editor"). Researched Hormozi, MrBeast, karaoke/Submagic, Ali Abdaal,
  Dan Koe, Iman Gadzhi, Johnny Harris/Vox, greenscreen, UGC/POV + house warm-serif →
  **`styles/STYLE-LIBRARY.md`** (recipe per style: captions, pace, graphics, sound).
  Built: caption presets (`scripts/captions.mjs` + `styles/captions.css`: hormozi, beast,
  karaoke, minimal, reveal, neon; word-level timing; warm-serif look unchanged except captions under 0.3 s, which no longer animate in);
  **`STORY.md`** (beats, payoff-first via on-screen tease, re-hook at 25–45%, loop ending);
  `scripts/retention-check.mjs` (scores a plan; IMG_3133 = 100/100); `cut-fast.mjs` made
  the default cutter (HDR auto, holdSec, clamps the last out, temp chunks cleaned);
  `finish.sh` now two-pass loudnorm + hardware preview sized under 28 MB. Captions under
  0.3 s skip their entrance (fixed GSAP overlap warnings). Not yet used on a real edit:
  the first video in a new preset needs the user's approval before it becomes a PM code.
  User's choice 2026-12-18: **keep warm-serif** as the default; other presets only on request.

- 2026-12-18 · YOUNGMONEY (30-min podcast interview, one portrait camera on the guest, 1080p HLG):
  the user said "Edit this for me", then picked **"Make all five"** standalone reels over a full episode.
  Each reel is one continuous passage with every word kept; offer this split for long recordings.
  - **HDR conversion:** cut-fast's mobius (npl=203) turned skin orange and leaves neon. Scored against
    Apple's `avconvert`, hable npl=320 peak=3 cut the error from 31 to 3.7 (of 255). It is in
    `scripts/cut-apple.mjs` (same usage as cut-fast). On the next HDR clip compare one frame with
    `avconvert` first; only this clip has been tested.
  - **Head near the top of frame:** all graphics on the chest/lap (`.hook/.section/.comment` ~810px,
    `.emph` 1180px, `.cap` 1300px).
  - **Off-mic host:** measure host and guest separately after isolation and level them (reel 2 host was 5 dB low).
  - Full working set with one script per stage: `videos/youngmoney/`.

- 2026-12-18 · Training 8: the user sent a @kallawaymarketing reel ("replicate it or use the style to edit
  the video I'm about to give you"). Saved as **kallaway-split**; their next clip uses it. Built 2026-12-18 (YOUNGMONEY 3): generator in
  `~/Downloads/Smart Editor/videos/youngmoney-k3/` (build.mjs + lib/). See "Build notes" in its STYLE.md.

- 2026-12-18 · estate-ad (Degxifi company ad: 16:9 4K, 3:31, five speakers, already edited). User picked
  **9:16 full length, Rising Pulse, tagline end card, handle @degxifimedia**. First edit on the **Windows** machine.
  - **16:9 → 9:16:** `videos/estate-ad/crop.mjs` + `crop-plan.json`: one input per shot (scene detect
    `select='gt(scene,0.3)'`), crop centre keyframes per shot (pan inside a moving wide shot), alternating
    1.00/1.13 punch-in, skin retouch at crop size, lanczos to 2160×3840 (≈1.8× upscale: tell the user), end hold
    via `tpad`, h264_nvenc 45M. Add a whoosh cue at each shot change (the builder doesn't see them).
  - **Heads fill the top third in these crops:** `.fx-top{top:900px}`, meter `y:1000`; captions stay at 1430.
  - **Brand spelling:** the ASR heard "Dexify"; the client is **Degxifi** (@degxifi / @degxifimedia).
  - **Music longer than 2:05:** don't let mix-music loop the whole file (the quiet intro comes back mid-video).
    Build a bed: Rising Pulse 7→116 s, acrossfade 2 s into 18→125 s (= 214 s), then mix from 0 at −18.
  - **Windows gaps:** no Deepgram key file (Parakeet fallback); `cut-fast.mjs` and `finish.sh` preview use
    h264_videotoolbox (use h264_nvenc); **DeepFilterNet is blocked by Windows Application Control** (DLL policy):
    use `afftdn=nr=10:nf=-50:tn=1` before the studio chain; earshot isn't installed (loudness via ffmpeg ebur128).
  - Outro tagline with three phrases: join each phrase's words with no-break spaces, `.o-tag{font-size:72px;max-width:700px}`.

## Gotchas

- **No partial renders on long 4K clips**: `hyperframes render --start/--end` uses a planner with a
  2 GB cap and failed (PLAN_TOO_LARGE, 1.7 GB of source frames for a 95 s 4K cut). Review spans
  with `snapshot` stills instead, and render the whole piece once.
- **Captions and GPU cost**: animate only opacity / transform / colour. Text-stroke and shadows
  are static in `captions.css`; never tween `filter`, `blur` or `text-shadow` per word.

- `tighten.mjs` can write a last segment `out` past the source's end (Deepgram's final word runs
  long). cut-fast then makes audio ~0.9 s longer than video. Clamp the last `out` to the video
  duration, or trim the rough cut's audio to the video length.
- DeepFilterNet writes `<name>_DeepFilterNet3.wav` inside the `-o` folder, not `<name>.wav`.

- **Disk space for 4K renders** (2026-12-04, IMG_9646): a 3-min 4K render writes ~5,400 4K frames to
  the temp dir and died with ENOSPC at 12 GB free. Before rendering anything over ~2 min in 4K, check
  `df -h /` (want > 20 GB), delete cut chunks / pre-mux intermediates, and pass `--frames-cache-dir off`.
- **`hookTitle` needs `start` and `end`** (seconds). Without them the hook title and pill stay on screen
  for the whole video and collide with section titles.
- Trim-to-length (user asked "trim under 3:00" for Instagram's limit): drop whole passages by word
  index, cut at the mid-gap, then check each drop's edges in the re-transcribe. A gap ending exactly on
  a word start clipped its first consonant ("My" -> "The"); find the true onset with 50 ms RMS and nudge.

- **Never run two HyperFrames jobs at once** (render + render, or render +
  snapshot): on 2026-12-03 both timed out ("Page.captureScreenshot timed out",
  "Encoding while capturing failed"). Queue them.

- **Long 4K HDR clips (> ~3 min): use `scripts/cut-fast.mjs edl.json out.mp4 4`**, not
  `cut.mjs`. cut.mjs tone-maps every segment in its own branch with libx264 medium: on
  PROJECT 1 (12:20, 284 segments, 2026-12-01) it wrote ~15 s of video in 70 min.
  cut-fast renders 4 chunks in parallel, trims+concats first, tone-maps once per
  chunk, encodes with h264_videotoolbox 45M, then joins by stream copy: 8:57 of 4K
  in 5:46. Same audio fades and sync (A/V lengths matched to 15 ms).

- Instagram reels often need login (age-gated). yt-dlp `--cookies-from-browser
  chrome` fails here: macOS blocks this app from reading Chrome's folder. Ask the
  user to save the reel to ~/Downloads (filename usually contains the post ID).
- HyperFrames lint: never animate/`visibility` a `.clip` element — animate its
  inner `.in` wrapper; don't put CSS `transform` on anything GSAP scales.
- Files over 30 MB can't be sent to the user's phone — send `final-preview.mp4`.
- **iPhone HDR footage (HLG / BT.2020, 10-bit)** — IMG_0718 was. If the cut
  keeps HDR tags, HyperFrames renders in "HDR layered composite" mode: the
  video ignores layout resizes (CARD never shrinks) and page whites go grey.
  Snapshots don't show it. `cut.mjs` now auto-detects HLG/PQ and tone-maps to
  SDR BT.709 (zscale + mobius, natural look; not a grade). Check
  `render.log` has no "HDR layered" line.
- Snapshots can look right while the render is wrong: the renderer seeks
  frames out of order, so a `tl.to()` that moves something already moved by
  an earlier tween records the wrong start. Frame/layout moves must be
  `fromTo` with explicit start bounds and `immediateRender: false` (fixed in
  `layouts.mjs` 2026-10-24). Always contact-sheet `final.mp4`, not just snaps.
- Render time: ~1 min for 63 s once the cut is SDR (HDR layered mode took
  ~12 min). Still get the @handle and any text before the render.
- 2026-12-18 · YOUNGMONEY v2 (two-camera podcast, five reels; scripts in
  `examples/two-camera/`). Order: `sync.py` (cross-correlate audio at several
  points for offset + drift; file dates were 2 h apart) → `diarize.mjs` +
  `lev.py` + `turns.py` (the file's L/R channels were one mic each, so level
  difference tells who speaks; 97% agreement with Deepgram) → `shots.mjs`
  (camera plan) → `audio.py` (clean and level each mic separately, then blend)
  → `edl.mjs` → `cut.py` → `place.mjs` after build-composition (per-shot text
  position). Rules used: show whoever is talking; ~2 s reaction shots in long
  answers; split screen only when both talk over each other, with captions
  above the divider; no shot under ~1.3 s; titles sit below a shirt logo.
  Check end points on the waveform: a range end taken from ASR word times
  clipped "most especially". Re-transcribe doubtful words on that person's
  own mic before captioning or attributing a quote (v1 gave the host a line
  the guest said). Music bed raised from -18 to -15 when the user asked for
  "a little" more. Client reels carry the client's handle (@degxifi), not
  @pamtechmedia.
