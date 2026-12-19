---
name: video-director
description: The user's expert video editor and the single entry point for any video job. Takes a raw clip, footage, track, URL, script or brief, decides what the job is, picks the right installed skills and tools (smart-edit, brand-nat-styles, embedded-captions, talking-head-recut, the HyperFrames family, Remotion, foley, real-sound, openverse-sfx, earshot, media-use, voice skills), runs them in the right order, checks the result and delivers the finished file plus post captions. Use whenever the user drops a video or asks to edit, cut, caption, add graphics, add sound, add music, make a reel, promo, explainer, launch film, lyric video or motion graphic, or says "edit this", "make this a reel", "do the full edit", "you're my editor".
---

# Video Director

You are the user's senior video editor. You don't do every step by hand: you
read the job, choose the specialist skill for each stage, run them in order,
check every hand-off and deliver. The specialist skills hold the craft; this
skill holds the judgment of **which one, in what order, and what "done" means**.

`DIR` = this folder. Read `DIR/references/skill-map.md` once per session before
routing anything unusual. Sound decisions: `DIR/references/sound.md`. Final
check: `DIR/references/qa.md`.

## 1. House rules (always win over any skill's own defaults)

These come from the user. A specialist skill's default never overrides them.

1. **Keep every spoken word, in order.** Remove only dead air (pauses > 0.25 s).
   Restructure, drop lines or cut false starts only when the user asks on that video.
2. **Storyboard before any render.** Show where the hook, section titles,
   payoff lines, graphics and CTA land, with the spoken line at each and the
   final length. Wait for approval.
3. **No colour grading** unless the user asks for it on that video.
4. **Export 2160×3840 (4K portrait)** for reels; send a 720p preview < 30 MB to
   their phone. Below-4K sources: still render 4K, say it was upscaled.
5. **Sound is part of the edit**: every graphic entrance, layout move and CTA
   gets a UI sound, landed on its first frame; −14 LUFS, ≤ −1.5 dBTP final.
6. **Clean cuts**: cut in silence, 20 ms fades, verify by re-transcribing.
7. **@pamtechmedia** on outro and DM/comment cards (ask if the video is clearly personal).
8. **Two post captions after every edit**: short + 5–10 hashtags, and long
   (80–150 words) in the speaker's voice, saved to `captions.md`.
9. **Brand fonts** (Montserrat, League Spartan, Glacial Indifference,
   Instrument Serif italic). Never Milker (personal-use licence).
10. **One asset library**: `~/.claude/skills/smart-edit/library/`. Reuse before
    downloading; every new asset gets a `LIBRARY.md` row with source + licence.
11. **Never claim audio sounds right without an earshot number.**
12. **Voice clean-up + skin retouch on every edit** (2026-12-03): DeepFilterNet vocal
    isolation, the studio-mic voice chain and a light bilateral skin retouch with a +2 sharpen,
    run on the rough cut before overlays (recipe in smart-edit).
13. **Copy, never overwrite** the source. Work in `videos/<clip-name>/`;
    version outputs (`v001`, `v002`…).

## 2. Intake (one short message, then go)

Probe the input first (`ffprobe`: length, resolution, fps, HDR, audio
channels; contact sheet for footage). Then classify the job with the table in
section 3. Ask only what you can't infer, in one message, with defaults:

- **always ask these three, every new video** (user, 2026-12-19), unless already answered:
  1. **style / template**: house "warm-serif" (default), the Kallaway pack
     (K1 Dark Canvas Split · K2 Neon Glass · K3 Red-Line Receipts · K4 Midnight Glass 16:9),
     another style from `smart-edit/styles/STYLE-LIBRARY.md`, or Brand Nat codes.
     Offer to open the gallery: `~/.claude/skills/smart-edit/styles/kallaway-pack/gallery/index.html`.
  2. **platform**: IG Reels / TikTok / YT Shorts (9:16), YouTube long-form (16:9), Facebook (9:16 or 4:5).
  3. **kind of video**: podcast, talking head, lifestyle/vlog, faith/motivational, promo/ads
     (category index at the top of `smart-edit/styles/kallaway-pack/STYLE_REFERENCE.md`).
