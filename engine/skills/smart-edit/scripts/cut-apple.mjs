// Fast jump cut (the default cutter since 2026-12-12). Splits the EDL into N
// duration-balanced chunks rendered in parallel; each chunk seeks near its first
// segment, trims + concats, tone-maps ONCE (only for HLG/PQ sources), encodes
// with the Mac's hardware H.264 encoder, then the chunks are joined by stream copy.
// Same audio fades and edl.holdSec freeze as cut.mjs. The last segment's out is
// clamped to the source length (Deepgram's last word can run past the end).
// Usage: node cut-fast.mjs [edl.json] [out.mp4] [chunks|auto]
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn, spawnSync } from "node:child_process";

const [edlPath = "edl.json", outPath = "rough.mp4", nArg = "auto"] = process.argv.slice(2);
const TM = "zscale=t=linear:npl=320,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0:peak=3,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,";

function probe(path, entries) {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", entries, "-of", "csv=p=0", path], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffprobe failed on ${path}: ${r.stderr}`);
  return r.stdout.trim();
}

function loadEdl(path) {
  const edl = JSON.parse(readFileSync(path, "utf8"));
  if (!edl.source || !edl.output || !Array.isArray(edl.segments) || !edl.segments.length) {
    throw new Error("edl.json needs source, output {width,height,fps} and segments[]");
  }
  const srcLen = Number(probe(edl.source, "format=duration").split("\n").pop()) || Infinity;
  const segments = edl.segments.map((s, i, all) => (i === all.length - 1 ? { ...s, out: Math.min(s.out, srcLen - 0.02) } : s));
  const bad = segments.find((s) => !(s.out > s.in));
  if (bad) throw new Error(`Segment out must be after in: ${JSON.stringify(bad)}`);
  return { ...edl, segments };
}

const edl = loadEdl(edlPath);
const hdr = /arib-std-b67|smpte2084/.test(probe(edl.source, "stream=color_transfer"));
const { width, height, fps } = edl.output;
const fade = edl.audioFadeSec ?? 0.02;
const hold = edl.holdSec ?? 0;
const total = edl.segments.reduce((s, x) => s + x.out - x.in, 0);
// Auto: about one chunk per 45 s of cut, 1–6 chunks (the encoder saturates past ~6).
const N = Math.max(1, Math.min(nArg === "auto" ? Math.round(total / 45) || 1 : Number(nArg), 6, edl.segments.length));

const groups = edl.segments.reduce((acc, seg) => {
  const last = acc[acc.length - 1];
  const len = last.reduce((s, x) => s + x.out - x.in, 0);
  return last.length && len >= total / N && acc.length < N ? [...acc, [seg]] : [...acc.slice(0, -1), [...last, seg]];
}, [[]]);

function chunkArgs(segs, file, isLast) {
  const n = segs.length;
  const v = segs.map((s, k) => `[vs${k}]trim=${s.in}:${s.out},setpts=PTS-STARTPTS[v${k}]`);
  const a = segs.map((s, k) => `[as${k}]atrim=${s.in}:${s.out},asetpts=PTS-STARTPTS,afade=t=in:d=${fade},afade=t=out:st=${(s.out - s.in - fade).toFixed(3)}:d=${fade},apad=whole_dur=${(s.out - s.in).toFixed(3)}[a${k}]`);
  const split = [`[0:v]split=${n}${segs.map((_, k) => `[vs${k}]`).join("")}`, `[0:a]asplit=${n}${segs.map((_, k) => `[as${k}]`).join("")}`];
  const cat = `${segs.map((_, k) => `[v${k}][a${k}]`).join("")}concat=n=${n}:v=1:a=1[cv][ca0]`;
  const freeze = isLast && hold > 0 ? `,tpad=stop_mode=clone:stop_duration=${hold}` : "";
  const post = `[cv]${hdr ? TM : ""}scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=${fps}${freeze}[v]`;
  const apost = `[ca0]${isLast && hold > 0 ? `apad=pad_dur=${hold}` : "anull"}[ca]`;
  const fc = [...split, ...v, ...a, cat, post, apost].join(";");
  const ss = Math.max(0, segs[0].in - 1).toFixed(3);
  const to = (segs[n - 1].out + 1).toFixed(3);
  return ["-v", "error", "-y", "-hwaccel", "videotoolbox", "-ss", ss, "-to", to, "-copyts", "-i", edl.source,
    "-filter_complex", fc, "-map", "[v]", "-map", "[ca]",
    "-c:v", "h264_videotoolbox", "-b:v", width >= 2000 ? "45M" : "16M", "-maxrate", width >= 2000 ? "60M" : "24M",
    "-profile:v", "high", "-g", String(fps), "-tag:v", "avc1",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", file];
}

const run = (args) => new Promise((ok, bad) => {
  const p = spawn("ffmpeg", args, { stdio: ["ignore", "inherit", "inherit"] });
  p.on("close", (c) => (c === 0 ? ok() : bad(new Error(`ffmpeg exit ${c}`))));
});

const work = mkdtempSync(join(tmpdir(), "cutfast-"));
const t0 = Date.now();
try {
  const files = groups.map((_, i) => join(work, `chunk${i}.mp4`));
  await Promise.all(groups.map((g, i) => run(chunkArgs(g, files[i], i === groups.length - 1))));
  const list = join(work, "chunks.txt");
  writeFileSync(list, files.map((f) => `file '${f}'`).join("\n") + "\n");
  const joined = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", outPath], { stdio: "inherit" });
  if (joined.status !== 0) throw new Error("joining the chunks failed");
} finally {
  rmSync(work, { recursive: true, force: true });
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
process.stdout.write(`Wrote ${outPath}: ${edl.segments.length} segments, ${groups.length} chunks, ${(total + hold).toFixed(1)}s of video in ${secs}s${hdr ? " (HDR tone-mapped to SDR)" : ""}\n`);
