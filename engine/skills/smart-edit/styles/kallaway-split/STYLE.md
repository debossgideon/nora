# "kallaway-split" style: graphics stage on top, cut-out presenter below

Studied 2026-12-18 from one @kallawaymarketing reel (87.8 s, 720x1280, 23.976 fps).
Reference, frames and transcript: `~/Downloads/Smart Editor/videos/training/08-kallaway/`.
Look at `layouts-1.jpg`, `layouts-2.jpg`, `build-in.jpg` here before building.
Copy the system, never his assets: no Kallaway/Hormozi/GaryVee clips, name or wording.
Status: studied, NOT yet built or approved on a user video.
Second reference + 3 sibling styles (K2 Neon Glass, K3 Red-Line Receipts, K4 Midnight Glass): `../kallaway-pack/README.md`.
This style is **K1** in that pack.

## The idea
Every claim gets drawn while it is said. The presenter sits in a small card at the bottom and
the top 60% is a stage where a diagram builds itself word by word. Full-screen face shots
break it up when the line is personal or a warning.

## Two layouts, joined by hard cuts (no slide, no zoom, no wipe)
| | SPLIT (about 76% of the runtime) | FULL (about 24%) |
|---|---|---|
| Use for | lists, definitions, examples, proof, CTA | turn lines, opinions, warnings |
| Length | 1.3-18 s, but the graphic keeps changing | 1.5-4.4 s |
| Speaker | wide crop in a rounded card, cut out over its top edge | tight crop, eyes about 1/3 down, locked off, no push-in |

Cuts (s): 1.25 F, 4.13 S, 6.59 F, 9.01 S, 27.32 F, 30.95 S, 36.66 F, 40.46 S, 57.68 F,
60.10 S(light), 68.11 F, 72.49 S, 75.08 F, 76.62 S, 81.04 S(CTA). Cuts land on a sentence or clause start.

## SPLIT geometry (scaled to 1080x1920, measured by eye from frames, +/- 10 px)
- Title block: centred, starts y 185-240, two tight lines.
- Graphic zone: y 390-1210, side margins about 170 (wide rows go to about 85).
- Caption: one line, centred, y about 1265.
- Presenter card: x 70, y 1410, width 940, runs off the bottom edge; top corners radius about 40.
- **Pop-out:** the cut-out speaker is drawn again above the card, so head and hands break the
  top and side edges (head rises about 100 px). This is the signature. Card and cut-out are the same frame
  at the same scale, so there is no seam.
- Our safe zone: keep titles at y >= 220. Captions at 1265 already clear the bottom 450.

## Canvas
- Dark (default): `#020202` with a barely visible fine square grid.
- Light (problem/criticism scenes only: hook and "stop doing this"): `#e3e3e0`, same grid, black text.
  The flip from dark to light is itself a pattern interrupt; use it 1-2 times.

## Type
- Titles: heavy grotesque, Title Case, very tight tracking (about -0.05em), line-height about 0.9.
  One word or phrase swaps to a **condensed italic serif**, lighter weight, same size.
  Line 2 may be bigger than line 1. 4-7 words, written as a headline, not a transcript.
- Hook title only: line 2 sits on a solid red bar `#ad0002`, white text.
- Ours: Inter Tight 800 + Instrument Serif italic (both in `library/fonts`). Montserrat ExtraBold is the
  brand-font alternative, wider so drop the size about 10%. Offer it in the storyboard.
- Captions: same heavy sans, about 56 px (about 64 in FULL), sentence case, white on dark/FULL, black on light.
  **1-2 words at a time**, about 0.37 s each, hard swap, no animation, no box, light shadow at most.
  The key term is kept whole ("Borrowed Authority") and goes italic serif the first time it is named.
  Numbers as digits ("3 types", "2 million").

## Colour = meaning
Red `#ad0002` brand accent, row tabs, "bad", follower pills. Green = good or revealed. Green-yellow-red
gradient = best to worst. Category dots: red `#c50001`, yellow `#f0f074`, purple `#b731c6`, cyan.
Rows and cards: `#222` to `#111` gradient, 1 px grey border, radius about 10, faint white edge glow.

