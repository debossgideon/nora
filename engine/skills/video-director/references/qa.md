# Final QA (every delivery)

Run on `final.mp4`, not on snapshots: the renderer can differ from snaps.

## File
- [ ] `ffprobe`: 2160×3840 (reels) or the agreed size, 30 fps, H.264 + AAC, SDR BT.709.
- [ ] Duration = storyboard length (± 0.5 s); outro has its hold.
- [ ] `render.log` has no "HDR layered" line.
- [ ] `final-preview.mp4` < 30 MB (re-encode 720p `-b:v 1150k` if not).

## Picture
- [ ] Contact sheet of `final.mp4` (e.g. 1 frame / 2 s): no text on the face or
      mouth, nothing outside the safe zone, no overlapping graphics.
- [ ] Every caption matches the audio (names, Pidgin lines, numbers checked).
- [ ] No colour grade unless asked.
- [ ] Handle is @pamtechmedia (or what the user chose).

## Cut
- [ ] `verify-cut.mjs`: equal word counts, ≥ ~98 % match (≥ 92 % in crowd noise
      after checking each "missing" word sits inside a kept segment).
- [ ] `retention-check.mjs` ≥ 80/100 with no FAIL (hook in frame 0, no stretch > 7 s without a change, CTA present); the chosen caption preset reads cleanly on the contact sheet (no words touching, nothing over the mouth)
- [ ] No pause > 0.25 s (unless pre-edited footage).

## Sound
- [ ] earshot timeline: cues within 40 ms, ≥ 6 dB over bed.
- [ ] −14 LUFS integrated, ≤ −1.5 dBTP, no clipping.
- [ ] Every new sound has a source + licence row.

## Hand-off
- [ ] Preview sent, final path given, two post captions pasted + saved.
- [ ] Judgment calls listed (upscaled, hedged figure, unclear word, placeholder).
- [ ] Any new lesson written back (smart-edit or video-director "Routing lessons").
