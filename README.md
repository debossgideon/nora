# Nora: Degxifi's AI video editor

Nora turns raw footage into finished, captioned, scheduled social videos, makes animated
FAQ explainers, and researches what to make next. It runs as **Claude Code skills + Node/Python
scripts + scheduled jobs** on a Windows PC with an NVIDIA GPU, with a live dashboard at
<http://jarvis.localhost>.

```
 drop video ─► study ─► storyboard ─► cut + clean ─► graphics + captions ─► 4K render ─► QA
   (inbox)    (find clips) (YOU APPROVE)  (GPU)        (warm-serif)        (GPU)
                                                                                │
        daily trends ─► FAQ animation ideas ─► (YOU PICK) ─► animation build ───┤
                                                                                ▼
            export/ 4K masters ─► 1080p social copies ─► GitHub release hosting ─► schedule plan
                                                                                │ (YOU APPROVE)
                                                                                ▼
                                   Metricool: IG · FB · TikTok · YouTube Shorts · X, 06:00 + 18:00 Lagos
                                                                                │
                                  daily post check ─► results ─► daily style review ─► proposals (YOU APPROVE)
```

Approval gates are deliberate: storyboards, schedules and style changes are the owner's call,
and posting is public.

## What's in the repo

| Folder | What it does |
|---|---|
| `engine/skills/smart-edit/` | The editor: transcription, tightening, cuts, voice clean-up, skin retouch, warm-serif captions and graphics, SFX, music, loudness. House rules live in its `SKILL.md`. |
| `engine/skills/video-director/` | Routes each job to the right skill and holds the house rules. |
| `engine/skills/reel-publisher/` | Export → 1080p copies → hosting → Metricool scheduling. |
| `engine/podcast/` | Two-camera podcast pipeline (sync, who-is-speaking, camera plan, audio, cut, overlays, render). |
| `engine/animation/` | FAQ animation brief template and production rules. |
| `publish/` | `make-social.mjs` (1080p under 95 MB), `host-github.mjs` (hosting + download check), `build-posts.mjs` (captions → Metricool posts). |
| `dashboard/` | Render Control ("Jarvis"): jobs, CPU/GPU/power, Claude sessions and tokens, inbox. |
| `jobs/` | Prompts for the scheduled jobs: trends (07:00), post check (21:00), style review (23:00), publishing (every 2 h). |
| `brand/degxifi.md` | Brand brief every job reads. |
| `reports/` | Daily trends, post results, style proposals, publishing queue. |
| `examples/` | Worked examples and caption files. |

## Setup on a new PC

1. Install Node 20+, Python 3.11, FFmpeg (with NVENC), Git, GitHub CLI, Claude desktop app.
2. `git clone` this repo to `Downloads/Smart Editor/nora`.
3. Copy `nora.config.example.json` → `nora.config.json` and `dashboard/config.example.json` →
   `dashboard/config.json`; fill in paths and the GitHub media repo.
4. Copy `engine/skills/*` into `~/.claude/skills/`. Install HyperFrames skills: `npx hyperframes skills`.
5. Restore the asset library (fonts, music, SFX, DeepFilterNet) from the Drive backup into
   `~/.claude/skills/smart-edit/library/` (binaries are not in git; see `library/LIBRARY.md`).
6. Whisper on GPU: a venv with `faster-whisper`, `nvidia-cublas-cu12`, `nvidia-cudnn-cu12`; set `NORA_PY`.
7. `powershell -File dashboard/gpu-prefer-nvidia.ps1` (render on the RTX GPU), then
   `powershell -File dashboard/install-autostart.ps1` (dashboard at sign-in).
8. `gh auth login`, then connect Metricool and Google Drive in Claude, and register the jobs (`docs/AUTOMATION.md`).

## Using it

- **New video:** drop it in `inbox/`, then tell Claude "new video". It studies it, proposes clips and a storyboard.
- **Approve** the storyboard → it renders, checks, exports, writes captions.
- **Approve the schedule** → it hosts the files and schedules them; the publishing job keeps it in sync.
- **Every morning** read `reports/trends/<date>.md`; pick ideas and FAQ animations to make.
- **Every night** skim `reports/posts/` and `reports/style/`; approve style proposals you like.

See `docs/AUTOMATION.md` for each stage, what runs it and what it needs.
