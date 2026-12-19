# Sound: which tool, when

Six skills touch audio. One owner per job; earshot checks all of them.

## Decision tree

1. **Talking-head reel built with smart-edit / brand-nat-styles**
   - SFX: smart-edit's **Mixkit kit** (`library/sfx/mixkit/`), cues written by
     `build-composition.mjs`, mixed with
     `node ~/.claude/skills/smart-edit/scripts/mix-sfx.mjs output-raw.mp4 sfx-cues.json mixed.mp4 sfx -21`.
   - Music (only if the user asked or approved it in the storyboard):
     `scripts/mix-music.mjs … -18` (Rising Pulse or their track; offsets in `LIBRARY.md`).
   - Missing a sound the kit doesn't have (a cash register, crowd cheer…):
     find a real recording with **openverse-sfx**
     (`~/.claude/skills/openverse-sfx/scripts/search.sh "<words>" cc0`), pick the
     best candidate with `earshot rank "<what it sounds like>" <folder>`, add it to the
     library with a `LIBRARY.md` row, then use it.
   - Verify with earshot (below).

2. **Live-action clip with no voice edit, needs foley / realistic SFX**
   (action clip, product B-roll, a vlog moment): **foley**. It finds cues,
   fetches CC0 from Openverse, places them and loops with earshot until every
   cue is within 40 ms. Final loudness is set later in the edit.

3. **Code-made film** (HyperFrames / Remotion: launch, promo, explainer,
   motion graphic, logo sting) that needs a premium soundtrack:
   **real-sound** (licensed music edit at bar lines, real foley/SFX,
   ambience, deterministic mixer, critique, master, credits, mux).
   Its `{{PY}}` interpreter is earshot's venv:
   `~/.local/share/uv/tools/earshot/bin/python`.

4. **Inside a HyperFrames project, quick asset**: `media-use resolve --type sfx`
   (no account) to drop a sound in; `--type bgm` needs the HeyGen CLI, so prefer
   the library or real-sound for music. Mixing what is already placed
   (fades, ducking, EQ, limiter) → **hyperframes-audio**.

5. **Music-driven video** (music-to-video): the track is the soundtrack; only
   add SFX if the user asks.

`earshot sfx` / `earshot forge` make **code-synthesized** sounds. The user asked
for real recordings (2026-10-24), so use them only as a last resort and say so.

## Licences

- Prefer CC0 (no credit) and Mixkit (free commercial, no credit).
- Anything CC BY: keep the attribution line in `captions.md` and the work dir's
  `credits.md`.
- Openverse doesn't guarantee licence accuracy: for paid client work, open each
  sound's source page before delivery and say so in the hand-off.
- Never use a sound without a recorded source.

## Earshot checks (run on every final mix)

```bash
earshot timeline final.mp4 --cues "<t1,t2,...>" --out check/timeline.json
```

Pass when: each cue's heard onset is within 40 ms of its frame and ≥ 6 dB over
the bed; integrated loudness ≈ −14 LUFS (reels); true peak ≤ −1.5 dBTP; no
clipping. Voice must stay on top: SFX hits sit ~12 dB under the voice. Quote the
numbers in the hand-off; don't describe audio as "sounds good" without them.