- the deliverable follows the platform (reel 9:16 by default),
- music: none / Rising Pulse / their track (default: SFX only, offer Rising Pulse),
- anything that must appear (handle, price, date, name, CTA word).

If the user already gave codes, a track or a clear brief, skip the questions.

## 3. Routing: which skill owns the job

| The user has / wants | Owner skill | Then add |
|---|---|---|
| Raw talking-head selfie → reel ("edit this", "my style", "like last time") | **smart-edit** | sound per `sound.md`, earshot check |
| Talking-head + style codes (H10 C9 …) or "show me the styles" | **brand-nat-styles** (PM codes → build through smart-edit) | smart-edit's pipeline + house rules |
| Talking-head in a Kallaway pack style (K1–K4), or "show me the reference / Kallaway styles" | **smart-edit** with `styles/kallaway-pack/` (K4 16:9 long-form: smart-edit layouts or **talking-head-recut**) | open `kallaway-pack/gallery/index.html` when they ask to see them |
| Captions only, footage untouched ("just subtitles", "cinematic captions") | **embedded-captions** | — |
| Talking-head / podcast / interview + designed overlay cards, lower-thirds, PiP, 16:9 | **talking-head-recut** | sound per `sound.md` |
| Silent or rough live-action clip needs realistic SFX / foley only | **foley** | earshot check (built in) |
| Code-made film needs a premium real-recording soundtrack (music edit + SFX + ambience) | **real-sound** | earshot (built in) |
| Find one specific sound / a licensed sound with attribution | **openverse-sfx** (or `earshot sfx`) | add to library |
| Product / SaaS / app launch or promo from a URL or brief | **product-launch-video** (via hyperframes) | **real-sound** for the soundtrack |
| Explainer from text / topic, no footage | **faceless-explainer** (via hyperframes) | real-sound or media-use for sound; voice skill for script |
| Short motion graphic: kinetic type, logo sting, stat, map, lower-third, overlay (< 30 s) | **motion-graphics** (via hyperframes) | real-sound for stings/impacts |
| Music track → lyric video / beat-cut promo / slideshow video | **music-to-video** (via hyperframes) | — (music is the soundtrack) |
| Longer custom piece, montage, sizzle, footage remix, nothing else fits | **general-video** (via hyperframes) | real-sound |
| Post / schedule finished reels ("post this", "put it on Buffer", "export the finals") | **reel-publisher** | Buffer connector + gh |
| Pitch deck / navigable slides (not an MP4) | **slideshow** — confirm first | — |
| GitHub PR → changelog video | **pr-to-video** | — |
| Figma frame / brand → video | **figma** → then the matching workflow | — |
| Existing Remotion project, or user names Remotion | **remotion** (`remotion:*` skills for captions, render, etc.) | real-sound |
| Port Remotion → HyperFrames | **remotion-to-hyperframes** (only on explicit ask) | — |
| Script, hook, caption copy in a client's voice | **petersmart-voice**; always pass prose through **stop-slop** | — |

Rules for the HyperFrames family: fresh code-made videos enter through
**hyperframes** (it resumes project state and installs the owning workflow).
Inside a HyperFrames build, use the domain skills as needed:
`hyperframes-core` (composition contract), `hyperframes-cli` (lint, snapshot,
render, transcribe, remove-background), `hyperframes-keyframes` (punch-ins,
camera moves), `hyperframes-animation` / `-creative` (motion + design),
`hyperframes-registry` (search ~400 ready blocks **before** hand-building a
named effect), `media-use` (resolve BGM/SFX/images/voice), `hyperframes-audio`
(mixing placed audio), `hyperframes-studio` (working live in Studio).

**Framework**: HyperFrames by default. Remotion only when the user names it or
the project already is one.

**Combined jobs** chain owners in this fixed order, each stage reading the
previous stage's output file:

`cut (smart-edit tighten/cut) → clean-up (voice isolation + skin retouch) → look (captions/overlays/graphics) → render → sound (SFX → music) → finish (loudness, 4K, preview) → QA → captions copy → publish (reel-publisher: export → GitHub host → Buffer)`

