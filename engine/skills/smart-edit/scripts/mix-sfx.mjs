// Mixes SFX cues under a rendered video's audio and normalizes to -14 LUFS.
// Each cue plays its sfx/<kind>.wav at time t with gain (dB) relative to BASE_DB
// (UI sounds sit ~15-20 dB under the voice after loudnorm adds ~+9 dB).
// Usage: node mix-sfx.mjs <video.mp4> <sfx-cues.json> <out.mp4> [sfxDir] [baseDb]
// baseDb: -26 suits the synth kit alone; library/setup.sh's merged sfx/ (Mixkit) sits right at -21.
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const [video, cuesPath, out, sfxDir = "sfx", baseArg] = process.argv.slice(2);
const BASE_DB = Number(baseArg ?? -26);
if (!video || !cuesPath || !out) throw new Error("Usage: node mix-sfx.mjs <video> <cues.json> <out.mp4> [sfxDir]");

// Kinds a kit may lack (the synth kit from make-sfx.sh) map to the nearest one.
const FALLBACK = { sweep: "whoosh", popup: "pop", check: "tick", message: "pop", typing: "tick", chime: "shimmer", thud: "drop" };
const resolve = (kind) => {
  if (existsSync(`${sfxDir}/${kind}.wav`)) return kind;
  const alt = FALLBACK[kind];
  if (alt && existsSync(`${sfxDir}/${alt}.wav`)) return alt;
  throw new Error(`No ${sfxDir}/${kind}.wav and no fallback for it`);
};
const cues = JSON.parse(readFileSync(cuesPath, "utf8"))
  .filter((c) => c.t >= 0)
  .map((c) => ({ ...c, kind: resolve(c.kind) }))
  .sort((a, b) => a.t - b.t);
const kinds = [...new Set(cues.map((c) => c.kind))];

const inputs = ["-i", video, ...kinds.flatMap((k) => ["-i", `${sfxDir}/${k}.wav`])];
const splits = kinds.map((k, i) => {
  const n = cues.filter((c) => c.kind === k).length;
  return `[${i + 1}:a]asplit=${n}${Array.from({ length: n }, (_, j) => `[${k}${j}]`).join("")}`;
});
const counters = Object.fromEntries(kinds.map((k) => [k, 0]));
const delayed = cues.map((c, i) => {
  const j = counters[c.kind]++;
  const ms = Math.round(c.t * 1000);
  return `[${c.kind}${j}]adelay=${ms}:all=1,volume=${BASE_DB + (c.gain ?? 0)}dB[s${i}]`;
});
const bus = `${cues.map((_, i) => `[s${i}]`).join("")}amix=inputs=${cues.length}:normalize=0:dropout_transition=0[sfx]`;
const master = "[0:a][sfx]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=7[a]";
const graph = [...splits, ...delayed, bus, master].join(";");

const run = spawnSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", graph,
  "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
if (run.status !== 0) throw new Error(`ffmpeg mix failed with status ${run.status}`);
process.stdout.write(`Mixed ${cues.length} SFX cues (${kinds.join(", ")}) into ${out}\n`);
