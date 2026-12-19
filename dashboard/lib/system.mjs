// System sampler: CPU (total + per core), RAM, disk, GPU (nvidia-smi), power, and the media engines running.
// CPU package power comes from LibreHardwareMonitor's web server when it runs (http://localhost:8085);
// otherwise it is estimated from load (idle + load x turbo budget) and flagged as an estimate.
import os from "node:os";
import { statfs } from "node:fs/promises";
import { execFile } from "node:child_process";

const run = (cmd, args, timeout = 4000) => new Promise((resolve) => {
  execFile(cmd, args, { timeout, windowsHide: true, maxBuffer: 1 << 22 }, (err, out) => resolve(err ? "" : String(out)));
});

let lastCpu = os.cpus().map((c) => c.times);
function cpuLoad() {
  const now = os.cpus().map((c) => c.times);
  const cores = now.map((t, i) => {
    const p = lastCpu[i] ?? t;
    const busy = (t.user - p.user) + (t.nice - p.nice) + (t.sys - p.sys) + (t.irq - p.irq);
    const total = busy + (t.idle - p.idle);
    return total > 0 ? Math.round((busy / total) * 100) : 0;
  });
  lastCpu = now;
  return { total: Math.round(cores.reduce((a, b) => a + b, 0) / cores.length), cores };
}

async function gpu() {
  const out = await run("nvidia-smi", ["--query-gpu=name,utilization.gpu,utilization.encoder,memory.used,memory.total,power.draw,temperature.gpu", "--format=csv,noheader,nounits"], 8000);
  const line = out.trim().split(/\r?\n/)[0];
  if (!line) return null;
  const [name, util, enc, memUsed, memTotal, power, temp] = line.split(",").map((s) => s.trim());
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
  return { name, util: num(util), encoder: num(enc), memUsed: num(memUsed), memTotal: num(memTotal), power: num(power), temp: num(temp) };
}

// LibreHardwareMonitor: find "CPU Package" power in its sensor tree, if its web server is on.
async function lhmCpuPower(port) {
  try {
    const res = await fetch(`http://localhost:${port}/data.json`, { signal: AbortSignal.timeout(800) });
    if (!res.ok) return null;
    const find = (n) => {
      if (/package/i.test(n.Text ?? "") && /W$/.test(n.Value ?? "")) return parseFloat(n.Value);
      for (const c of n.Children ?? []) { const v = find(c); if (v != null) return v; }
      return null;
    };
    return find(await res.json());
  } catch { return null; }
}

// Media engines, by process name and path. The renderer's Chrome lives in the HyperFrames cache, so it is
// told apart from your own browser. One CIM query every few seconds; it can be slow under full load.
const PS = "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' or Name='chrome-headless-shell.exe' or Name='ffmpeg.exe' or Name='ffprobe.exe' or Name='python.exe' or Name='node.exe' or Name='claude.exe'\" | Select-Object Name,ExecutablePath,CommandLine,WorkingSetSize | ConvertTo-Json -Compress";
function classify(p) {
  const name = (p.Name ?? "").toLowerCase(), path = (p.ExecutablePath ?? "").toLowerCase(), cmd = (p.CommandLine ?? "").toLowerCase();
  if (name === "claude.exe") return /windowsapps\\claude_/.test(path) ? "Claude app" : "Claude Code";
  if (name.startsWith("chrome")) return /hyperframes|headless/.test(path + cmd) ? "Renderer (headless Chrome)" : null;
  if (name.startsWith("ffmpeg") || name.startsWith("ffprobe")) return "FFmpeg";
  if (name === "python.exe") return /whisper|fw|df\.enhance|deepfilter/.test(cmd) ? "Python (Whisper / voice clean-up)" : "Python";
  if (name === "node.exe") return /hyperframes/.test(cmd) ? "HyperFrames" : /render-control/.test(cmd) ? null : /claude|anthropic/.test(cmd) ? "Claude Code" : "Node";
  return null;
}
async function engines() {
  const out = await run("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", PS], 12000);
  let list = [];
  try { list = JSON.parse(out || "[]"); } catch { return null; }
  if (!Array.isArray(list)) list = [list];
  const agg = {};
  for (const p of list) {
    const key = classify(p);
    if (!key) continue;
    agg[key] = { count: (agg[key]?.count ?? 0) + 1, memMB: Math.round((agg[key]?.memMB ?? 0) + (p.WorkingSetSize ?? 0) / 1048576) };
  }
  return Object.entries(agg).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.memMB - a.memMB);
}

export function createSampler(config) {
  let slow = { gpu: null, engines: [], disks: [], cpuWattsMeasured: null };
  const refreshSlow = async () => {
    const disks = [];
    for (const d of config.disks) {
      try { const s = await statfs(d); disks.push({ path: d, freeGB: +(s.bavail * s.bsize / 1e9).toFixed(1), totalGB: +(s.blocks * s.bsize / 1e9).toFixed(1) }); } catch { /* drive missing */ }
    }
    const [g, w] = await Promise.all([gpu(), lhmCpuPower(config.lhmPort)]);
    slow = { ...slow, gpu: g ?? slow.gpu, disks, cpuWattsMeasured: w };
  };
  let busy = false;
  const refreshEngines = async () => { if (busy) return; busy = true; const e = await engines(); if (e) slow = { ...slow, engines: e }; busy = false; };
  refreshSlow(); refreshEngines();
  setInterval(refreshSlow, 2000);
  setInterval(refreshEngines, 5000);

  return function sample() {
    const cpu = cpuLoad();
    const cpuW = slow.cpuWattsMeasured ?? Math.round(config.cpuIdleWatts + (cpu.total / 100) * (config.cpuMaxWatts - config.cpuIdleWatts));
    const gpuW = slow.gpu?.power ?? 0;
    return {
      t: Date.now(),
      cpu: { ...cpu, model: os.cpus()[0].model.trim(), watts: cpuW, wattsEstimated: slow.cpuWattsMeasured == null },
      ram: { usedGB: +((os.totalmem() - os.freemem()) / 1e9).toFixed(1), totalGB: +(os.totalmem() / 1e9).toFixed(1) },
      gpu: slow.gpu,
      disks: slow.disks,
      engines: slow.engines,
      power: { cpu: cpuW, gpu: Math.round(gpuW), total: Math.round(cpuW + gpuW + config.baseWatts) },
    };
  };
}
