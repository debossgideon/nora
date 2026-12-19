> **Off by default (user rule, 2026-10-23):** don't apply any grade unless the
> user asks for one on that video. The sound-mix recipe below still applies.

# Colour grades and sound mixes

Measure a reference first, then match it:
`node SKILL_DIR/scripts/grade-stats.mjs <video> [fps]` prints luma percentiles
(black point p1, mids p50, white point p99), average RGB in shadows / mids /
highlights (shows split-toning) and saturation per hue family. Run it on the
reference, on the raw footage, and on the graded result, and compare.

Apply a grade with FFmpeg, either in the rough cut or on a finished render:
```bash
G=$(cat SKILL_DIR/grades/city-pop.ffmpeg)
ffmpeg -i rough.mp4 -vf "$G" -c:a copy rough-graded.mp4
```
(If the HyperFrames composition already applies a CSS `filter` to the video,
remove it when using an FFmpeg grade. Don't stack both.)

---

## "city-pop" (from training video 4, 2026-10-21)

Reference: @iamgrant_pictures, a 21 s cinematic montage of Abuja (glass towers,
a red convertible Mustang, a man in a red jacket, red "SPIDER-MAN" title) over
Spider-Man film dialogue + music. The user liked its **colour grading and
sound**. Frames: `grades/city-pop-frames/reference-grid.jpg`, audio:
`reference-spectrogram.png`, test on the user's footage:
`before-after-IMG_8715.jpg` (pairs: before | after).

### The look (measured)

| Trait | Measurement | Meaning |
|---|---|---|
| True blacks | luma p1 = 1–5 | shadows not lifted or faded |
| Soft whites | p99 ≈ 225–249, often ~225 | highlights rolled off, skies keep detail |
| Rich mids | p50 ≈ 100, p25→p75 = 44→181 | slightly dark, contrasty |
| Cool highlights | highs RGB ≈ 195/209/216 | crisp blue-white skies and glass |
| Selective colour | red sat 0.63 (highest), blue 0.52, greens only 5% of px and pulled to olive | "Marvel palette": red + blue pop, green recedes |
| Warm skin / earth | orange 16% of px, sat 0.49 | natural, warm skin |

Shot choice does half the work: hard sunlight, deep blue sky, red props
(car, jacket, title) and low or high angles on architecture.

### The filter (`grades/city-pop.ffmpeg`)

1. `curves`: black point to 0 with a slight shadow dip, mids −3%, whites
   rolled off to 94%.
2. `colorbalance`: highlights cooler (R −0.04, B +0.05), shadows a touch
   warm (R +0.02), with luminance preserved.
3. `huesaturation`: reds +0.14, magentas −0.18, blues/cyans +0.18, greens
   −0.40 and shifted 12° toward yellow (olive).
4. `eq`: overall saturation +3%.

**Lesson from testing on IMG_8715:** the first version (reds +0.30, no
magenta cut) turned skin orange-red and the pink ceiling neon. On faces, keep
the red boost ≤ +0.15 and pull magenta down. In indoor footage without sky or
glass the blue push does nothing, so this grade suits outdoor and city
footage best. On IMG_8715 it gives deeper blacks (p1 7 → 3), cooler softer
highlights and a calmer ceiling.

### The sound

- **One continuous music bed** (~96 BPM) under everything. No silences,
  no music drop-outs.
- **Dialogue laid on top** (here, film dialogue as voice-over), centred,
  intelligible over the bed. The bed dips only ~3–4 dB under the voice, not a
  hard duck.
- **Heavily compressed, very even:** integrated −14 LUFS, loudness range only
  3.2 LU, short-term RMS stays −12 to −20 dB the whole time.
- **Moderate stereo width:** the side channel sits ~10–12 dB under the mid
  (voice centred, music wide).
- **Cuts on the beat:** 7 of 12 cuts land within ±60 ms of a strong beat. The
  rest follow dialogue phrases. Shots last ~1.6–1.9 s (≈3 beats).
- Tiny white subtitles (≈2% of frame height) carry the dialogue: low-key,
  cinematic, not social-style captions.

### Recreating the mix with FFmpeg

```bash
# voice = the talking-head audio, bed = a licensed / royalty-free track
ffmpeg -i voice.wav -i bed.mp3 -filter_complex "
 [1:a]volume=-16dB,highpass=f=40[bed];
 [bed][0:a]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300:makeup=1[ducked];
 [0:a]acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3000:t=q:w=1:g=2[vox];
 [vox][ducked]amix=inputs=2:normalize=0,acompressor=threshold=-14dB:ratio=2,loudnorm=I=-14:TP=-1.5:LRA=4" mix.wav
```
Then cut the edit on the bed's beats where the story allows. Get the beat grid
from the bed's onsets (see the tempo snippet in training notes: high-pass →
RMS envelope → autocorrelation).
