// Measures a video's colour grade so it can be matched: per sampled frame and
// overall it reports luma percentiles (black point, mids, white point), average
// RGB in shadows / mids / highlights (split-toning) and saturation per hue
// family (how strongly reds, greens, blues are pushed).
// Usage: node grade-stats.mjs <video> [fps=2]
import { spawnSync } from "node:child_process";

const [video, fpsArg] = process.argv.slice(2);
if (!video) throw new Error("Usage: node grade-stats.mjs <video> [fps]");
const W = 96;
const H = 128;
const fps = Number(fpsArg ?? 2);

const run = spawnSync("ffmpeg", ["-v", "error", "-i", video, "-vf",
  `fps=${fps},scale=${W}:${H}:force_original_aspect_ratio=disable,format=rgb24`, "-f", "rawvideo", "-"],
  { maxBuffer: 1 << 30 });
if (run.status !== 0) throw new Error(`ffmpeg failed: ${run.stderr.toString().slice(-300)}`);
const buf = run.stdout;
const frameSize = W * H * 3;

const hsv = (r, g, b) => {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  const s = mx ? d / mx : 0;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s };
};
const family = (h) => (h < 20 || h >= 330 ? "red" : h < 50 ? "orange" : h < 75 ? "yellow" : h < 165 ? "green" : h < 200 ? "cyan" : h < 260 ? "blue" : "magenta");

function stats(pixels) {
  const lum = pixels.map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b).sort((a, b) => a - b);
  const pct = (p) => Math.round(lum[Math.floor((lum.length - 1) * p)]);
  const bands = { shadows: [0, 0, 0, 0], mids: [0, 0, 0, 0], highs: [0, 0, 0, 0] };
  const sat = {};
  for (const [r, g, b] of pixels) {
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const band = y < 70 ? "shadows" : y < 180 ? "mids" : "highs";
    bands[band] = [bands[band][0] + r, bands[band][1] + g, bands[band][2] + b, bands[band][3] + 1];
    const { h, s } = hsv(r, g, b);
    if (s > 0.15) {
      const f = family(h);
      sat[f] = sat[f] ? { n: sat[f].n + 1, s: sat[f].s + s } : { n: 1, s };
    }
  }
  const avg = ([r, g, b, n]) => (n ? [r / n, g / n, b / n].map(Math.round) : null);
  const coloured = Object.values(sat).reduce((a, x) => a + x.n, 0);
  return {
    luma: { p1: pct(0.01), p25: pct(0.25), p50: pct(0.5), p75: pct(0.75), p99: pct(0.99) },
    rgb: { shadows: avg(bands.shadows), mids: avg(bands.mids), highs: avg(bands.highs) },
    hues: Object.fromEntries(Object.entries(sat).sort((a, b) => b[1].n - a[1].n)
      .map(([k, v]) => [k, `${Math.round((v.n / pixels.length) * 100)}% of px, sat ${v.s / v.n > 0 ? (v.s / v.n).toFixed(2) : 0}`])),
    colouredShare: `${Math.round((coloured / pixels.length) * 100)}%`,
  };
}

const frames = [];
for (let off = 0; off + frameSize <= buf.length; off += frameSize) {
  const px = [];
  for (let i = off; i < off + frameSize; i += 3) px.push([buf[i], buf[i + 1], buf[i + 2]]);
  frames.push(px);
}
frames.forEach((px, i) => {
  const s = stats(px);
  process.stdout.write(`t=${(i / fps).toFixed(1)} luma ${JSON.stringify(s.luma)} sh${JSON.stringify(s.rgb.shadows)} mid${JSON.stringify(s.rgb.mids)} hi${JSON.stringify(s.rgb.highs)}\n`);
});
process.stdout.write(`\nOVERALL ${JSON.stringify(stats(frames.flat()), null, 1)}\n`);
