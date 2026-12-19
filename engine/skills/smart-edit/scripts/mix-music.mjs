// Lays a music bed under a mixed video (voice + SFX) and normalizes to -14 LUFS.
// The bed is loudness-matched to the voice, dropped bedDb under it, dips a
// further ~3-4 dB while someone speaks (sidechain, not a hard duck), fades in
// over 0.4 s and out over the last 1.5 s. A track shorter than the video loops.
// Usage: node mix-music.mjs <video.mp4> <track> <out.mp4> [fromSec] [bedDb]
// fromSec: where in the track to start (skip a quiet intro); bedDb default -18.
import { spawnSync } from "node:child_process";

const [video, track, out, fromArg, bedArg] = process.argv.slice(2);
if (!video || !track || !out) throw new Error("Usage: node mix-music.mjs <video> <track> <out.mp4> [fromSec] [bedDb]");
const FROM = Number(fromArg ?? 0);
const BED_DB = Number(bedArg ?? -18);
const FADE_IN = 0.4;
const FADE_OUT = 1.5;

function duration(path) {
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], { encoding: "utf8" });
  const secs = Number(probe.stdout.trim());
  if (probe.status !== 0 || !Number.isFinite(secs)) throw new Error(`Could not read the duration of ${path}`);
  return secs;
}

const len = duration(video);
const graph = [
  "[0:a]asplit=2[vox][key]",
  `[1:a]atrim=start=${FROM},asetpts=PTS-STARTPTS,atrim=end=${len},loudnorm=I=-14:TP=-1.5:LRA=11,volume=${BED_DB}dB,`
    + `highpass=f=40,afade=t=in:d=${FADE_IN},afade=t=out:st=${Math.max(0, len - FADE_OUT)}:d=${FADE_OUT}[bed]`,
  "[bed][key]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[ducked]",
  "[vox][ducked]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=7[a]",
].join(";");

const run = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", video, "-stream_loop", "-1", "-i", track,
  "-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-t", String(len),
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
if (run.status !== 0) throw new Error(`ffmpeg music mix failed with status ${run.status}`);
process.stdout.write(`Laid ${track} (from ${FROM}s, ${BED_DB} dB bed) under ${video} -> ${out}\n`);
