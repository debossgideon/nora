# Skill map

Every installed video skill: what it takes, what it makes, what it needs, and
where it overlaps. Update when a skill is added or its scope changes.

## Talking-head editing (live footage of a person)

| Skill | In → Out | Needs | Notes / overlap |
|---|---|---|---|
| **smart-edit** | raw selfie clip → finished 4K reel in the house "warm-serif" style | ffmpeg, node, HyperFrames, Deepgram key, `library/` | **Owns the house style** and its lessons. Scripts: tighten, cut, verify-cut, build-composition, fx, layouts, intro, mix-sfx, mix-music, finish. Sub-guides: `intros/`, `layouts/`, `fx/EFFECTS.md` (governs motion), `styles/night-glass/`, `styles/kallaway-pack/` (K1–K4 reference styles + gallery), `grades/` (off by default). |
| **brand-nat-styles** | clip + style codes (H/C/L/X/M/S/G/V/PM) → edit in those styles; "show me the styles" opens the picker | same as smart-edit | Picks the *look*; smart-edit's pipeline builds it. PM codes = the user's house styles. Its "cut false starts" and 1080p defaults are overridden by house rules. |
| **embedded-captions** | talking-head clip → same clip + captions (35 styles, `anchor` default, behind-subject) | local transcription + matting | Captions only, no cut. Don't combine with smart-edit captions on the same video. Split multi-shot footage first. |
| **talking-head-recut** | talking-head / podcast / interview → clip + timed overlay cards (titles, lower-thirds, callouts, quotes, PiP) on 16:9 / 9:16 / 4:5 | HyperFrames | Clip plays untouched: good for long-form/podcasts and client footage that's already cut. For the user's own reels, smart-edit's layouts usually fit better. |

## Code-made video (HyperFrames: HTML → MP4)

| Skill | Use for |
|---|---|
| **hyperframes** | Mandatory entry for fresh code-made video; resumes project state, routes to the workflow below. |
| **product-launch-video** | Product / SaaS / app promo from a URL, script or brief; site tours. |
| **faceless-explainer** | Explainer from text, no footage; visuals invented per scene. |
| **motion-graphics** | Short (< 30 s) unnarrated motion unit: kinetic type, logo sting, stat, chart, map, lower-third, transparent overlay. |
| **general-video** | Longer / multi-scene custom builds, montages, sizzles, footage remixes. |
| **music-to-video** | Track-driven lyric video, beat-cut promo or slideshow video. |
| **slideshow** | Navigable deck (not MP4). Confirm before building. |
| **pr-to-video** | GitHub PR → change explainer. |
| **figma** | Bring Figma frames / brand / animation into a composition. |
| **hyperframes-core** | Composition contract, timing attributes, editing recipes. |
| **hyperframes-cli** | init, lint/check, snapshot, preview, render (local/cloud), transcribe, tts, remove-background, beats. |
| **hyperframes-animation** | Motion rules, scene blueprints, transitions. |
| **hyperframes-creative** | Palettes, type, narration, beat planning, brand decisions. |
| **hyperframes-keyframes** | Punch-ins, zooms, Ken Burns, camera moves, GSAP/CSS keyframes. |
| **hyperframes-registry** | ~400 ready blocks (glitch, grain, charts, terminal, map, confetti…). Search before hand-building. |
| **hyperframes-studio** | Working live with the user in Studio; timeline layout + safe zones. |
| **hyperframes-audio** | Mixing audio already placed in a composition (fades, ducking, EQ, limiter, buses). |
| **media-use** | Resolve BGM / SFX / images / icons / logos / voice / LUTs into local files; TTS, transcription, background removal, media ops. `--type sfx` needs no account; `--type bgm` needs HeyGen CLI. |
| **remotion-to-hyperframes** | Port a Remotion project (explicit ask only). |

## Remotion (React video)

| Skill | Use for |
|---|---|
| **remotion** (remotion-best-practices) + `remotion:*` plugin skills (create, captions, render, multimedia, studio, maps, saas…) | Only when the user names Remotion or the project already uses it. |

## Sound

| Skill | In → Out | Notes |
|---|---|---|
| **earshot** (CLI + skill) | any audio/video → measurements: describe, rank, find, compare, timeline/sync, loudness, critique | The "ears". Required before any claim about how audio sounds. Models in `~/.cache/earshot`. Its `sfx`/`forge` bank is synthesized: last resort only. |
| **foley** | video → `<name>-sfx.mp4` with CC0 Openverse SFX placed within 40 ms, plus `foley/report.md` | Live-action SFX pass. Leaves loudness for the final edit. |
| **real-sound** | code-made film → full soundtrack from real licensed recordings (music edit, SFX, ambience), QA, critique, master, credits, mux | Heavy, multi-agent; for launch films / promos / explainers. `{{PY}}` = `~/.local/share/uv/tools/earshot/bin/python`. |
| **openverse-sfx** | search words → list of Openverse/Freesound sounds with licence + attribution | Quick lookup tool (instructions in Chinese; `scripts/search.sh <words> [licence]`). |

## Writing

| Skill | Use for |
|---|---|
| **petersmart-voice** | Scripts, captions, hooks in Peter Smart's (#mediaigwe) voice. |
| **stop-slop** | Final pass on any caption / script prose. |

## Publishing

- **reel-publisher**: export finals → 1080p social copies → GitHub release hosting (`gh`) →
  Buffer connector scheduling → verify. Needs the Buffer connector and `gh auth login`.

## Tools on this Mac (checked 2026-11-18)

node 24, ffmpeg/ffprobe 9 (`~/.local/bin`), HyperFrames CLI 0.8 (`npx hyperframes`),
earshot (`~/.local/bin/earshot`, models fetched), uv, Deepgram key at
`~/.config/deepgram/key` (never print it).
Added 2026-12-04: DeepFilterNet venv at `smart-edit/library/vendor/dfnet` (voice isolation),
`gh` signed in as the user (reel hosting), Buffer connector (posting).
