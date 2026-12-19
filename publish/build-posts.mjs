#!/usr/bin/env node
// build-posts.mjs <captions.md> <hosted.json> <order comma list> <first slot YYYY-MM-DDTHH:MM> [nora.config.json]
// Turns the captions file (## <key>: ..., **Title:**, **Short:**, **Long:** blocks) and the hosted
// media map into posts.json: one entry per reel per caption group, ready for Metricool's
// createScheduledPost. Slots follow config.slots (default 06:00 and 18:00) in config.timezone.
// A reel longer than a network's maxSeconds (X: 140 s) is left off that network and listed in "skipped".
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const [capPath, hostedPath, orderArg, firstSlot, cfgPath = "nora.config.json"] = process.argv.slice(2);
if (!capPath || !hostedPath || !orderArg || !firstSlot) {
  console.error("usage: build-posts.mjs <captions.md> <hosted.json> <r13,r8,...> <YYYY-MM-DDTHH:MM> [config]");
  process.exit(1);
}
const cfg = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, "utf8")) : JSON.parse(readFileSync(join(dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "nora.config.example.json"), "utf8"));
const hosted = JSON.parse(readFileSync(hostedPath, "utf8"));

export function parseCaptions(md) {
  const out = {};
  for (const block of md.split(/^## /m).slice(1)) {
    const key = block.split(/[:\s]/)[0].trim();
    const field = (name) => {
      const m = block.match(new RegExp(`\\*\\*${name}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\*\\*\\w+:\\*\\*|\\n---|$)`));
      return m ? m[1].trim() : "";
    };
    out[key] = { title: field("Title"), short: field("Short"), long: field("Long") };
  }
  return out;
}

function* slots(first, times) {
  const [d0, t0] = first.split("T");
  let day = new Date(`${d0}T00:00:00Z`);
  let i = Math.max(0, times.indexOf(t0));
  while (true) {
    yield `${day.toISOString().slice(0, 10)}T${times[i]}:00`;
    i = (i + 1) % times.length;
    if (i === 0) day = new Date(day.getTime() + 86400000);
  }
}

const captions = parseCaptions(readFileSync(capPath, "utf8"));
const media = (key) => Object.entries(hosted).find(([name]) => new RegExp(`-${key}-1080\\.mp4$`).test(name))?.[1];
const nets = cfg.metricool.networks;
const gen = slots(firstSlot, cfg.slots);
const posts = [], skipped = [];

for (const key of orderArg.split(",").map((s) => s.trim()).filter(Boolean)) {
  const cap = captions[key], m = media(key);
  if (!cap) { skipped.push({ key, reason: "no captions" }); continue; }
  if (!m?.verified) { skipped.push({ key, reason: "media not hosted/verified" }); continue; }
  const dateTime = gen.next().value;
  for (const group of ["long", "short"]) {
    const providers = Object.entries(nets).filter(([n, v]) => v.caption === group && !(v.maxSeconds && m.seconds > v.maxSeconds));
    Object.entries(nets).filter(([n, v]) => v.caption === group && v.maxSeconds && m.seconds > v.maxSeconds)
      .forEach(([n]) => skipped.push({ key, network: n, reason: `${Math.round(m.seconds)} s is over ${nets[n].maxSeconds} s` }));
    if (!providers.length) continue;
    const info = {
      autoPublish: true, draft: false, descendants: [], firstCommentText: "", hasNotReadNotes: false, shortener: false,
      media: [m.url], mediaAltText: [], videoCoverMilliseconds: 1500,
      providers: providers.map(([network]) => ({ network })),
      publicationDate: { dateTime, timezone: cfg.timezone },
      text: cap[group],
    };
    for (const [n, v] of providers) {
      const data = { ...v.data };
      if (n === "youtube") data.title = cap.title.slice(0, 100);
      if (n === "tiktok") data.title = cap.title.replace(/\s*#\S+/g, "").slice(0, 90);
      info[`${n}Data`] = data;
    }
    posts.push({ key, group, dateTime, info });
  }
}
const outPath = join(dirname(hostedPath), "posts.json");
writeFileSync(outPath, JSON.stringify({ blogId: cfg.metricool.blogId, posts, skipped }, null, 2));
console.log(`${posts.length} posts → ${outPath}`);
skipped.forEach((s) => console.log(`skipped ${s.key}${s.network ? " on " + s.network : ""}: ${s.reason}`));
