// Story + pacing check for an edit plan, run BEFORE the render (2026-12-12).
// Reads edl.json + overlays.json in the work dir and scores the plan against the
// retention rules in STORY.md: hook lands in the first second, something changes on
// screen every few seconds, payoff beats spread through the video, a re-hook before
// the mid-video drop, and a specific CTA in the last fifth. Exit 1 if any FAIL.
// Usage: node retention-check.mjs [edl.json] [overlays.json]
import { readFileSync } from "node:fs";

const [edlPath = "edl.json", ovPath = "overlays.json"] = process.argv.slice(2);
const readJson = (p) => {
  try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { throw new Error(`Cannot read ${p}: ${e.message}`); }
};
const edl = readJson(edlPath);
const ov = readJson(ovPath);

const TIME_KEYS = new Set(["at", "from", "start", "sendAt", "fillAt", "shrinkAt"]);
const SKIP_KEYS = new Set(["transcript", "corrections", "keywords"]);

// Every timed graphic event anywhere in overlays.json (sections, fx, layouts, emphasis …).
function graphicTimes(node, key = "") {
  if (SKIP_KEYS.has(key) || node == null) return [];
  if (Array.isArray(node)) return node.flatMap((n) => graphicTimes(n, key));
  if (typeof node === "object") return Object.entries(node).flatMap(([k, v]) => (TIME_KEYS.has(k) && typeof v === "number" ? [v] : graphicTimes(v, k)));
  return [];
}

const lens = edl.segments.map((s) => s.out - s.in);
const cuts = lens.slice(0, -1).reduce((acc, l) => [...acc, (acc[acc.length - 1] ?? 0) + l], []);
const duration = lens.reduce((a, b) => a + b, 0) + (edl.holdSec ?? 0);
const graphics = graphicTimes(ov).filter((t) => t >= 0 && t <= duration);
const events = [...new Set([0, ...cuts, ...graphics].map((t) => Math.round(t * 10) / 10))].sort((a, b) => a - b);

const gaps = [...events, duration].slice(1).map((t, i) => ({ from: events[i], len: t - events[i] }));
const longest = gaps.reduce((m, g) => (g.len > m.len ? g : m), { from: 0, len: 0 });
const slow = gaps.filter((g) => g.len > 4);
const emphasis = ov.emphasis ?? [];
const sections = ov.sections ?? [];
const payoffs = [...emphasis.map((e) => e.from), ...sections.map((s) => s.at)];
const hookStart = ov.hookTitle?.start ?? (ov.intro ? 0 : Infinity);
const hookWords = ov.hookTitle ? `${ov.hookTitle.plain ?? ""} ${ov.hookTitle.accent ?? ""}`.trim().split(/\s+/).length : 0;
const ctaTimes = [ov.commentCard?.at, ov.outro?.at].filter((t) => typeof t === "number");
const ctaAt = ctaTimes.length ? Math.max(...ctaTimes) : null;
const third = (a, b) => payoffs.some((t) => t >= duration * a && t < duration * b);
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;

const checks = [
  ["Hook graphic in the first 0.5 s", hookStart <= 0.5, "FAIL", `hook starts ${Number.isFinite(hookStart) ? fmt(hookStart) : "never"}`],
  ["Hook title ≤ 5 words", hookWords > 0 && hookWords <= 5, "WARN", `${hookWords} words`],
  ["No stretch over 7 s without a cut or graphic", longest.len <= 7, "FAIL", `longest ${longest.len.toFixed(1)} s at ${fmt(longest.from)}`],
  ["Stretches over 4 s without change ≤ 15%", slow.length <= Math.max(1, gaps.length * 0.15), "WARN", `${slow.length} of ${gaps.length}: ${slow.slice(0, 5).map((g) => fmt(g.from)).join(", ")}`],
  ["Visual change every ≤ 3 s on average", duration / events.length <= 3, "WARN", `${(duration / events.length).toFixed(1)} s average`],
  ["Payoff beat in each third (start / middle / end)", third(0, 1 / 3) && third(1 / 3, 2 / 3) && third(2 / 3, 1.01), "WARN", `${payoffs.length} emphasis/section beats`],
  ["Re-hook between 25% and 45% (mid-video drop)", payoffs.some((t) => t >= duration * 0.25 && t <= duration * 0.45), "WARN", "add an emphasis line, section title or open-loop card there"],
  ["About 1 emphasis per 15–30 s", emphasis.length >= Math.floor(duration / 30) && emphasis.length <= Math.ceil(duration / 12), "WARN", `${emphasis.length} for ${duration.toFixed(0)} s`],
  ["A CTA (comment card or outro) present", ctaAt != null, "FAIL", ctaAt != null ? `last CTA at ${fmt(ctaAt)}` : "no commentCard or outro"],
  ["Last CTA in the final 20%", ctaAt != null && ctaAt >= duration * 0.8, "WARN", ctaAt != null ? `CTA at ${fmt(ctaAt)} of ${fmt(duration)}` : "no commentCard or outro"],
  ["Outro hold ≥ 1.2 s", (edl.holdSec ?? 0) >= 1.2 || !ov.outro, "WARN", `holdSec ${edl.holdSec ?? 0}`],
];

const rows = checks.map(([name, ok, level, detail]) => ({ name, status: ok ? "PASS" : level, detail }));
const score = Math.round(100 * rows.reduce((s, r) => s + (r.status === "PASS" ? 1 : r.status === "WARN" ? 0.5 : 0), 0) / rows.length);
process.stdout.write(`Retention check · ${fmt(duration)} · ${events.length} visual events · ${cuts.length} cuts · ${graphics.length} graphic beats\n`);
rows.forEach((r) => process.stdout.write(`${r.status.padEnd(4)}  ${r.name} — ${r.detail}\n`));
process.stdout.write(`Score ${score}/100 (aim ≥ 80 before rendering)\n`);
process.exitCode = rows.some((r) => r.status === "FAIL") ? 1 : 0;