## Motion
- Titles: word by word, about 0.08 s stagger; each word rises about 25 px from grey/transparent to white over about 0.3 s, ease-out.
- Cards: rise about 20 px + fade, 0.08-0.15 s stagger, ease-out, no bounce.
- **The stage never freezes:** every finished graphic keeps creeping (scale about +3-5% over its hold).
- Exits: fade to black in about 0.5 s while the one element that carries on moves to its new place.
- Lines draw on; fills rise; numbers count; text types at speech speed.
- Something new on the stage roughly every 0.5-1.5 s; list holds survive 18 s because of this.

## Graphic kit (pick by what the line is doing)
| Line is… | Graphic | Reference s |
|---|---|---|
| naming a failure | 3x2 grid of video thumbnails, each washes red and gets a view-count pill | 0-1.2 |
| credibility | curved marquee of profile cards sliding left | 4.1-6.5 |
| promising a list | numbered rows, red left tab, contents **blurred** until named, then un-blur | 9-15 |
| ranking | vertical gradient bar fills, "Best"/"Worst" labels on leader lines | 15.5-19.5 |
| defining item n | row n flies up to become the header; proof cards stack under it | 20-27 |
| worked example | "document" card of grey lines; entries typed in live, colour dot + dotted connector | 31-57 |
| cause/flow | small cards collapse to a row, lines run into one source panel, lines turn red | 60-67 |
| growth | profile mock-up, follower pill counts up | 72.5-75 |
| dependency | your profile card wired to the two accounts it leans on | 76.6-81 |
| CTA | 'Comment "WORD" / To Get This Doc' + real pages of the freebie filling a panel | 81-87.8 |

## Script shape (325 words, 222 wpm, longest pause under 0.4 s)
Reason hook, 1 line (0-4) > who I am (4-6.5) > problem is common (6.5-9) > 3-part list named (9-15) >
ranked (15-20) > each defined (20-31) > one example run through all three (31-57) > why it matters now (57-68) >
fair exception + next step (68-76.6) > warning restated (76.6-81) > comment CTA (81-88).
Open loop: blurred rows at 9 s. The verdict (which is worst) comes early; the example carries the middle.

## Sound (read from the spectrogram and levels, not by ear)
-14.2 LUFS, -0.9 dBTP, voice far forward. Low sub hits near 0.5 s and 4 s. Bass-heavy bed under the list
(about 8-29 s), bass drops out for the worked example (29-59), returns for "in this era" (59-73), thin for the CTA.
Ours: music only if approved; whoosh/pop on layout cuts and row reveals, tick per card, typing under the document,
riser on bar/counter. House loudness targets stay.

## Building it
1. Normal smart-edit cut + clean-up first.
2. `npx hyperframes remove-background cut.mp4 -o speaker.webm --quality best`. Fast hands fray even in the
   reference: check hand frames on light scenes; if rough, keep pop-out to the head or use dark canvas.
3. Layers bottom to top: canvas+grid, card (full video clipped to rounded rect), cut-out (same transform, masked to
   the region above/beside the card), graphics, caption. FULL = the original video with a tighter crop.
4. Portrait selfie sources: the card is landscape (about 1.84:1), so it shows a head-and-shoulders band.
   Check there is headroom and 4K resolution for the FULL crop before promising both framings.
5. Graphics are HTML/CSS/SVG + GSAP, each cue set to the word that names it (transcript times).
6. Follow house rules: storyboard first, keep every word, no grading, 4K, SFX, @pamtechmedia, two captions.
   Never invent stats, view counts or client results for the graphics: ask for real screenshots/numbers.

## What to ask the user for with the clip
CTA word + what it delivers, real proof (screenshots, follower/result numbers, client names they may show), music yes/no.

## Build notes (2026-12-18, YOUNGMONEY 3)
- Reusable generator: `~/Downloads/Smart Editor/videos/youngmoney-k3/` (build.mjs, lib/words, lib/kit, lib/scenes, lib/style.css).
- Head pop-out: matte the head band with `hyperframes remove-background` in 3 parallel parts, feather the lower edge.
- The base clip must start at 0.000. B-frame encodes start at 0.033 s while the matte starts at 0, which shifts
  the cut-out head by one frame. Fix: `-c copy -bsf:v setts=pts=PTS-STARTPTS:dts=DTS-STARTDTS`.
- Work from your own copy of the clean clip, never a symlink into another edit's folder (it was cleared mid-job).
- One 4K HyperFrames render at a time on this Mac; check `pgrep -f "hyperframes render"` first.
