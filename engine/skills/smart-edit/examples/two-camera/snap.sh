#!/bin/sh
# snap.sh <reel> <times> [suffix]
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/$1"; node ~/.claude/skills/smart-edit/scripts/build-composition.mjs >/dev/null && node ../place.mjs; sh ../free.sh
PRODUCER_BROWSER_GPU_MODE=hardware npx hyperframes snapshot public --at $2 --no-end -o snaps$3 2>&1 | tail -1
