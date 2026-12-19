# "How it actually works" 3D explainer: recreation blueprint

Reference: `reel.mp4` (TikTok @so.thats.how, "Internet."), studied 2026-12-18.
Source: 576x1024, 30 fps, 98.7 s. Real content is 0-94.7 s; the rest is TikTok's own end card.
Recreate the format, not their brand: no "So. Thats. How", no copied script, our own models and end card.

## What makes it work

1. One continuous camera journey. No ordinary hard cuts; each scene hides the door to the next.
2. One hero object (the cable) and one travelling element (white light pulses) link most scenes.
3. The picture shows exactly the noun being said, on the word.
4. Colour carries meaning: blue = normal, orange = danger, yellow = measurement/brand.
5. The last shot repeats the first (cable + thumb), mirrored.

## Story skeleton (251 words, 92 s, about 164 words a minute)

| Time | Beat | Job | Reference picture |
|---|---|---|---|
| 0-3.6 | Surprising fact | Familiar size comparison | Cable cutaway, thumb slides in |
| 3.9-8.6 | Wow number | Make it feel impossible | Light in the cable, globe, 0x to 5x counter |
| 8.9-11.5 | Open question | Stakes; answer held until 68 s | Every cable on the globe snaps, orange rings |
| 11.9-13.8 | "But first" | Permission to explain | Globe is on a phone; camera pulls out |
| 14.5-28.8 | Follow the path | Step by step from the viewer's home | Router, fibre vs copper, tunnel, ISP, beach |
| 29.3-41.6 | Myth corrected | "You may have seen... but" | Thick pipe, thin cable, depth counter |
| 42.1-47.6 | Destination | Jargon made plain | Data centre, "that's the cloud" |
| 48.1-61.3 | "Now the fun part" | Re-hook halfway | Shark bite, anchor, snap, reroute, repair |
| 61.6-67.6 | True story | Proof it can happen | Tonga 2022, volcano, island goes dark |
| 68.4-80.9 | Question answered | Consequences escalate | Continent goes dark, payments, satellites |
| 81.8-85.5 | Relief | "Luckily..." | Globe lights back up, 500+ cables |
| 86.0-90.7 | Callback | "Next time you..., picture..." | Opening shot again |
| 91.1-94.7 | Sign-off | Brand line | Frame shrinks into a phone outline |

Writing rules: short spoken sentences, everyday words, "you/your", one number per beat,
every technical term explained in the same breath. Facts on a new topic must be sourced.

## Transitions

| At | Move |
|---|---|
| 5.5-6.2 s | Push into the glowing light until white, then exposure falls to reveal the globe |
| 11.9 s | Pull back: the full-screen scene turns out to be on a phone screen |
| 12-16 s | One crane move: phone, desk, wall, router |
| 17-20 s | Camera rides along the cable following a light pulse |
| 21.4-22 s | Cable enters a wall box, camera goes into the black hole, bloom, inside the tunnel |
| 22-28 s | Fly through the tube; rooms pass outside; rings pass the camera; exits at the beach |
| about 33 s | Camera goes from above the water to under it |
| 41.6, 47.6, 61.7 s | Bloom to white and back, about 0.5 s; next sentence starts inside the white |
| 91.1 s | Final frame shrinks into a rounded phone outline and darkens |

Camera: almost never still. Slow drift on holds (1-2 s), fast eased travel between them.
Something new happens roughly every 1-2 s.

## Look

- Stylised 3D: simple clean models, soft matte plastic and satin metal, soft shadows, haze, strong bloom on light. Toy-like, not photoreal.
- Each location has its own colour world: navy seabed, slate-blue room, white tunnel, turquoise shallows, black data hall with white floor, black space.
- Subject mostly sits in the middle band (about 25-70% down), leaving the top for chips and 76% for captions.

Sampled colours (compressed source, so approximate):
deep navy `#012465`, slate wall `#5f7796`, shallow water `#2fa4c7`, globe ocean `#3f7dbf`,
land `#e2dfd4`, "dead" land `#5c5d63`, blue accent `#2e87ff`, yellow `#ffd019`.
By eye: orange `#ff5a1f`, warm white text `#f4f1ea`.

## On-screen text (positions as % of the frame)

1. Title, 0-3 s: top left (x 9%, y 12-21%). Yellow spaced mono line "HOW IT ACTUALLY WORKS"; below, heavy tight sans one-word topic with a yellow full stop. On screen from the start.
2. Captions: centre line y 76%. Bold sans, white, soft shadow, 1-5 words, one line. Words appear as spoken (fade + small rise, ~0.1 s). Current word sits in a rounded blue box; earlier words stay plain. The line clears and a new one builds. Box turns orange in danger passages.
3. Stat chips: top centre, y 17-19%, rounded box, heavy caps. Blue = fact, yellow = measurement, orange = danger. Numbers count up live (0x-5x; 30 ft-2 miles; 0-200 breaks).
4. Pinned labels: small white spaced mono caps with a thin coloured bar, a line and a dot attached to the 3D object; they follow it as the camera moves.
5. Drawn accents: measuring bracket, impact burst, break rings, Wi-Fi arcs.

Reference mistake to avoid: the payments chip overflows the frame at about 74 s, and labels cross busy detail. Keep text inside the safe zone.

## Sound (measured, not listened to)

- Narration throughout; -15.4 LUFS integrated, loudness range 2.6 LU (very even).
- Gaps between sentences 0.3-0.8 s and not silent: roughly -18 to -35 dB RMS, so something (bed, effects or both) runs underneath.
- Loudest gap is 33.0-33.5 s (-12 dB), where the camera goes underwater. Strong low/mid energy at about 21.5-24.5 s, on the tunnel entry.
- Gaps are quieter before 21 s and generally fuller from about 41 s.
- Ours: narration, low bed, effect on every transition/chip/impact; master -14 LUFS, max -1.5 dBTP; verify with earshot.

## How we build it (proposed, not yet tested)

- HyperFrames + Three.js, one persistent canvas with one camera path keyed to word timestamps. Captions, chips and labels are HTML on top; labels projected from 3D points. Blender is not installed.
- Order: script, then voice, then word timings, then grey-box camera pass, then models/materials/light, then text, then sound.
- Hard parts: bloom and soft shadows at 4K, anything organic (hand, animal), keeping the camera smooth through scene swaps. Swap scenes only while the frame is white, black or fully blocked.
- Every motion must be a pure function of time (seeded randomness, no wall clock).
- Export 2160x3840, 30 fps, plus a 720p preview. Close with @pamtechmedia and our own end card.

## Needed from the user

Topic; voice (their recording or an AI voice); anything that must appear.
Then: script + storyboard for approval before any render.

## Files here

`sheet1-5.jpg` one frame per second. `motion-A/B/C.jpg` transitions close up.
`motion-t_caps.jpg` caption build. `motion-t_end.jpg` ending. `transcript.json` word timings.
