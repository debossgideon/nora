// Claude sessions on this PC, read from Claude Code's local session logs (~/.claude/projects/*/<id>.jsonl).
// Each log line with message.usage is one model reply; lines repeat per content block, so replies are
// de-duplicated by message id. Subagent logs (<id>/subagents/*.jsonl) count toward their parent session.
// Files are read incrementally (only new bytes each poll). Nothing is sent anywhere.
import { readdirSync, statSync, openSync, readSync, closeSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { homedir } from "node:os";

const ROOT = join(homedir(), ".claude", "projects");
const files = new Map();      // path -> { offset, sessionId }
const sessions = new Map();   // sessionId -> session record
const DAY = 864e5;

const blank = (id) => ({
  id, title: null, firstPrompt: null, cwd: null, entry: null, models: {}, msgIds: new Set(),
  tokens: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, today: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  recent: [], started: null, lastAt: 0, turns: 0, subagents: 0,
});

function readNew(path, state) {
  let size;
  try { size = statSync(path).size; } catch { return []; }
  if (size < state.offset) state.offset = 0;
  if (size === state.offset) return [];
  const fd = openSync(path, "r"), len = Math.min(size - state.offset, 64 << 20), buf = Buffer.alloc(len);
  readSync(fd, buf, 0, len, state.offset); closeSync(fd);
  const text = buf.toString("utf8"), cut = text.lastIndexOf("\n") + 1;
  state.offset += Buffer.byteLength(text.slice(0, cut));
  return text.slice(0, cut).split("\n");
}

function ingest(lines, s, isSub) {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  for (const line of lines) {
    if (!line || (!line.includes('"usage"') && !line.includes('"custom-title"') && !line.includes('"type":"user"') && !line.includes('"relocatedCwd"'))) continue;
    let x; try { x = JSON.parse(line); } catch { continue; }
    const ts = x.timestamp ? Date.parse(x.timestamp) : null;
    if (x.relocatedCwd && !isSub) { s.cwd = x.relocatedCwd; s.relocated = true; }   // session moved to a project folder
    if (x.type === "custom-title" && x.customTitle && !isSub) s.title = x.customTitle;
    if (x.type === "user" && !isSub) {
      if (!s.relocated) s.cwd ??= x.cwd; s.entry ??= x.entrypoint;
      if (ts) { s.started ??= ts; }
      const c = x.message?.content;
      if (typeof c === "string" && x.origin?.kind === "human") { s.firstPrompt ??= c.slice(0, 90); s.turns++; }
    }
    const u = x.message?.usage, id = x.message?.id;
    if (!u || !id || s.msgIds.has(id)) continue;
    s.msgIds.add(id);
    const add = { input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0 };
    for (const k of Object.keys(add)) s.tokens[k] += add[k];
    if (ts && ts >= startOfToday) for (const k of Object.keys(add)) s.today[k] += add[k];
    const model = x.message.model ?? "unknown";
    s.models[model] = (s.models[model] ?? 0) + add.output;
    if (ts) { s.lastAt = Math.max(s.lastAt, ts); s.recent.push([ts, add.output]); }
  }
  const cutoff = Date.now() - 5 * 60e3;
  s.recent = s.recent.filter(([t]) => t >= cutoff);
}

function scan(maxAgeMs) {
  let dirs = [];
  try { dirs = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()); } catch { return; }
  for (const d of dirs) {
    const dir = join(ROOT, d.name);
    let entries = [];
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const e of entries.filter((f) => f.isFile() && f.name.endsWith(".jsonl"))) {
      const p = join(dir, e.name), id = basename(e.name, ".jsonl");
      let m; try { m = statSync(p).mtimeMs; } catch { continue; }
      if (Date.now() - m > maxAgeMs && !files.has(p)) continue;
      const st = files.get(p) ?? { offset: 0 }; files.set(p, st);
      const s = sessions.get(id) ?? blank(id); sessions.set(id, s);
      s.project = d.name;
      ingest(readNew(p, st), s, false);
      s.fileAt = Math.max(s.fileAt ?? 0, m);
      const sub = join(dir, id, "subagents");
      if (existsSync(sub)) {
        for (const f of readdirSync(sub).filter((n) => n.endsWith(".jsonl"))) {
          const sp = join(sub, f), sst = files.get(sp) ?? { offset: 0, sub: true };
          if (!files.has(sp)) { files.set(sp, sst); s.subagents++; }
          ingest(readNew(sp, sst), s, true);
          try { s.fileAt = Math.max(s.fileAt, statSync(sp).mtimeMs); } catch { /* removed */ }
        }
      }
    }
  }
}

// Folder names in ~/.claude/projects are paths with separators turned into "-"; show the last part.
const prettyProject = (s) => {
  if (/scratch-workspaces|AppData[\\/]Local[\\/]Claude/i.test(s.cwd ?? s.project ?? "")) return "Claude app chat";
  if (s.cwd) return s.cwd.split(/[\\/]/).filter(Boolean).slice(-1)[0];
  if (/scratch/.test(s.project ?? "")) return "Claude app scratch";
  return (s.project ?? "").split("-").filter(Boolean).slice(-2).join(" ");
};

export function createClaude(config) {
  const activeMs = (config.claudeActiveMinutes ?? 15) * 60e3;
  let lastScan = 0;
  return {
    snapshot() {
      if (Date.now() - lastScan > 3000) { scan((config.claudeHistoryDays ?? 7) * DAY); lastScan = Date.now(); }
      const now = Date.now();
      const list = [...sessions.values()].filter((s) => s.msgIds.size > 0).map((s) => {
        const last = Math.max(s.lastAt, s.fileAt ?? 0);
        const outPerMin = Math.round(s.recent.reduce((a, [, o]) => a + o, 0) / 5);
        return {
          id: s.id, title: s.title ?? s.firstPrompt ?? "Untitled session", project: prettyProject(s), cwd: s.cwd,
          app: s.entry === "claude-desktop" ? "Desktop app" : s.entry === "cli" ? "Terminal" : (s.entry ?? "Claude Code"),
          model: Object.entries(s.models).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "unknown",
          status: now - last < 90e3 ? "working" : now - last < activeMs ? "idle" : "closed",
          lastAt: last, startedAt: s.started, replies: s.msgIds.size, turns: s.turns, subagents: s.subagents,
          tokens: s.tokens, today: s.today, outPerMin,
        };
      });
      const sum = (key) => list.reduce((a, s) => ({ input: a.input + s[key].input, output: a.output + s[key].output, cacheRead: a.cacheRead + s[key].cacheRead, cacheWrite: a.cacheWrite + s[key].cacheWrite }), { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
      const order = { working: 0, idle: 1, closed: 2 };
      return {
        sessions: list.sort((a, b) => order[a.status] - order[b.status] || b.lastAt - a.lastAt),
        today: sum("today"),
        active: list.filter((s) => s.status !== "closed").length,
        outPerMin: list.reduce((a, s) => a + s.outPerMin, 0),
      };
    },
  };
}
