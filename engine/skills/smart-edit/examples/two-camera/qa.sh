#!/bin/sh
# qa.sh <reel>: size, length, loudness, black frames, words vs cut, 20-frame sheet
cd "$(dirname "$0")/$1"; V=~/.claude/skills/smart-edit/scripts
ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate:format=duration,size -of csv=p=0 final.mp4 | tr '\n' ' '; echo
ffmpeg -hide_banner -i final.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I:|Peak:)" | tr '\n' ' ' & 
ffmpeg -hide_banner -i final-preview.mp4 -an -vf blackdetect=d=0.1 -f null - 2>&1 | grep -c black_start | sed 's/^/black: /' &
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 final-preview.mp4)
ffmpeg -v error -y -i final-preview.mp4 -vf "fps=20/$D,scale=216:-2,tile=10x2" -frames:v 1 sheet.jpg &
(for i in 1 2 3 4; do node $V/transcribe-deepgram.mjs final-preview.mp4 check/final.json "" en >/dev/null 2>&1 && break; sleep 2; done; node $V/verify-cut.mjs check/transcript.json check/final.json | tr '\n' ' ') &
wait; echo
