#!/bin/sh
# Collects every finished 4K reel into one export folder.
#   videos/<clip>/final.mp4  ->  export/<CLIP>-4K.mp4   (moved, never overwritten)
# Usage: sh export-finals.sh [project_dir]   (default: current dir)
set -eu
ROOT="${1:-.}"
mkdir -p "$ROOT/export"
moved=0
for f in "$ROOT"/videos/*/final.mp4; do
  [ -f "$f" ] || continue
  clip=$(basename "$(dirname "$f")" | tr '[:lower:]-' '[:upper:]_')
  dest="$ROOT/export/${clip}-4K.mp4"
  if [ -e "$dest" ]; then echo "skip (exists): $dest"; continue; fi
  mv "$f" "$dest" && echo "moved: $dest" && moved=$((moved + 1))
done
echo "$moved reel(s) moved to $ROOT/export"
