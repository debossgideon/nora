// Render Control: local dashboard for video jobs + machine load. No dependencies, nothing leaves this PC.
// Start: node server.mjs   then open http://localhost:4545
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createSampler } from "./lib/system.mjs";
import { createJobs } from "./lib/jobs.mjs";
import { createClaude } from "./lib/claude.mjs";
import { createInbox } from "./lib/inbox.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = join(HERE, "data");
mkdirSync(DATA, { recursive: true });

function loadConfig() {
  const path = join(HERE, "config.json");
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch (e) { throw new Error(`config.json is missing or not valid JSON (${e.message})`); }
}
const config = loadConfig();
const sample = createSampler(config);
const jobs = createJobs(config, DATA);
const claude = createClaude(config);
const inbox = createInbox(config);

const HISTORY = 180;                 // 3 minutes of 1 s samples for the sparklines
const history = [];
let latest = null;
const clients = new Set();

setInterval(() => {
  try {
    const s = sample();
    history.push({ t: s.t, cpu: s.cpu.total, gpu: s.gpu?.util ?? 0, w: s.power.total, ram: s.ram.usedGB });
    if (history.length > HISTORY) history.shift();
    latest = { system: s, jobs: jobs.snapshot(s), claude: claude.snapshot(), inbox: inbox.snapshot(), config: { tariffPerKWh: config.tariffPerKWh, currency: config.currency } };
    const msg = `data: ${JSON.stringify(latest)}\n\n`;
    for (const res of clients) res.write(msg);
  } catch (e) {
    console.error("Sample failed:", e.message);
  }
}, 1000);

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/manifest+json", ".png": "image/png" };
const handler = (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/stream") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    res.write(`event: history\ndata: ${JSON.stringify(history)}\n\n`);
    if (latest) res.write(`data: ${JSON.stringify(latest)}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }
  if (url.pathname === "/api/reports") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(jobs.reports()));
    return;
  }
  const file = join(HERE, "public", url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, ""));
  if (!file.startsWith(join(HERE, "public")) || !existsSync(file)) { res.writeHead(404); res.end("Not found"); return; }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
};
createServer(handler).listen(config.port, "127.0.0.1", () => console.log(`Render Control running: http://localhost:${config.port}`));
// Short address: browsers send any *.localhost name to this PC, so on port 80 the dashboard is http://jarvis.localhost
if (config.shortPort) {
  createServer(handler).on("error", (e) => console.error(`Short address unavailable (port ${config.shortPort}: ${e.code}); use http://localhost:${config.port}`))
    .listen(config.shortPort, "127.0.0.1", () => console.log(`Also at: http://${config.shortName ?? "jarvis"}.localhost`));
}
