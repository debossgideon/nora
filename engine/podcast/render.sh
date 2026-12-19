#!/bin/sh
# render.sh <reel>: 4K render -> SFX -> music (-15, v1 was -18) -> finish
set -eu
cd "$(dirname "$0")/$1"; S=$HOME/.claude/skills/smart-edit
ln -sf ../rough-clean.mp4 public/input-video.mp4
node $S/scripts/build-composition.mjs; node ../place.mjs; sh ../free.sh
PRODUCER_BROWSER_GPU_MODE=hardware npx hyperframes render public -o output-raw.mp4 --fps 30 --resolution portrait-4k --frames-cache-dir off --gpu --video-bitrate 40M > render.log 2>&1 || { tail -5 render.log; exit 1; }
node $S/scripts/mix-sfx.mjs output-raw.mp4 sfx-cues.json mixed.mp4 sfx -21
node $S/scripts/mix-music.mjs mixed.mp4 $S/library/music/rising-pulse.mp3 mixed-music.mp4 7 -15
sh $S/scripts/finish.sh mixed-music.mp4 final.mp4 final-preview.mp4
rm -f mixed.mp4 mixed-music.mp4 output-raw.mp4
echo "$1 done"; ls -la final.mp4 final-preview.mp4; df -h "$HOME" | tail -1
