// Builds a jump-cut edit from edl.json: trims each segment, short audio fades
// at every boundary to avoid clicks, then concatenates into one vertical MP4.
// HDR sources (iPhone HLG/PQ) are tone-mapped to SDR BT.709: an HDR-tagged cut
// makes HyperFrames render in its HDR layered mode, where the video ignores
// layout resizes and the page's whites turn grey. This is a format conversion,
// not a colour grade.
// Optional edl.holdSec freezes the last frame (room tone padded with silence)
// so an outro card has room when the clip ends right on the final word.
// Usage: node cut.mjs [edl.json] [out.mp4]
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const edlPath = process.argv[2] ?? "edl.json";
const outPath = process.argv[3] ?? "rough.mp4";

function loadEdl(path) {
  const edl = JSON.parse(readFileSync(path, "utf8"));
  const bad = edl.segments.find((s) => !(s.out > s.in));
  if (bad) throw new Error(`Segment out must be after in: ${JSON.stringify(bad)}`);
  return edl;
}

const TONEMAP = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,";

function isHdr(path) {
  const run = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer", "-of", "csv=p=0", path], { encoding: "utf8" });
  if (run.status !== 0) throw new Error(`ffprobe failed on ${path}: ${run.stderr}`);
  return /arib-std-b67|smpte2084/.test(run.stdout);
}

function segmentFilters({ in: start, out: end }, i, { width, height, fps }, fade, hdr) {
  const len = (end - start).toFixed(3);
  const fadeOutAt = (end - start - fade).toFixed(3);
  return [
    `[0:v]trim=${start}:${end},setpts=PTS-STARTPTS,${hdr ? TONEMAP : ""}scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=${fps}[v${i}]`,
    `[0:a]atrim=${start}:${end},asetpts=PTS-STARTPTS,afade=t=in:d=${fade},afade=t=out:st=${fadeOutAt}:d=${fade},apad=whole_dur=${len}[a${i}]`,
  ];
}

function buildFilter(edl, hdr) {
  const parts = edl.segments.flatMap((s, i) => segmentFilters(s, i, edl.output, edl.audioFadeSec, hdr));
  const inputs = edl.segments.map((_, i) => `[v${i}][a${i}]`).join("");
  const hold = edl.holdSec ?? 0;
  const concat = `${inputs}concat=n=${edl.segments.length}:v=1:a=1${hold > 0 ? "[cv][ca]" : "[v][a]"}`;
  const pad = hold > 0 ? [`[cv]tpad=stop_mode=clone:stop_duration=${hold}[v]`, `[ca]apad=pad_dur=${hold}[a]`] : [];
  return [...parts, concat, ...pad].join(";");
}

const edl = loadEdl(edlPath);
const total = edl.segments.reduce((sum, s) => sum + (s.out - s.in), 0) + (edl.holdSec ?? 0);
const hdr = isHdr(edl.source);
const result = spawnSync(
  "ffmpeg",
  ["-v", "error", "-y", "-i", edl.source, "-filter_complex", buildFilter(edl, hdr),
    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
    "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-g", String(edl.output.fps), "-c:a", "aac", "-b:a", "192k",
    "-movflags", "+faststart", outPath],
  { stdio: "inherit" },
);
if (result.status !== 0) throw new Error(`ffmpeg failed with status ${result.status}`);
process.stdout.write(`Wrote ${outPath} (${edl.segments.length} segments, ${total.toFixed(1)}s${hdr ? ", HDR tone-mapped to SDR" : ""})\n`);
