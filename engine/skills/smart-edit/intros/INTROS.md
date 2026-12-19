# Hook intros (the first ~2 seconds)

Learned 2026-10-21 from an @aslaniedits portfolio reel (7 raw → edited hook
intros). Frames: `intros/aslani-frames/` — `heroes1.jpg` + `heroes2.jpg` (all 7
finished intros), `scripts-build.jpg` + `anims.jpg` (how they animate in),
`zoom-leg.jpg` (text behind the head).

The intro turns the opening sentence (the hook) into a designed title card
built around the speaker. It lasts as long as the hook line (~2 s), then hands
off to the normal caption style.

## The anatomy (every one of the 7 follows it)

1. **Hero word.** The single most important word of the hook gets 3–5× the
   size of everything else: SCRIPTS, BOMB, SELL, MISTAKE/LIFE, LEG, GYMS,
   FASTER. It is the noun or payoff, never a filler word.
2. **Support words in small type around it.** The rest of the sentence sits in
   small type (~1/5 of the hero's size), split around the hero, e.g. "Make ·
   better" above, "with this formula" below; "Let's · go · For" spread across the
   top of "LEG". You read top → bottom in spoken order.
3. **A second accent word in a contrasting script face**, overlapping the hero:
   "*Day*" in red brush script over "LEG", "*California*" in white script over
   "GYMS", "*Looking*" in script on a yellow pill. Hero = heavy/condensed sans,
   accent = script. Never two heavy faces.
4. **One accent colour taken from the scene**: deep red on a white studio,
   neon yellow glow in a dark warm night shot, cyan on white, red + cream in a
   teal gym. Hero is in the accent colour or cream/white; support text is
   neutral (black on light, white on dark).
5. **Placement around the subject, never over the face.** The type stack sits
   in the head-room above the speaker, or over the torso when the speaker is
   framed wide. The speaker is often **pushed back** (scaled to ~55–70%) on an
   extended clean background to make that room ("sell", "Scripts").
6. **Depth (best version):** the hero word sits *behind* the speaker's head:
   the head cuts across "LEG". Needs a subject matte (see Tooling).
7. **Supporting visuals that prove the claim** (optional): a stack of tilted,
   rounded-corner thumbnail cards that slide in beside the speaker (results /
   examples / gym photos), a numbered list of icon tiles (1 Calorie deficit ·
   2 High protein · 3 Daily steps), small doodles (? marks, + sparkles,
   brackets around "Faster", diamond bullets).
8. *(Not used: colour grading is off by user rule, 2026-10-23.)* **The grade changes with the intro.** Edited versions are always more
   cinematic than raw: flat gray → teal/cyan + warm skin (gym), dim → glowing
   amber with a strong vignette (night), plain white → bright white with soft
   radial shading (studio). The intro is where the look "switches on".

## Animation recipe (timing at 30 fps)

| t | What happens |
|---|---|
| 0.00 | **Transition hit.** One of: a 1–2 frame negative/inverted flash ("sell"); a fast motion-blurred push-in on the speaker ("Scripts"); a light-leak/streak sweep. Lands on a beat of the music. |
| 0.03–0.25 | Support words fade/slide in small (quick stagger, ~0.05 s apart). Small accent bars/streaks fly across ("sell": red dashes). |
| 0.25–0.55 | **Hero word lands**: from heavy blur + glow (red bloom, pixel/glitch blocks around it) to sharp, *or* scales 1.3 → 1.0 with a slight overshoot. The glow fades out in ~0.3 s. |
| 0.4–0.8 | Accent script word writes on (mask/stroke reveal) or pops; doodles pop with `back.out`. |
| 0.6–1.2 | Proof cards slide in from the side one by one (0.1 s stagger), with a slight tilt and soft drop shadow. |
| hold | Everything holds still and readable for the rest of the hook line (≥1 s). Tiny idle motion only (sparkle twinkle). |
| exit | Hard cut, or everything fades in 0.15 s as the first caption appears. |

## Type kit (closest free fonts)

- Heavy hero sans: **Inter 800/900**, or **Anton** / **Bebas Neue** for the
  tall condensed look (LEG, GYMS, mistake).
- Script accent: **Pacifico**, **Yellowtail** or a brush face like **Kaushan
  Script**. (warm-serif style uses Instrument Serif italic instead.)
- Support text: Inter 600, tight tracking.

## Tooling: what we can do with the current stack

| Element | How |
|---|---|
| Hero/support/script type, stagger, blur-in, glow, pop, write-on | HyperFrames + GSAP (`filter: blur()` + `text-shadow` glow tweened to 0) |
| Negative flash | 1–2 frame overlay with `mix-blend-mode: difference` on a white div |
| Push-back with extended background | Scale `#video-wrap` to ~0.6 over a background that matches the set: a solid colour/gradient for a studio wall, a blurred copy of the frame for busy rooms |
| Grade switch | CSS `filter` on the video (contrast, saturate, sepia, hue-rotate) + radial vignette div, tweened on at t=0 |
| Text behind the head | Subject matte from `embedded-captions` (`scripts/matte.cjs` / `prepare.sh`), then a 3-layer stack: video → hero word → matted subject → front text |
| Proof cards / icon tiles | Need the user's images (screenshots, B-roll stills, results). Ask for them. |

## Applying it to the user's footage

For a selfie-framed talking head (like IMG_8715: face fills the frame, pink
ceiling above), the head-room above the face is the type zone. Hero word goes
there, ideally behind the top of the head (matte). Pull a strong one-word
payoff from the hook ("AGAINST", "ROOTING"). Keep the intro to the length of
the hook sentence, then hand off to warm-serif captions.

## How to build it (implemented 2026-10-21, first used on IMG_8715 v3)

`scripts/intro.mjs` (imported by `build-composition.mjs`) builds it from an
`"intro"` block in `overlays.json` — when present it replaces `hookTitle`, and
captions are hidden for its window:

```json
"intro": {
  "start": 0, "end": 4.3, "matte": "subject.webm",
  "top": ["In a very weird way,", "everybody's"],
  "hero": "ROOTING", "accent": "for you",
  "handoff": "to <span class=\"kw\">succeed.</span>",
  "handoffAt": 3.2, "heroSpokenAt": 2.48
}
```

1. Cut out the speaker for the intro window only (fast: ~25 s for 4.6 s):
   ```bash
   ffmpeg -i rough.mp4 -t 4.6 -c:v libx264 -crf 16 -g 30 -an intro/head.mp4
   npx hyperframes remove-background intro/head.mp4 -o public/subject.webm --quality best
   ```
   Check it over green before using it (hands and the background near the
   head can leak).
2. Copy `library/fonts/anton-*.woff2` + `yellowtail-*.woff2` into `public/fonts/` (`library/setup.sh` does it).
   The intro CSS is at the bottom of `styles/warm-serif/style.css`.
3. Snapshot at ~0.05, 0.7, 1.4, 2.5 and the end. Check that the head covers only
   part of 1–2 letters (move `.intro-hero` top) and that the accent never touches
   the face (move `.intro-accent`).

Layer order: video → `#intro-hero` → `#subject-wrap` (cut-out; gets the same
punch-in zooms) → support / accent / hand-off / flash.
Colours for IMG_8715: deep plum `#5c0d45` hero + `#3a0b2c` support on the pink
ceiling (cream text washed out there); accent in warm-serif yellow.
