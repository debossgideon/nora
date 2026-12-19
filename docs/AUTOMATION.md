# Automation map

| # | Stage | Runs it | Needs | Gate |
|---|---|---|---|---|
| 1 | Intake | `inbox/` folder, shown on the dashboard | owner drops a file and says "new video" | – |
| 2 | Study + clip finding | Claude + video-director → smart-edit / `engine/podcast` | faster-whisper (GPU) | – |
| 3 | Storyboard | smart-edit | – | **owner approves** |
| 4 | Cut, voice clean-up, skin retouch | `cut.py` / `cut-fast.mjs`, `audio.py` (DeepFilterNet) | NVIDIA GPU (NVENC, CUDA) | – |
| 5 | Graphics, captions, render 4K | HyperFrames (headless Chrome on the RTX GPU) | `gpu-prefer-nvidia.ps1` once | – |
| 6 | SFX, music, loudness, QA | smart-edit scripts, `finish.sh` | – | – |
| 7 | Export | 4K finals → `export/` (house rule) | – | – |
| 8 | Post captions | Claude (Title / Short / Long per reel) | `brand/degxifi.md` | – |
| 9 | Social copies | `publish/make-social.mjs` (1080p, < 95 MB) | – | – |
| 10 | Hosting | `publish/host-github.mjs` → public release assets, download-checked | `gh auth login`, media repo | – |
| 11 | Schedule plan | `publish/build-posts.mjs` → `posts.json` | hosted.json, captions | **owner approves** |
| 12 | Scheduling + sync | job `nora-publish-check` (every 2 h) via Metricool | Metricool connector | – |
| 13 | Post verification + results | job `nora-daily-post-check` (21:00) | Metricool analytics | problems go to owner |
| 14 | Trends, competitors, FAQ animations, video ideas | job `nora-daily-trends` (07:00), 10–20 ideas | web search | owner picks |
| 15 | FAQ animation build | `engine/animation` + faceless-explainer | HyperFrames, voice | **owner approves storyboard** |
| 16 | Style improvement | job `nora-daily-style-review` (23:00) | post results, web search | **owner approves changes** |
| 17 | Clean-up | delete render intermediates after posting | – | **owner confirms** (can't be undone) |
| 18 | Backup | engine source → GitHub repo + Drive zip | – | – |

## Why GitHub hosting instead of Drive

Google Drive's connector uploads at most ~7 MB, Chrome's upload tool 10 MB, and Metricool refuses
files over ~600 MB. GitHub release assets take up to 2 GB each, give a public direct link and can be
checked byte for byte. Drive keeps the 4K masters and the engine backup (via Google Drive for desktop
for big files).

## Limits to know

- Scheduled jobs run while the Claude desktop app is open and the PC is awake.
- Jobs start fresh each run; everything they need is in this repo and `nora.config.json`.
- X (Twitter) videos over 2:20 are skipped on X automatically.
