# "night-glass" style: transitions, sound design, fonts, motion graphics, background FX

Learned 2026-10-21 from training video 3: a 27 s @devinjatho reel ("steal
viral background songs"). The user asked specifically for **transitions, sound
design, font, motion graphics and background effects**. Frames + spectrograms
in `styles/night-glass/frames/`: `row1/row2.jpg` (12 key frames), `trans.jpg`
(4 transitions at 12 fps), `z-a.jpg` (hook title + outro close-up),
`z-card.jpg` (views ladder), `sheet-2fps.jpg` (whole reel), `spec.png` +
`specAB.png` (audio).

Structure: **hook** talking head (0–5.7 s) → **showcase** montage of 5 items,
~2.8 s each (5.7–20.5 s) → **outro** talking head + CTA (20.5–27 s).

## Background effects (the signature)

1. **Speaker cut out over a replaced background.** Behind the speaker is
   night-city bokeh (warm window lights, deep navy), not his real room.
2. **A frosted UI layer between background and speaker:** translucent
   rows of the product (song list with thumbnails and ▶ icons in the hook; a
   spreadsheet "Song Title & Artist / Download / Vibe" with coloured tags in the
   outro) at ~25–40% opacity, slightly blurred, behind the head. Depth sandwich:
   bokeh → glass UI → speaker → text.
3. **Bottom fade to near-black** (lower ~25%), which gives the text a dark base
   and a "stage" feel.
4. **Showcase backgrounds = cinematic stock clips** matched to each item's
   mood (sunset field, dark city street, empty road at dusk, B&W crowd, red
   canyon), **darkened ~40%, slightly hazed/desaturated**, so the card on top
   pops.

## Fonts

| Use | Look | Closest free font |
|---|---|---|
| Hook title line 1 | Heavy, wide grotesk, ALL CAPS, red gradient (light coral `#ff5a5f` top → `#e0253a` bottom) | **Montserrat 900** or **Archivo Black** |
| Hook title line 2 | Same family, white, ~55% the size | same |
| Card title / artist | Clean bold UI sans, white; artist in 60% white | **Inter 700 / 500** (SF Pro look) |
| Captions (outro) | White bold sans, 2 lines, centred at chest height, no box, soft shadow | **Inter 700** |

## Motion graphics

- **Audio-waveform rule** under the hook title: a thin dotted line with a few
  taller bars that pulse to the voice (audio-reactive).
- **Item card** (centre-left): square artwork with rounded corners (~14 px)
  and drop shadow, title + artist below. **The card never moves between items.**
  Only its content swaps on the transition, so the eye stays fixed.
- **Progress ladder** (right, bleeding off the edge): a stack of glass pills
  (👁 10K → 100K → 500K → 1M → 5M → 10M Views). One pill per item lights up:
  white fill + black text, slightly larger. Pills above stay half-lit, pills
  below fade towards transparent. A clear "it keeps going up" story.
- **Comment-box CTA:** a dark glass pill with an avatar, the word typed in
  white bold ("Song"), and a purple circular send button (`#6b5cf0`) that
  pulses. It sits over the lower body.
- Text animation is minimal: elements appear with the cut, not with fancy
  entrances. The energy comes from the cuts and the sound.

## Transitions

- **Exposure flash** on every cut: 2–3 frames bright (a white dip with a
  slight blur) then the new shot. Used speaker → montage, item → item, and
  montage → speaker.
- **Rhythm:** a cut every ~2.8 s through the montage, on the beat.
- Back to the speaker: the flash plus a slight punch-in (zoom ~105% → 100%).

## Sound design

- **A hit on every cut:** a short, sharp broadband transient (snap/impact,
  peaking ~0 dBFS) exactly on each visual flash: 5.64, 8.34, 11.46, 14.10,
  17.19, 20.52 s. Visual and audio cuts are frame-locked.
- **Hard audio cuts between songs.** Each item plays a recognisable snippet
  (its hook/drop) at full level, starting immediately. No crossfades.
- **Music bed under the hook voice:** sustained tonal bed below the speech,
  which ends with the first hit.
- **Outro:** voice upfront with a quiet bed under it; ends with a short tail
  fade (−17 → −53 dB over the last 0.6 s).
- Overall loudness about −14 LUFS, consistent between voice and music.

## Building it with our stack

| Element | How |
|---|---|
| Background replacement + glass UI layer | `hyperframes remove-background` cut-out of the speaker (as in `intros/INTROS.md`) layered over a new background video/image + a blurred, semi-transparent HTML UI panel. Needs a background clip (stock or the user's) and the UI content. |
| Exposure flash | 3-frame white overlay: opacity 0 → 0.85 → 0 with `backdrop-filter: blur(6px)` |
| Hits | `ffmpeg` mix: place a short impact/snap SFX at each cut time (`adelay` + `amix`), with the voice/music ducked 3 dB under the hit. Needs a royalty-free SFX file (ask the user or use a synthesized click: `aevalsrc` noise burst with a fast decay). |
| Music bed + ducking | `sidechaincompress` (voice as the key) on a bed track, bed at about −20 dB under the voice. Needs a licensed track from the user. |
| Waveform rule | HTML bars whose heights follow the audio envelope (`embedded-captions` has `audio-envelope.cjs`) |
| Card + ladder + comment box | Plain HTML/CSS + GSAP (glass = `rgba(255,255,255,.12)` + `backdrop-filter: blur(14px)`) |

**Copyright note:** the reference plays commercial songs. For the user's videos,
use music they own or licensed or royalty-free tracks, and say so when picking
one.

## Status

Studied only, not built or applied yet. Best fit for a list/showcase-style
video ("5 X that…"), or the hook/outro background effect on any talking head.
