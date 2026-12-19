// Render Control UI: live system gauges, job pipelines with progress/ETA, and finished-job reports.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dur = (s) => (s == null ? "–" : s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`);
const color = (p) => (p >= 85 ? "var(--red)" : p >= 60 ? "var(--amber)" : "var(--cyan)");
const num = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : String(n ?? 0));
const ago = (t) => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? "just now" : s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ago` : new Date(t).toLocaleDateString(); };
let tokHistory = [], claudeLatest = null;
let history = [], lastStatus = new Map(), notify = false, view = "live", money = { tariffPerKWh: 0, currency: "" };


function gauge(id, pct, foot) {
  const el = $(id), p = Math.max(0, Math.min(100, pct ?? 0));
  const arc = el.querySelector(".arc");
  arc.style.strokeDashoffset = 314.16 * (1 - p / 100);
  arc.style.stroke = color(p);
  el.querySelector("b").textContent = pct == null ? "–" : `${Math.round(p)}%`;
  el.querySelector(".foot").textContent = foot ?? "";
}

function spark(canvas, series, max) {
  const dpr = devicePixelRatio || 1, w = canvas.clientWidth;
  if (!canvas.dataset.h) canvas.dataset.h = canvas.getAttribute("height");   // design height, read once
  const H = Number(canvas.dataset.h);
  if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr); canvas.style.height = H + "px"; }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, H);
  for (const { values, stroke } of series) {
    if (values.length < 2) continue;
    const top = max ?? Math.max(...values, 1) * 1.15;
    ctx.beginPath();
    values.forEach((v, i) => { const x = (i / (180 - 1)) * w + (180 - values.length) / 179 * w, y = H - (v / top) * (H - 4) - 2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.lineTo(w, H); ctx.lineTo((180 - values.length) / 179 * w, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, stroke + "44"); g.addColorStop(1, stroke + "00");
    ctx.fillStyle = g; ctx.fill();
  }
}

function renderSystem(s) {
  gauge("#g-cpu", s.cpu.total, `${s.cpu.cores.length} cores`);
  gauge("#g-gpu", s.gpu?.util, s.gpu ? `${s.gpu.temp ?? "–"}°C · enc ${s.gpu.encoder ?? 0}%` : "no NVIDIA GPU");
  gauge("#g-ram", (s.ram.usedGB / s.ram.totalGB) * 100, `${s.ram.usedGB} / ${s.ram.totalGB} GB`);
  gauge("#g-vram", s.gpu ? (s.gpu.memUsed / s.gpu.memTotal) * 100 : null, s.gpu ? `${(s.gpu.memUsed / 1024).toFixed(1)} / ${(s.gpu.memTotal / 1024).toFixed(0)} GB` : "");
  $("#w-total").textContent = s.power.total; $("#w-cpu").textContent = s.power.cpu; $("#w-gpu").textContent = s.power.gpu;
  $("#w-est").hidden = !s.cpu.wattsEstimated;
  $("#cpu-model").textContent = s.cpu.model.replace(/\(R\)|\(TM\)|Intel|Core/g, "").replace(/\s+/g, " ").trim();
  $("#cores").innerHTML = s.cpu.cores.map((c) => `<div class="core" title="${c}%"><div style="height:${c}%"></div></div>`).join("");
  $("#engines").innerHTML = s.engines.length ? s.engines.map((e) => `<div><span>${esc(e.name)} ×${e.count}</span><span>${(e.memMB / 1024).toFixed(1)} GB</span></div>`).join("") : `<p class="empty">Nothing running</p>`;
  $("#disks").innerHTML = s.disks.map((d) => { const used = 100 - (d.freeGB / d.totalGB) * 100; return `<div><span>${esc(d.path)}</span><span>${d.freeGB} GB free</span></div><div class="diskbar"><div style="width:${used}%;background:${color(used)}"></div></div>`; }).join("");
  spark($("#spark-load"), [{ values: history.map((h) => h.cpu), stroke: "#3fd8ff" }, { values: history.map((h) => h.gpu), stroke: "#3ee6a0" }], 100);
  spark($("#spark-w"), [{ values: history.map((h) => h.w), stroke: "#ffbf47" }]);
}

function jobCard(j) {
  const done = j.stages.filter((s) => s.status === "done").length;
  const running = j.stages.find((s) => s.status === "running");
  const overall = j.status === "done" ? 100 : j.stages.length ? ((done + (running?.pct ?? (running ? 0 : 0)) / 100) / j.stages.length) * 100 : j.pct ?? 0;
  const meta = j.status === "running"
    ? `${esc(j.stage)}${j.pct != null ? ` · ${j.pct}%` : ""}${j.eta != null ? ` · ~${dur(j.eta)} left` : ""}${j.live ? ` · ${dur(j.live.seconds)} · ${j.live.wh} Wh` : ""}`
    : j.status === "done" ? `Finished${j.finishedAt ? " " + new Date(j.finishedAt).toLocaleTimeString() : ""}` : j.status === "failed" ? `Failed at ${esc(j.stage)}` : `Queued · next: ${esc(j.stage)}`;
  const compact = j.status === "done" || j.status === "queued";
  return `<div class="job ${j.status}${compact ? " compact" : ""}">
    <div class="line1"><span class="name">${esc(j.title)}</span><span class="pill ${j.status}">${j.status}</span></div>
    <div class="meta">${meta}</div>
    <div class="bar"><div style="width:${overall.toFixed(1)}%"></div></div>
    <div class="stages">${j.stages.map((s) => `<span class="stage ${s.status}">${esc(s.name)}${s.status === "running" && s.pct != null ? ` ${s.pct}%` : ""}</span>`).join("")}</div>
    ${j.log?.length && !compact ? `<div class="log">${j.log.slice(-3).map((l) => esc(l.msg)).join("<br>")}</div>` : ""}
  </div>`;
}

function renderJobs(jobs) {
  const counts = jobs.reduce((a, j) => ((a[j.status] = (a[j.status] ?? 0) + 1), a), {});
  $("#counts").innerHTML = ["running", "queued", "failed", "done"].filter((k) => counts[k]).map((k) => `<span class="pill ${k}">${counts[k]} ${k}</span>`).join("");
  if (!jobs.length) { $("#jobs").innerHTML = `<p class="empty">No jobs yet. Pipelines report here through rc.mjs or a watched folder.</p>`; return; }
  const groups = [...new Set(jobs.map((j) => j.group))];
  $("#jobs").innerHTML = groups.map((g) => `<div class="group-title">${esc(g)}</div>` + jobs.filter((j) => j.group === g).map(jobCard).join("")).join("");
  for (const j of jobs) {
    const was = lastStatus.get(j.id);
    if (notify && was && was !== j.status && (j.status === "done" || j.status === "failed")) {
      new Notification(j.status === "done" ? "✅ Job finished" : "❌ Job failed", { body: j.title + (j.live ? ` · ${dur(j.live.seconds)}` : "") });
    }
    lastStatus.set(j.id, j.status);
  }
  const running = jobs.filter((j) => j.status === "running");
  document.title = running.length ? `▶ ${running[0].stage}${running[0].pct != null ? " " + running[0].pct + "%" : ""} · Render Control` : "Render Control";
}

function renderClaude(c) {
  if (!c) return;
  claudeLatest = c;
  const working = c.sessions.filter((s) => s.status === "working").length, idle = c.sessions.filter((s) => s.status === "idle").length;
  $("#orb").classList.toggle("live", working > 0);
  $("#orb-n").textContent = working;
  $("#claude-counts").innerHTML = [["working", working], ["idle", idle], ["closed", c.sessions.length - working - idle]].filter(([, n]) => n).map(([k, n]) => `<span class="pill ${k === "closed" ? "" : k}">${n} ${k}</span>`).join("");
  $("#tok-rate").textContent = num(c.outPerMin); $("#tok-out").textContent = num(c.today.output);
  $("#tok-in").textContent = num(c.today.input + c.today.cacheWrite); $("#tok-cache").textContent = num(c.today.cacheRead);
  tokHistory.push(c.outPerMin); if (tokHistory.length > 180) tokHistory.shift();
  spark($("#spark-tok"), [{ values: tokHistory, stroke: "#b18cff" }]);
  const shown = c.sessions.filter((s) => s.status !== "closed" || Date.now() - s.lastAt < 864e5).slice(0, 9);
  const top = Math.max(...shown.map((s) => s.today.output), 1);
  $("#sessions").innerHTML = shown.length ? shown.map((s) => `<div class="sess ${s.status}" title="${esc(s.cwd ?? "")}">
    <span class="pip"></span><span class="t">${esc(s.title)}</span><span class="n">${num(s.today.output)}</span>
    <span class="m">${esc(s.project)} · ${esc(s.model.replace("claude-", ""))} · ${s.status === "working" ? `${num(s.outPerMin)} tok/min` : esc(ago(s.lastAt))}${s.subagents ? ` · ${s.subagents} subagent${s.subagents > 1 ? "s" : ""}` : ""}</span>
    <div class="tb"><div style="width:${(s.today.output / top) * 100}%"></div></div></div>`).join("") : `<p class="empty">No Claude sessions in the last day.</p>`;
}

async function loadReports() {
  const res = await fetch("/api/reports");
  if (!res.ok) { $("#report-rows").innerHTML = `<tr><td colspan="9">Could not load reports (${res.status}).</td></tr>`; return; }
  const rows = await res.json();
  const today = new Date().toDateString();
  const t = rows.filter((r) => new Date(r.finishedAt).toDateString() === today);
  const sum = (a, k) => a.reduce((s, r) => s + (r[k] ?? 0), 0);
  const cur = money.currency;
  $("#totals").innerHTML = [
    ["Jobs today", t.length], ["Render time today", dur(sum(t, "seconds"))],
    ["Energy today", `${(sum(t, "wh") / 1000).toFixed(2)} kWh`], [`Cost today (${esc(cur)})`, sum(t, "cost").toFixed(0)],
  ].map(([k, v]) => `<div class="card"><small>${k}</small><b>${v}</b></div>`).join("");
  if (claudeLatest) {
    $("#totals").innerHTML += `<div class="card"><small>Claude output tokens today</small><b>${num(claudeLatest.today.output)}</b></div><div class="card"><small>Claude sessions active</small><b>${claudeLatest.active}</b></div>`;
    $("#claude-rows").innerHTML = claudeLatest.sessions.map((s) => `<tr><td>${esc(s.title)}<small>${esc(s.status)} · ${esc(s.app)}</small></td><td>${esc(s.project)}</td><td>${esc(s.model.replace("claude-", ""))}</td>
      <td>${esc(ago(s.lastAt))}</td><td>${s.replies}</td><td>${num(s.tokens.output)}</td><td>${num(s.tokens.input + s.tokens.cacheWrite)}</td><td>${num(s.tokens.cacheRead)}</td><td>${num(s.tokens.cacheWrite)}</td><td>${num(s.today.output)}</td></tr>`).join("");
  }
  $("#report-rows").innerHTML = rows.length ? rows.map((r) => `<tr>
    <td>${esc(r.title)}<small>${esc(r.status)}</small></td><td>${new Date(r.finishedAt).toLocaleString()}</td><td>${dur(r.seconds)}</td>
    <td>${r.wh} Wh</td><td>${esc(r.currency)} ${r.cost}</td><td>${r.cpuAvg}% / ${r.cpuPeak}%</td><td>${r.gpuAvg}% / ${r.gpuPeak}%</td><td>${r.wattsPeak} W</td>
    <td><small>${Object.entries(r.stageSeconds ?? {}).map(([k, v]) => `${esc(k)} ${dur(v)}`).join(" · ")}</small></td></tr>`).join("")
    : `<tr><td colspan="9" class="empty">Reports appear here as jobs finish while the dashboard is running.</td></tr>`;
}

function renderInbox(ib) {
  if (!ib) return;
  $("#inbox-dir").textContent = ib.error ?? ib.dir ?? "";
  const box = $("#inbox");
  if (!ib.items.length) { box.innerHTML = '<p class="empty">No new videos. Drop one into the inbox folder and tell Claude "new video".</p>'; return; }
  box.innerHTML = ib.items.map((i) => `<div class="inbox-item ${i.status}"><span class="dot"></span><b>${esc(i.name)}</b><small>${i.sizeMB} MB · ${esc(i.status)}${i.project ? " · " + esc(i.project) : ""}</small></div>`).join("");
}

function connect() {
  const es = new EventSource("/api/stream");
  es.addEventListener("history", (e) => { history = JSON.parse(e.data); });
  es.onmessage = (e) => {
    const d = JSON.parse(e.data);
    $("#live-dot").classList.add("on");
    money = d.config;
    history.push({ cpu: d.system.cpu.total, gpu: d.system.gpu?.util ?? 0, w: d.system.power.total });
    if (history.length > 180) history.shift();
    renderSystem(d.system); renderJobs(d.jobs); renderClaude(d.claude); renderInbox(d.inbox);
    $("#clock").textContent = new Date(d.system.t).toLocaleTimeString();
  };
  es.onerror = () => { $("#live-dot").classList.remove("on"); };
}

document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
  view = b.dataset.view;
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === b));
  $("#view-live").hidden = view !== "live"; $("#view-reports").hidden = view !== "reports";
  if (view === "reports") loadReports();
}));
$("#notify-btn").addEventListener("click", async () => {
  if (!("Notification" in window)) return;
  notify = (await Notification.requestPermission()) === "granted";
  $("#notify-btn").textContent = notify ? "🔔 Alerts on" : "🔔 Alerts blocked";
});
setInterval(() => { if (view === "reports") loadReports(); }, 15000);
connect();
