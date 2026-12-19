#!/bin/sh
# Stocks a video work dir from the asset library so nothing is recreated per edit:
#   public/fonts/   every font (brand set + style fonts; never the personal-use folder)
#   public/vendor/  gsap.min.js
#   sfx/            one SFX kit: the synth kit, overlaid by Mixkit (Mixkit wins
#                   on shared names; synth fills drop + impact)
# Music stays in the library: pass its path to mix-music.mjs.
# Usage: sh SKILL_DIR/library/setup.sh [workdir]   (default: current dir)
set -eu
LIB="$(cd "$(dirname "$0")" && pwd)"
WORK="${1:-.}"
mkdir -p "$WORK/public/fonts" "$WORK/public/vendor" "$WORK/sfx"
find "$LIB/fonts" -maxdepth 1 -type f \( -name '*.woff2' -o -name '*.otf' -o -name '*.ttf' \) -exec cp {} "$WORK/public/fonts/" \;
cp "$LIB/vendor/gsap.min.js" "$WORK/public/vendor/"
cp "$LIB/sfx/synth/"*.wav "$WORK/sfx/"
cp "$LIB/sfx/mixkit/"*.wav "$WORK/sfx/"
echo "Stocked $WORK: $(ls "$WORK/public/fonts" | wc -l | tr -d ' ') fonts, gsap, $(ls "$WORK/sfx" | wc -l | tr -d ' ') SFX"
