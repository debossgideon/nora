#!/bin/sh
# Synthesizes the UI sound kit with ffmpeg (no samples, no licensing):
# pop, tick, shimmer, whoosh, thud, drop, impact. Output: sfx/*.wav (48 kHz mono).
# Usage: sh make-sfx.sh [outdir]
set -eu
OUT="${1:-sfx}"
mkdir -p "$OUT"
gen() { ffmpeg -v error -y -f lavfi -i "$2" -ar 48000 -ac 1 "$OUT/$1.wav"; }

# Soft bubble pop: fast downward sine sweep, 90 ms.
gen pop "aevalsrc='0.8*sin(2*PI*(900-5200*t)*t)*exp(-38*t)':d=0.09"
# UI tick: band-limited click, 25 ms.
gen tick "anoisesrc=d=0.025:c=white:a=0.6,highpass=f=2500,lowpass=f=9000,afade=t=out:st=0.004:d=0.021"
# Shimmer: stacked high sines with tremolo, 0.7 s fade.
gen shimmer "aevalsrc='0.18*(sin(2*PI*2093*t)+sin(2*PI*2637*t)+sin(2*PI*3136*t)+0.6*sin(2*PI*4186*t))*(0.6+0.4*sin(2*PI*14*t))*exp(-4.2*t)':d=0.7"
# Whoosh: filtered noise swell, 0.4 s.
gen whoosh "anoisesrc=d=0.4:c=pink:a=0.9,highpass=f=500,lowpass=f=3500,afade=t=in:d=0.18,afade=t=out:st=0.18:d=0.22"
# Thud: low sine knock, 220 ms.
gen thud "aevalsrc='0.9*sin(2*PI*(95-40*t)*t)*exp(-16*t)':d=0.22"
# Drop: falling tone, 350 ms.
gen drop "aevalsrc='0.5*sin(2*PI*(520-900*t)*t)*exp(-7*t)':d=0.35"
# Impact: noise burst + low sine, 450 ms.
gen impact "aevalsrc='0.9*sin(2*PI*60*t)*exp(-9*t)+0.35*(random(0)*2-1)*exp(-30*t)':d=0.45"
ls "$OUT"
