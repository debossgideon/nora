# Asset library

One folder for every asset the edits reuse. **Add new assets here, never to a
video's work dir**, and log them in the tables below. Stock a work dir with:

```bash
sh SKILL_DIR/library/setup.sh            # fonts -> public/fonts, gsap -> public/vendor, SFX -> sfx/
```

## Music (`music/`)

| File | Title / owner | Length | Tempo | Loudness | Shape | Licence |
|---|---|---|---|---|---|---|
| `rising-pulse.mp3` | "Rising Pulse" by itzmediaigwe (the user), made with Suno, instrumental | 2:05 | ~122 BPM | −12.4 LUFS, LRA 12.7 | 0–7 s soft intro · 7–37 s build · 37–56 s rising hits · 57–116 s full energy · 116–125 s outro and tail | The user's own track (registered 2026-10-24). Fine for the user's and Pamtech Media's videos. |

How to use a track:

- Mix it last, after the SFX:
  `node SKILL_DIR/scripts/mix-music.mjs mixed.mp4 SKILL_DIR/library/music/<file> mixed-music.mp4 [fromSec] [bedDb]`,
  then `finish.sh mixed-music.mp4 …`.
- `bedDb` −18 (default) puts the bed about 15–18 dB under the voice, with a
  3–4 dB dip while someone speaks.
- **Rising Pulse:** start at `7` to skip its quiet intro. For a video ≤ 50 s,
  start at about `37` so the full-energy section carries most of it. Its beat
  is 0.49 s, so a graphic entrance can land on the beat where the speech allows.

## Sound effects (`sfx/`)

- `mixkit/`: 11 Mixkit sounds (Mixkit Free License: commercial use, no credit).
  The kinds are whoosh, sweep, pop, popup, message, check, tick, typing, thud,
  shimmer and chime. Source ids are in `mixkit/SOURCES.md`.
- `synth/`: the ffmpeg-synthesized kit from `scripts/make-sfx.sh`, already
  generated. The kinds are pop, tick, shimmer, whoosh, thud, drop and impact.
- `setup.sh` merges both into `sfx/`, with Mixkit winning on shared names.
  Mix at base −21: `mix-sfx.mjs … sfx -21`.

## Fonts (`fonts/`)

| Font | Files | Role | Licence |
|---|---|---|---|
| Montserrat 500–900 | `Montserrat-*.otf` | brand: body, captions, cards | OFL (`licenses/`) |
| League Spartan Bold | `leaguespartan-bold.woff2` | brand: headlines, step numbers, pills, handle | OFL |
| Glacial Indifference 400/700 | `GlacialIndifference-*.otf` | brand: kickers, subs, small labels | OFL |
| Instrument Serif (regular + italic) | `instrument-serif-*.woff2` | keyword / accent italic | OFL |
| Inter 500/600/800 | `inter-*.woff2` | warm-serif base style (pre-brand); 500 from the Brand Nat pack | OFL |
| Inter Tight 800 | `intertight-latin-800-normal.woff2` | Brand Nat pack: heavy caps titles (H10, C9) | OFL (`licenses/OFL-brand-nat-pack.txt`) |
| Anton, Yellowtail | `anton-*`, `yellowtail-*` | hook intros (`intros/INTROS.md`) | OFL |
| Kalam 400/700 | `kalam-latin-*-normal.woff2` | handwritten whiteboard text (marker explainers) | OFL, via Fontsource (jsdelivr), added 2026-12-01 |
| Milker | `personal-use-only/Milker.otf` | **not used**: personal-use licence; `setup.sh` skips it | personal use only |

Font roles live in `styles/brand-fonts.css`.

## Code (`vendor/`)

- `gsap.min.js`: GSAP for the HyperFrames timelines.

## Not in the library yet

- B-roll and screen recordings.
- A profile photo for a Follow card.
- Logos.

Add each one here when the user sends it.
