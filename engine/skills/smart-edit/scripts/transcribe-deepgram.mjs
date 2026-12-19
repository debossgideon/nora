// Transcribes audio with Deepgram (cloud, nova-3) and writes the same flat word
// array as `npx hyperframes transcribe`: [{id, text, start, end}], so every
// other script works unchanged. Better than local Parakeet on accents, Pidgin
// and noisy rooms. No npm install: uses Node's built-in fetch.
// Key: DEEPGRAM_API_KEY, or the file ~/.config/deepgram/key (chmod 600).
// Usage: node transcribe-deepgram.mjs <audio> [out.json] [keyterm,keyterm...] [language=multi]
// keyterms boost names Deepgram might mishear, e.g. "pamtechmedia,Claude,Abuja".
// language "multi" (default) keeps more Pidgin words than "en" (IMG_8776: 242 vs 223
// words); "en" punctuates pure-English videos a little cleaner.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const [audioPath, outPath = "transcript.json", keytermArg = "", language = "multi"] = process.argv.slice(2);
if (!audioPath) throw new Error("Usage: node transcribe-deepgram.mjs <audio> [out.json] [keyterms] [language]");

const KEY_FILE = join(homedir(), ".config", "deepgram", "key");
const MIME = { mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", mp4: "video/mp4", mov: "video/quicktime", aac: "audio/aac" };

function loadKey() {
  const key = process.env.DEEPGRAM_API_KEY ?? (existsSync(KEY_FILE) ? readFileSync(KEY_FILE, "utf8").trim() : "");
  if (!key) throw new Error(`No Deepgram key: set DEEPGRAM_API_KEY or save it to ${KEY_FILE}`);
  return key;
}

function buildUrl() {
  const params = new URLSearchParams({ model: "nova-3", smart_format: "true", punctuate: "true", language });
  keytermArg.split(",").map((t) => t.trim()).filter(Boolean).forEach((t) => params.append("keyterm", t));
  return `https://api.deepgram.com/v1/listen?${params}`;
}

// Videos are uploaded as a small mono mp3 (a 168 MB cut becomes ~1 MB).
function audioBody(path) {
  const ext = path.split(".").pop().toLowerCase();
  if (!["mp4", "mov", "m4v", "mkv"].includes(ext)) return { body: readFileSync(path), type: MIME[ext] ?? "application/octet-stream" };
  const run = spawnSync("ffmpeg", ["-v", "error", "-i", path, "-vn", "-ac", "1", "-b:a", "96k", "-f", "mp3", "pipe:1"], { maxBuffer: 1 << 30 });
  if (run.status !== 0) throw new Error(`ffmpeg audio extract failed: ${run.stderr.toString().slice(-300)}`);
  return { body: run.stdout, type: "audio/mpeg" };
}

async function transcribe() {
  const { body, type } = audioBody(audioPath);
  const res = await fetch(buildUrl(), {
    method: "POST",
    headers: { Authorization: `Token ${loadKey()}`, "Content-Type": type },
    body,
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`Deepgram request failed (${res.status}): ${detail}`);
  }
  const words = (await res.json()).results?.channels?.[0]?.alternatives?.[0]?.words ?? [];
  if (!words.length) throw new Error("Deepgram returned no words (silent or unsupported audio?)");
  return words.map((w, i) => ({ id: `w${i}`, text: w.punctuated_word ?? w.word, start: w.start, end: w.end }));
}

const words = await transcribe();
writeFileSync(outPath, JSON.stringify(words, null, 2) + "\n");
process.stdout.write(`Wrote ${outPath}: ${words.length} words, ${words.at(-1).end.toFixed(1)}s (Deepgram nova-3, ${language})\n`);
