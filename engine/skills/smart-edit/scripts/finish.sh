#!/bin/sh
# Loudness-normalizes a rendered edit to Instagram level and makes a 720p preview
# under 30 MB for the phone. Two-pass linear loudnorm (default since 2026-12-12):
# one-pass landed -14.8 LUFS / -1.0 dBTP on several edits; two-pass lands ~-14.0 / -2.0.
# Video is stream-copied (no re-encode of the 4K master). Preview uses the hardware encoder.
# Usage: sh finish.sh output-raw.mp4 final.mp4 final-preview.mp4
set -eu
RAW="${1:?rendered mp4}"
FINAL="${2:-final.mp4}"
PREVIEW="${3:-final-preview.mp4}"
TARGET="I=-14:TP=-2:LRA=11"

STATS=$(ffmpeg -hide_banner -nostats -i "$RAW" -vn -af "loudnorm=$TARGET:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
val() { printf '%s' "$STATS" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
MI=$(val input_i); MTP=$(val input_tp); MLRA=$(val input_lra); MT=$(val input_thresh); OFF=$(val target_offset)
[ -n "$MI" ] || { echo "loudness measurement failed" >&2; exit 1; }

ffmpeg -v error -y -i "$RAW" -c:v copy \
  -af "loudnorm=$TARGET:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MT:offset=$OFF:linear=true,aresample=48000" \
  -c:a aac -b:a 192k -movflags +faststart "$FINAL"

# Hardware preview encoder: VideoToolbox on macOS, NVENC on NVIDIA PCs, else libx264.
ENC=$(ffmpeg -hide_banner -encoders 2>/dev/null | grep -oE "h264_(videotoolbox|nvenc)" | head -1); ENC=${ENC:-libx264}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$FINAL")
# Size the preview bitrate so it stays under ~28 MB whatever the length (cap 2.5 Mb/s).
VBR=$(awk -v d="$DUR" 'BEGIN { b = int((28*8*1024)/d - 130); if (b > 2500) b = 2500; if (b < 600) b = 600; print b }')
ffmpeg -v error -y -i "$FINAL" -vf scale=720:-2:flags=lanczos -c:v "$ENC" -b:v "${VBR}k" -maxrate "${VBR}k" \
  -c:a aac -b:a 128k -movflags +faststart "$PREVIEW"

ffmpeg -hide_banner -nostats -i "$FINAL" -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I|Peak):' | tail -2
ls -la "$FINAL" "$PREVIEW"
