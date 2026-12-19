// inbox.mjs: watches Nora's drop folder for new videos.
// A video dropped into config.inbox shows on the dashboard as "new" until a sidecar
// "<file>.nora.json" (written by Claude when it picks the job up) marks it claimed or done.
import { readdirSync, statSync, readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const VIDEO = new Set([".mp4", ".mov", ".m4v", ".mkv", ".mxf"]);
const SCAN_MS = 5000;

export function createInbox(config) {
  const dir = config.inbox;
  let cache = { dir: dir ?? null, items: [], error: null };
  let last = 0;

  function readSidecar(path) {
    try { return JSON.parse(readFileSync(`${path}.nora.json`, "utf8")); }
    catch { return null; }
  }

  function scan() {
    if (!dir) return { dir: null, items: [], error: "Set \"inbox\" in config.json to a folder" };
    if (!existsSync(dir)) return { dir, items: [], error: "Inbox folder does not exist yet" };
    const items = readdirSync(dir)
      .filter((n) => VIDEO.has(extname(n).toLowerCase()))
      .map((name) => {
        const path = join(dir, name);
        const st = statSync(path);
        const side = readSidecar(path);
        const growing = Date.now() - st.mtimeMs < 15000; // still copying in
        return {
          name,
          sizeMB: Math.round(st.size / 1048576),
          added: st.mtimeMs,
          status: side?.status ?? (growing ? "copying" : "new"),
          project: side?.project ?? null,
        };
      })
      .sort((a, b) => b.added - a.added);
    return { dir, items, error: null };
  }

  return {
    snapshot() {
      if (Date.now() - last > SCAN_MS) {
        try { cache = scan(); } catch (e) { cache = { dir, items: [], error: e.message }; }
        last = Date.now();
      }
      return cache;
    },
  };
}
