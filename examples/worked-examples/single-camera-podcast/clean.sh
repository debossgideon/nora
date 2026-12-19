#!/bin/sh
# clean.sh <reel>: voice isolation + studio chain + light skin retouch -> rough-clean.mp4
set -eu
cd "$(dirname "$0")/$1"
DF=$HOME/.claude/skills/smart-edit/library/vendor/dfnet/bin/deepFilter
ffmpeg -v error -y -i rough.mp4 -vn -ac 1 -ar 48000 audio/voice-raw.wav
$DF audio/voice-raw.wav -o audio/df-full >/dev/null 2>&1
ffmpeg -v error -y -i audio/df-full/voice-raw_DeepFilterNet3.wav -af "highpass=f=75:poles=2,agate=threshold=0.006:ratio=2:range=0.2:attack=5:release=150:knee=3,lowshelf=f=120:g=1.5,equalizer=f=320:t=o:w=1.2:g=-2.5,equalizer=f=4500:t=o:w=1.3:g=2.5,highshelf=f=10000:g=1.5,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=2:knee=4,alimiter=limit=0.89:level=false" -ar 48000 audio/voice-studio.wav
ffmpeg -v error -y -i rough.mp4 -i audio/voice-studio.wav -filter_complex "[0:v]format=yuv444p,split[o][b];[b]bilateral=sigmaS=8:sigmaR=0.05:planes=1[s];[o][s]blend=all_expr='A*0.45+B*0.55':c1_expr=A:c2_expr=A,unsharp=lx=5:ly=5:la=0.35:cx=5:cy=5:ca=0,format=yuv420p[v]" -map "[v]" -map 1:a -c:v h264_videotoolbox -b:v 45M -g 30 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k rough-clean.mp4
echo "$1 clean done $(date +%T)"
