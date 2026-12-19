#!/bin/sh
# Makes 1080p social copies of 4K reels and hosts them as assets of a GitHub
# release, so Buffer can fetch each one from a public direct URL.
#   1. export/<name>-4K.mp4 -> export/social/<name>-1080.mp4 (6 Mb/s, < 100 MB)
#   2. creates the public repo <gh user>/<repo> if it does not exist
#   3. creates release <tag> with the 1080p files
#   4. downloads each URL back and checks it byte for byte
# Prints one "name<TAB>url" line per file at the end.
# Usage: sh host-reels.sh <tag> <4K file>... [--repo name]   (default repo: pamtech-reels)
# Needs: ffmpeg, gh (logged in: gh auth login), curl, shasum.
set -eu
[ $# -ge 2 ] || { echo "usage: host-reels.sh <tag> <file>... [--repo name]" >&2; exit 2; }
TAG="$1"; shift
REPO_NAME="pamtech-reels"
FILES=""
while [ $# -gt 0 ]; do
  case "$1" in
    --repo) REPO_NAME="$2"; shift 2 ;;
    *) FILES="$FILES $1"; shift ;;
  esac
done
gh auth status >/dev/null 2>&1 || { echo "GitHub is not signed in: run gh auth login" >&2; exit 1; }
USER=$(gh api user -q .login)
REPO="$USER/$REPO_NAME"
OUTS=""
for src in $FILES; do
  [ -f "$src" ] || { echo "missing: $src" >&2; exit 1; }
  dir=$(dirname "$src"); mkdir -p "$dir/social"
  name=$(basename "$src" .mp4 | sed 's/-4K$//')
  out="$dir/social/${name}-1080.mp4"
  if [ ! -f "$out" ]; then
    ffmpeg -y -v error -i "$src" -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset slow \
      -b:v 6M -maxrate 8M -bufsize 12M -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 \
      -movflags +faststart "$out"
  fi
  OUTS="$OUTS $out"
done
gh repo view "$REPO" >/dev/null 2>&1 || gh repo create "$REPO" --public --add-readme -d "Reel files for scheduled posting"
if gh release view "$TAG" -R "$REPO" >/dev/null 2>&1; then
  gh release upload "$TAG" $OUTS -R "$REPO" --clobber
else
  gh release create "$TAG" $OUTS -R "$REPO" -t "$TAG" -n "1080p reel files for Buffer."
fi
TMP=$(mktemp)
for out in $OUTS; do
  f=$(basename "$out")
  url="https://github.com/$REPO/releases/download/$TAG/$f"
  curl -sfL -o "$TMP" "$url" || { echo "download failed: $url" >&2; exit 1; }
  [ "$(shasum -a 256 < "$TMP")" = "$(shasum -a 256 < "$out")" ] || { echo "mismatch: $url" >&2; exit 1; }
  printf '%s\t%s\n' "$f" "$url"
done
rm -f "$TMP"
