#!/bin/sh
# Waits for any other HyperFrames render, then renders 4K (no frame cache on disk).
set -eu
cd "$(dirname "$0")"
while pgrep -f "hyperframes render" >/dev/null; do sleep 5; done
FREE=$(df -g "$HOME" | tail -1 | awk '{print $4}'); [ "$FREE" -ge 5 ] || { echo "only ${FREE}GB free"; exit 1; }
PRODUCER_BROWSER_GPU_MODE=hardware npx hyperframes render public -o output-raw.mp4 --fps 30 --resolution portrait-4k --frames-cache-dir off > render.log 2>&1 || { tail -8 render.log; exit 1; }
ffprobe -v error -show_entries format=duration,size:stream=width,height,nb_frames -of compact output-raw.mp4