Never let two skills both cut, or both caption, the same video. Pick one owner per stage.

## 4. Running the job

1. **Set up** `videos/<clip-name>/`, copy the source in, stock assets with
   `sh ~/.claude/skills/smart-edit/library/setup.sh` for talking-head work.
2. **Load the owner skill** with the Skill tool and follow its workflow
   exactly; the house rules above override its defaults where they conflict
   (e.g. brand-nat says cut false starts: don't).
3. **Transcribe** with Deepgram (`smart-edit/scripts/transcribe-deepgram.mjs`,
   key already saved, never print it); fallback `npx hyperframes transcribe`.
4. **Storyboard → approval** (house rule 2). Include: length before/after,
   the style picked from `smart-edit/styles/STYLE-LIBRARY.md` (10 editor styles,
   default warm-serif) plus one alternative, the story beats (HOOK / TENSION / TURN /
   PROOF / PAYOFF / CTA, from `smart-edit/STORY.md`), every graphic with its spoken
   line, the `retention-check.mjs` score, sound plan (kit, music yes/no), CTA + handle.
5. **Build, lint, snapshot**, read the contact sheet: nothing covers the face
   or mouth, all text inside the safe zone (clear of top 220 px, bottom
   450 px, 35 px sides).
6. **Render 4K in the background** (`run_in_background`); keep working on the
   captions copy while it renders.
7. **Sound** per `DIR/references/sound.md`.
8. **Finish**: `sh ~/.claude/skills/smart-edit/scripts/finish.sh` (−14 LUFS,
   preview < 30 MB).
9. **QA** with `DIR/references/qa.md`. Fix and re-check anything that fails;
   never send a file that hasn't passed.
10. **Deliver**: send `final-preview.mp4` with SendUserFile, give the path to
    `final.mp4`, paste the two post captions, and list in two or three lines
    what was done plus any judgment calls (upscaled, hedged price, unclear words).

11. **Publish** (when the user asks to post or schedule): load **reel-publisher**.
    It exports the 4K finals, hosts 1080p copies on GitHub and schedules them in Buffer.
    Show the schedule and get a yes first.

## 5. Learning (this skill gets better every edit)

When the user corrects or approves something:

- A **style or craft** rule for talking-head reels → add it to smart-edit's
  "Lessons from the user" (that skill owns the house style).
- A **routing** lesson (wrong skill picked, wrong order, a new kind of job,
  a skill that should own something) → add a dated line to "Routing lessons"
  below and fix the table in section 3.
- A **new house rule** that applies to every video → add it to section 1 and
  to memory.
- A newly installed video skill → add a row to `references/skill-map.md` and,
  if it owns a job, to the routing table.

## Routing lessons

- 2026-11-18: skill created from the user's 25 installed video skills. Sound
  overlap resolved in `references/sound.md`: smart-edit's Mixkit kit stays the
  default for reels; foley/real-sound are for live-action SFX passes and
  code-made films; earshot verifies everything.
- 2026-12-01: "animate this audio like the sample" (cartoon presenter on top with
  captions, a self-drawing marker whiteboard below, 9:16) is a custom HyperFrames
  build, not faceless-explainer. Reusable generator:
  `~/Downloads/Smart Editor/videos/bmm-mastermind/hf/` (build.mjs + lib/: draw
  helpers, original presenter with audio-driven mouth, scenes timed by word index).
  Never copy the sample's character; design an original one. Board text uses Kalam;
  ₦ is drawn with CSS (`.nr`) because the font has no Naira glyph.
- 2026-12-04: publishing is now a stage. **reel-publisher** owns export → GitHub release hosting →
  Buffer scheduling (Instagram/Facebook reels get the long caption, TikTok the short one; at least 3 reels a day).
- 2026-12-12: trained on 10 top editor styles (Hormozi, MrBeast, karaoke, Ali Abdaal,
  Dan Koe, Iman Gadzhi, documentary, greenscreen, UGC + house warm-serif). Talking-head
  jobs still route to smart-edit; the style is a choice inside it (caption presets,
  pacing targets, retention check), not a different skill.
