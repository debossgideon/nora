---
name: reel-publisher
description: Publish finished reels. Collects the 4K finals into export/, makes 1080p social copies under 95 MB, hosts them as GitHub release assets (public direct links, download-checked), builds the post plan from captions.md and schedules it in Metricool to Instagram, Facebook, TikTok, YouTube Shorts and X at 06:00 and 18:00 Lagos. Use when the user says "post this", "schedule these", "export the finals", or after an edit when they want it published. The last stage of the video-director chain.
---

# Reel publisher (Nora, Metricool edition, 2026-12-19)

Last stage of the pipeline: **finished reel → export → 1080p copy → host → plan → approve → Metricool → verify**.
`NORA` = `~/Downloads/Smart Editor/nora` (the repo). Config: `NORA/nora.config.json`.
The older Buffer scripts in `scripts/` are kept for reference only.

## What it needs (check once per session)

| Piece | Check | If missing |
|---|---|---|
| Metricool connector | `getBrandSettings` returns brand "Degxifi Media" | Ask the user to connect Metricool in Claude. |
| GitHub CLI signed in | `gh auth status` | Start `gh auth login --web` in a terminal tab; the user finishes sign-in. |
| Media repo | `hosting.githubMediaRepo` in config | Create it public (`gh repo create OWNER/degxifi-reels --public`) after the user agrees: anyone with a link can download. |
| ffmpeg with NVENC | `ffmpeg -encoders` | install the FFmpeg full build |

**Why not Google Drive for posting:** the Drive connector uploads ≤ 7 MB, Chrome's upload tool ≤ 10 MB,
private files fail in Metricool, and Metricool refuses files over ~600 MB. Drive is for 4K masters and backups
(the user uploads, or Google Drive for desktop syncs).

## Workflow

1. **Export (house rule, unasked):** copy each final to `export/<NAME>-<key>-4K.mp4`. Never overwrite.
2. **Social copies:** `node NORA/publish/make-social.mjs <export-dir>` → `export/social/*-1080.mp4`, each under 95 MB.
   Always post from these, never from the 4K masters.
3. **Host:** `node NORA/publish/host-github.mjs <OWNER/repo> reels-<project>-<YYYY-MM-DD> export/social/*.mp4`.
   It uploads, then checks every URL's size, and writes `export/social/hosted.json`. Never replace an asset
   that a scheduled post uses; make a new tag.
4. **Plan:** `node NORA/publish/build-posts.mjs captions.md export/social/hosted.json <order> <first slot> NORA/nora.config.json`
   → `posts.json`. Order: strongest hook first, series in part order. Slots: 06:00 and 18:00 Africa/Lagos.
   IG + FB get the **Long** caption (REEL, showReelOnFeed); TikTok, YouTube (type short, Title,
   madeForKids false) and X get the **Short**; X is skipped for videos over 140 s.
5. **Approve:** show the schedule table (date, slot, reel, networks) and get a yes. Posting is public.
   Then add the entry to `NORA/reports/posts/queue.json` with `"approved": true`.
6. **Schedule:** check `getScheduledPosts` so nothing is doubled, send one post with `createScheduledPost`
   (blogId from config); if accepted, send the rest.
7. **Verify:** `getScheduledPosts` for the range: every slot present, every network PENDING, no error.
   Report a table of time × reel × networks. The job `nora-publish-check` repeats steps 4–7 every 2 hours
   for approved entries, and `nora-daily-post-check` confirms they actually published.

## Gotchas (learned 2026-12-19)

- Metricool copies the media to its own CDN on the first post; reuse that `static.metricool.com` URL for the
  same reel's other networks.
- TikTok needs `tiktokData.title`, or the post is refused.
- Metricool returns times in the brand's timezone (America/Los_Angeles); always send `publicationDate.timezone`
  = Africa/Lagos and convert when reading back.
- A Drive file must be "Anyone with the link", and the Drive connector can change sharing only on files it
  created. Before sharing a folder, check what else is in it; share the files, not a folder holding other work.
