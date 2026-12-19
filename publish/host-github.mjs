#!/usr/bin/env node
// host-github.mjs <repo OWNER/NAME> <tag> <file...>
// Uploads videos as GitHub release assets (public direct links Metricool can fetch),
// then downloads each URL's headers back and checks the size matches.
// Writes hosted.json next to the first file: { "<file name>": { url, bytes, seconds } }.
// Needs `gh auth login` once. Never uses --clobber: a scheduled post fetches its URL at
// publish time, so replacing an asset would silently change a post. Use a new tag instead.
import { execFileSync } from "node:child_process";
import { statSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const [repo, tag, ...files] = process.argv.slice(2);
if (!repo || !tag || files.length === 0) { console.error("usage: host-github.mjs <owner/repo> <tag> <file...>"); process.exit(1); }

const gh = (...a) => execFileSync("gh", a, { encoding: "utf8" });
const seconds = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

try { gh("release", "view", tag, "--repo", repo); }
catch { gh("release", "create", tag, "--repo", repo, "--title", tag, "--notes", "Reel media hosted for scheduled posts. Do not replace assets."); }

const existing = new Set(JSON.parse(gh("release", "view", tag, "--repo", repo, "--json", "assets")).assets.map((a) => a.name));
const todo = files.filter((f) => !existing.has(basename(f)));
if (todo.length) gh("release", "upload", tag, "--repo", repo, ...todo);

const out = join(dirname(files[0]), "hosted.json");
const hosted = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
let failed = 0;
for (const f of files) {
  const name = basename(f);
  const url = `https://github.com/${repo}/releases/download/${tag}/${encodeURIComponent(name)}`;
  const res = await fetch(url, { method: "HEAD", redirect: "follow" });
  const bytes = Number(res.headers.get("content-length"));
  const ok = res.ok && bytes === statSync(f).size;
  if (!ok) failed++;
  hosted[name] = { url, bytes, seconds: seconds(f), verified: ok };
  console.log(`${ok ? "ok  " : "FAIL"} ${name}  ${url}`);
}
writeFileSync(out, JSON.stringify(hosted, null, 2));
if (failed) { console.error(`${failed} file(s) failed verification`); process.exit(2); }
