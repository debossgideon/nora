#!/usr/bin/env node
// make-social.mjs <export-dir> [maxMB=95]
// For every *-4K.mp4 in <export-dir>, writes social/<name>-1080.mp4 sized under maxMB,
// because Metricool refuses files over ~600 MB and Google Drive shows a virus-scan page
// above ~100 MB. Uses NVIDIA NVENC when present, otherwise libx264.
import { execFileSync } from "node:child_process";
import { readdirSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const [dir, maxArg] = process.argv.slice(2);
if (!dir) { console.error("usage: make-social.mjs <export-dir> [maxMB]"); process.exit(1); }
const maxMB = Number(maxArg ?? 95);
const AUDIO_KBPS = 192;
const out = join(dir, "social");
mkdirSync(out, { recursive: true });

const probe = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
const hasNvenc = (() => { try { return execFileSync("ffmpeg", ["-hide_banner", "-encoders"]).toString().includes("h264_nvenc"); } catch { return false; } })();

function videoKbps(seconds) {
  const budget = (maxMB * 0.95 * 8 * 1024) / seconds - AUDIO_KBPS; // 5% headroom for container overhead
  return Math.max(2500, Math.min(8000, Math.floor(budget)));
}

for (const f of readdirSync(dir).filter((n) => /-4K\.mp4$/i.test(n))) {
  const src = join(dir, f);
  const dst = join(out, basename(f).replace(/-4K\.mp4$/i, "-1080.mp4"));
  if (existsSync(dst) && statSync(dst).size < maxMB * 1048576) { console.log(`skip ${basename(dst)}`); continue; }
  const kbps = videoKbps(probe(src));
  const enc = hasNvenc ? ["-c:v", "h264_nvenc"] : ["-c:v", "libx264", "-preset", "medium"];
  execFileSync("ffmpeg", ["-v", "error", "-y", ...(hasNvenc ? ["-hwaccel", "cuda"] : []), "-i", src,
    "-vf", "scale=1080:1920", ...enc, "-b:v", `${kbps}k`, "-maxrate", `${Math.round(kbps * 1.25)}k`, "-bufsize", `${kbps * 2}k`,
    "-c:a", "aac", "-b:a", `${AUDIO_KBPS}k`, "-movflags", "+faststart", dst], { stdio: "inherit" });
  const mb = statSync(dst).size / 1048576;
  console.log(`${basename(dst)}  ${mb.toFixed(1)} MB  ${kbps} kb/s${mb > maxMB ? "  OVER LIMIT" : ""}`);
}
