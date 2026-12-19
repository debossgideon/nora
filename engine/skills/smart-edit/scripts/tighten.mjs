// Builds an edl.json that keeps every spoken word in original order and only
// removes dead space. Pauses are measured from the audio (ffmpeg silencedetect),
// and each one is shortened to PAD on both sides. The transcript only sets where
// speech starts and ends: its word times run early, so it can't veto cuts.
// Verify afterwards with verify-cut.mjs (re-transcribe + word diff).
// Usage: node tighten.mjs <source video> <transcript.json> [edl.json] [minPauseSec] [noiseDb] [padSec] [prefilter]
// prefilter: ffmpeg audio filters run before silencedetect for noisy rooms or
// outdoors, e.g. "denoise" = highpass=f=150,lowpass=f=4000,afftdn=nf=-30.
// noiseDb "words": for loud venues (trade shows, streets) where crowd noise sits
// at voice level and silencedetect finds nothing, pauses come from the gaps
// between transcript words instead. Only trust this with Deepgram timings.
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const [source, transcriptPath, outPath = "edl.json", minPauseArg, noiseArg, padArg, filterArg] = process.argv.slice(2);
if (!source || !transcriptPath) {
  throw new Error("Usage: node tighten.mjs <source video> <transcript.json> [edl.json] [minPauseSec] [noiseDb] [padSec]");
}
const MIN_PAUSE = Number(minPauseArg ?? 0.35);
const NOISE_DB = noiseArg === "words" ? "words" : Number(noiseArg ?? -35);
const PAD = Number(padArg ?? 0.12);
const PRESETS = { denoise: "highpass=f=150,lowpass=f=4000,afftdn=nf=-30" };
const PREFILTER = filterArg ? `${PRESETS[filterArg] ?? filterArg},` : "";
const r2 = (t) => Math.round(t * 100) / 100;

function detectSilences(path) {
  const run = spawnSync("ffmpeg", ["-hide_banner", "-i", path, "-vn", "-af",
    `${PREFILTER}silencedetect=noise=${NOISE_DB}dB:d=${MIN_PAUSE}`, "-f", "null", "-"], { encoding: "utf8" });
  if (run.status !== 0) throw new Error(`silencedetect failed: ${run.stderr.slice(-400)}`);
  const starts = [...run.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...run.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  return starts.map((s, i) => ({ start: s, end: ends[i] ?? Infinity }));
}

const words = JSON.parse(readFileSync(transcriptPath, "utf8"));
if (!Array.isArray(words) || !words.length) throw new Error(`No words in ${transcriptPath}`);

function wordGaps(list) {
  return list.slice(1)
    .map((w, i) => ({ start: list[i].end, end: w.start }))
    .filter((g) => g.end - g.start >= MIN_PAUSE);
}
const speechStart = words[0].start;
const speechEnd = words[words.length - 1].end;

const cuts = (noiseArg === "words" ? wordGaps(words) : detectSilences(source))
  .map((s) => ({ a: Math.max(s.start, speechStart) + PAD, b: Math.min(s.end, speechEnd) - PAD }))
  .filter((c) => c.b - c.a > 0.05);

const bounds = [r2(Math.max(0, speechStart - PAD)), ...cuts.flatMap((c) => [r2(c.a), r2(c.b)]), r2(speechEnd + PAD)];
const rawSegments = bounds
  .reduce((acc, t, i) => (i % 2 ? [...acc, { beat: "speech", in: bounds[i - 1], out: t }] : acc), [])
  .filter((s) => s.out > s.in);

// Pieces shorter than MIN_SEG are word tails split off by a brief dip. Cutting
// around them makes an audible stutter, so bridge them into the neighbour
// across the smaller gap instead.
const MIN_SEG = 0.25;
const len = (s) => s.out - s.in;
function mergeShort(segs) {
  const i = segs.findIndex((s) => len(s) < MIN_SEG);
  if (i < 0 || segs.length < 2) return segs;
  const gapPrev = i > 0 ? segs[i].in - segs[i - 1].out : Infinity;
  const gapNext = i < segs.length - 1 ? segs[i + 1].in - segs[i].out : Infinity;
  const [a, b] = gapPrev <= gapNext ? [i - 1, i] : [i, i + 1];
  const merged = { ...segs[a], out: segs[b].out };
  return mergeShort([...segs.slice(0, a), merged, ...segs.slice(b + 1)]);
}
const segments = mergeShort(rawSegments);

const edl = { source, output: { width: 2160, height: 3840, fps: 30 }, audioFadeSec: 0.02, segments };
writeFileSync(outPath, JSON.stringify(edl, null, 2) + "\n");
const kept = segments.reduce((s, x) => s + (x.out - x.in), 0);
process.stdout.write(`Wrote ${outPath}: ${segments.length} segments, ${kept.toFixed(1)}s kept, ${cuts.length} pauses trimmed (>${MIN_PAUSE}s at ${NOISE_DB}dB)\n`);
