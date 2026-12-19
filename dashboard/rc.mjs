#!/usr/bin/env node
// rc.mjs: report a job's progress to Render Control from any script.
//   node rc.mjs start <job> --title "Reel 8" --stages "Cut,Render 4K,Finish" [--group "Young Money EP1"]
//   node rc.mjs stage <job> "<stage>" [pct] [message]      mark a stage running (optional % and note)
//   node rc.mjs note  <job> "<message>"
//   node rc.mjs done  <job>            node rc.mjs fail <job> "<why>"
//   node rc.mjs run   <job> "<stage>" [--duration <sec>] -- <command> [args…]
//       runs the command, reads its output for progress (HyperFrames @hf-progress, ffmpeg time=,
//       "n/m", "NN%") and reports it; a non-zero exit marks the job failed. Exit code is passed through.
import { appendFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "data");
mkdirSync(DATA, { recursive: true });
const emit = (e) => appendFileSync(join(DATA, "events.jsonl"), JSON.stringify({ ts: Date.now(), ...e }) + "\n");

const [cmd, job, ...rest] = process.argv.slice(2);
const usage = () => { console.error("Usage: rc.mjs start|stage|note|done|fail|run <job> …  (see the header of rc.mjs)"); process.exit(2); };
if (!cmd || !job) usage();
const flag = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };

switch (cmd) {
  case "start":
    emit({ job, title: flag("title") ?? job, group: flag("group"), stages: (flag("stages") ?? "").split(",").map((s) => s.trim()).filter(Boolean), status: "running" });
    break;
  case "stage": {
    const [stage, pct, ...msg] = rest;
    if (!stage) usage();
    const p = pct != null && pct !== "" && !Number.isNaN(Number(pct)) ? Number(pct) : undefined;
    emit({ job, stage, pct: p, msg: (p === undefined ? [pct, ...msg] : msg).filter(Boolean).join(" ") || undefined });
    break;
  }
  case "note": emit({ job, msg: rest.join(" ") }); break;
  case "done": emit({ job, status: "done" }); break;
  case "fail": emit({ job, status: "failed", msg: rest.join(" ") || "failed" }); break;
  case "run": {
    const sep = rest.indexOf("--");
    const stage = rest[0], duration = Number(flag("duration")) || null;
    if (!stage || sep < 0 || !rest[sep + 1]) usage();
    const [exe, ...args] = rest.slice(sep + 1);
    emit({ job, stage, pct: 0 });
    let last = 0, lastPct = -1;
    const parse = (text) => {
      let pct = null;
      const hf = [...text.matchAll(/@hf-progress (\{[^\n]*\})/g)].pop();
      if (hf) { try { pct = JSON.parse(hf[1]).pct; } catch { /* partial */ } }
      const t = [...text.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].pop();
      if (pct == null && t && duration) pct = Math.min(99, Math.round(((+t[1] * 3600 + +t[2] * 60 + +t[3]) / duration) * 100));
      const nm = [...text.matchAll(/\b(\d+)\s*\/\s*(\d+)\b/g)].pop();
      if (pct == null && nm && +nm[2] > 0 && +nm[1] <= +nm[2]) pct = Math.round((+nm[1] / +nm[2]) * 100);
      const pc = [...text.matchAll(/(\d{1,3})%/g)].pop();
      if (pct == null && pc && +pc[1] <= 100) pct = +pc[1];
      if (pct != null && pct !== lastPct && Date.now() - last > 1000) { emit({ job, stage, pct }); last = Date.now(); lastPct = pct; }
    };
    const child = spawn(exe, args, { stdio: ["inherit", "pipe", "pipe"], shell: process.platform === "win32" });
    child.stdout.on("data", (d) => { process.stdout.write(d); parse(String(d)); });
    child.stderr.on("data", (d) => { process.stderr.write(d); parse(String(d)); });
    child.on("error", (e) => { emit({ job, stage, status: "failed", msg: e.message }); process.exit(1); });
    child.on("close", (code) => {
      emit(code === 0 ? { job, stage, pct: 100, status: "stage-done" } : { job, stage, status: "failed", msg: `${exe} exited with code ${code}` });
      process.exit(code ?? 1);
    });
    break;
  }
  default: usage();
}
