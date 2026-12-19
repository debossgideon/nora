// Jobs: merged from two sources.
// 1. data/events.jsonl, written by rc.mjs (any script can report: job, stage, pct, status, message).
// 2. Watched reel folders (config.watch): the smart-edit pipeline's files tell each reel's stage, and
//    render.log's "@hf-progress" lines give the live render percentage. No change to the pipeline needed.
// While a job runs, every system sample is charged to it (energy in Wh, CPU/GPU averages and peaks).
// When it finishes, one report line goes to data/reports.jsonl.
import { readFileSync, existsSync, statSync, readdirSync, appendFileSync, openSync, readSync, closeSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";

export const REEL_STAGES = ["Cut", "Clean voice", "Captions", "Render 4K", "Sound", "Finish"];

const mtime = (p) => { try { return statSync(p).mtimeMs; } catch { return 0; } };
function tail(path, bytes = 6000) {
  try {
    const size = statSync(path).size, fd = openSync(path, "r"), len = Math.min(bytes, size), buf = Buffer.alloc(len);
    readSync(fd, buf, 0, len, size - len); closeSync(fd); return buf.toString("utf8");
  } catch { return ""; }
}

// One reel folder -> job state, from which files exist and how fresh they are.
function reelJob(dir, group) {
  const f = (n) => join(dir, n);
  const log = f("render.log"), final = f("final.mp4");
  const tLog = mtime(log), tFinal = mtime(final), now = Date.now();
  const has = (n) => existsSync(f(n));
  if (!has("edl.json") && !has("rough-clean.mp4")) return null;
  let current, pct = null, status;
  const done = tFinal > 0 && tFinal >= tLog;
  const live = now - Math.max(tLog, mtime(f("output-raw.mp4")), mtime(f("mixed.mp4")), mtime(f("mixed-music.mp4")), tFinal) < 25000;
  if (done && !(live && !has("final-preview.mp4"))) { status = "done"; current = REEL_STAGES.length; }
  else if (live) {
    status = "running";
    if (has("mixed-music.mp4") || (has("final.mp4") && !done)) current = 5;
    else if (has("output-raw.mp4") && now - tLog > 3000 && /encode|Render complete|100%/.test(tail(log, 800))) current = 4;
    else {
      current = 3;
      const m = [...tail(log).matchAll(/@hf-progress (\{[^\n]*\})/g)].pop();
      if (m) { try { pct = JSON.parse(m[1]).pct; } catch { /* partial line */ } }
    }
  } else {
    status = "queued";
    current = has("overlays.json") ? 3 : has("mix.wav") ? 2 : has("rough-clean.mp4") ? 1 : 0;
  }
  const stages = REEL_STAGES.map((name, i) => ({ name, status: i < current ? "done" : i === current && status === "running" ? "running" : "pending", pct: i === current ? pct : null }));
  return { id: `${group}/${basename(dir)}`, title: `${group} · ${basename(dir)}`, group, stages, status, stage: REEL_STAGES[Math.min(current, REEL_STAGES.length - 1)], pct, finishedAt: done ? tFinal : null, source: "watch" };
}

export function createJobs(config, dataDir) {
  const eventsPath = join(dataDir, "events.jsonl"), reportsPath = join(dataDir, "reports.jsonl");
  if (!existsSync(eventsPath)) writeFileSync(eventsPath, "");
  if (!existsSync(reportsPath)) writeFileSync(reportsPath, "");
  const acct = new Map();              // job id -> accumulators while running
  const reported = new Set(readFileSync(reportsPath, "utf8").split("\n").filter(Boolean).map((l) => { try { const r = JSON.parse(l); return `${r.id}@${r.finishedAt}`; } catch { return ""; } }));
  let events = { offset: 0, jobs: new Map() };

  // rc.mjs events: {ts, job, title?, stages?, stage?, pct?, status?, msg?}
  function readEvents() {
    const size = mtime(eventsPath) ? statSync(eventsPath).size : 0;
    if (size < events.offset) events = { offset: 0, jobs: new Map() };
    if (size === events.offset) return;
    const fd = openSync(eventsPath, "r"), buf = Buffer.alloc(size - events.offset);
    readSync(fd, buf, 0, buf.length, events.offset); closeSync(fd);
    const text = buf.toString("utf8"), cut = text.lastIndexOf("\n") + 1;
    events.offset += Buffer.byteLength(text.slice(0, cut));
    for (const line of text.slice(0, cut).split("\n").filter(Boolean)) {
      let e; try { e = JSON.parse(line); } catch { continue; }
      const j = events.jobs.get(e.job) ?? { id: e.job, title: e.title ?? e.job, group: e.group ?? "Jobs", stages: [], status: "queued", source: "rc", log: [] };
      if (e.title) j.title = e.title;
      if (e.stages) j.stages = e.stages.map((name) => ({ name, status: "pending", pct: null }));
      if (e.stage) {
        let i = j.stages.findIndex((s) => s.name === e.stage);
        if (i < 0) { j.stages.push({ name: e.stage, status: "pending", pct: null }); i = j.stages.length - 1; }
        j.stages.forEach((s, k) => { if (k < i && s.status !== "failed") s.status = "done"; });
        j.stages[i].status = e.status === "failed" ? "failed" : e.status === "stage-done" ? "done" : "running";
        if (e.pct != null) j.stages[i].pct = e.pct;
        j.stage = e.stage; j.pct = e.pct ?? j.pct;
      }
      if (e.status === "running" || e.stage) j.status = e.status === "failed" ? "failed" : "running";
      if (e.status === "done") { j.status = "done"; j.stages.forEach((s) => { if (s.status !== "failed") s.status = "done"; }); j.finishedAt = e.ts; }
      if (e.status === "failed") { j.status = "failed"; j.finishedAt = e.ts; }
      if (e.msg) j.log = [...j.log.slice(-19), { ts: e.ts, msg: e.msg }];
      j.updatedAt = e.ts;
      events.jobs.set(e.job, j);
    }
  }

  function watched() {
    const out = [];
    for (const w of config.watch) {
      let dirs = [];
      try { dirs = readdirSync(w.root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(w.root, d.name)); } catch { continue; }
      for (const d of dirs) {
        if (Date.now() - mtime(d) > config.watchMaxAgeHours * 3600e3 && Date.now() - mtime(join(d, "render.log")) > config.watchMaxAgeHours * 3600e3) continue;
        const j = reelJob(d, w.group ?? basename(w.root));
        if (j) out.push(j);
      }
    }
    return out;
  }

  // ETA from the progress rate of the running stage
  const rate = new Map();
  function eta(j) {
    if (j.status !== "running" || j.pct == null) return null;
    const r = rate.get(j.id + j.stage) ?? { t0: Date.now(), p0: j.pct };
    rate.set(j.id + j.stage, r);
    const dp = j.pct - r.p0, dt = (Date.now() - r.t0) / 1000;
    return dp > 1 && dt > 5 ? Math.round(((100 - j.pct) * dt) / dp) : null;
  }

  function charge(jobs, s) {
    const running = jobs.filter((j) => j.status === "running");
    for (const j of running) {
      const a = acct.get(j.id) ?? { start: Date.now(), last: Date.now(), wh: 0, n: 0, cpu: 0, gpu: 0, cpuPeak: 0, gpuPeak: 0, wPeak: 0, stageStart: {}, stageTimes: {} };
      const dt = (s.t - a.last) / 3600e3;
      a.wh += (s.power.total / running.length) * Math.max(0, Math.min(dt, 5 / 3600));
      a.last = s.t; a.n++; a.cpu += s.cpu.total; a.gpu += s.gpu?.util ?? 0;
      a.cpuPeak = Math.max(a.cpuPeak, s.cpu.total); a.gpuPeak = Math.max(a.gpuPeak, s.gpu?.util ?? 0); a.wPeak = Math.max(a.wPeak, s.power.total);
      if (!a.stageStart[j.stage]) a.stageStart[j.stage] = s.t;
      a.stageTimes[j.stage] = Math.round((s.t - a.stageStart[j.stage]) / 1000);
      acct.set(j.id, a);
    }
    for (const j of jobs) {
      const a = acct.get(j.id);
      if (a) j.live = { seconds: Math.round((Date.now() - a.start) / 1000), wh: +a.wh.toFixed(2), cpuAvg: Math.round(a.cpu / a.n), gpuAvg: Math.round(a.gpu / a.n) };
      if ((j.status === "done" || j.status === "failed") && a) {
        const key = `${j.id}@${j.finishedAt}`;
        if (!reported.has(key)) {
          reported.add(key);
          const r = { id: j.id, title: j.title, group: j.group, status: j.status, finishedAt: j.finishedAt, seconds: Math.round((a.last - a.start) / 1000), wh: +a.wh.toFixed(2), cost: +(a.wh / 1000 * config.tariffPerKWh).toFixed(2), currency: config.currency, cpuAvg: Math.round(a.cpu / a.n), cpuPeak: a.cpuPeak, gpuAvg: Math.round(a.gpu / a.n), gpuPeak: a.gpuPeak, wattsPeak: a.wPeak, stageSeconds: a.stageTimes };
          appendFileSync(reportsPath, JSON.stringify(r) + "\n");
        }
        acct.delete(j.id);
      }
    }
  }

  return {
    snapshot(sample) {
      readEvents();
      const jobs = [...watched(), ...events.jobs.values()];
      jobs.forEach((j) => { j.eta = eta(j); });
      charge(jobs, sample);
      const order = { running: 0, failed: 1, queued: 2, done: 3 };
      return jobs.sort((a, b) => order[a.status] - order[b.status] || (b.finishedAt ?? 0) - (a.finishedAt ?? 0) || a.title.localeCompare(b.title, undefined, { numeric: true }));
    },
    reports() {
      return readFileSync(reportsPath, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean).reverse();
    },
  };
}
