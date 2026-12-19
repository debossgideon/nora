# Re-listen to doubtful lines on the speaker's own cleaned mic with whisper large-v3.
import json, re, subprocess, numpy as np
from faster_whisper import WhisperModel
from gpu_whisper import load  # RTX GPU when available, else CPU
R = json.loads(re.search(r"RANGE=(\{.*?\});", open("shots.mjs").read()).group(1))
L = [("r20","host",0,78),("r20","guest",0,78),("r16","guest",630,637),("r17","guest",1509,1516),("r21","guest",95,100)]
m = load("large-v3")
for k, who, a, b in L:
    off = R[k][0] - 1
    pcm = subprocess.run(["ffmpeg","-v","error","-ss",str(a-off),"-t",str(b-a),"-i",f"{k}/{who}-studio.wav","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), beam_size=5, language="en")
    print(f"{k} {who} {a}-{b}: {' '.join(s.text.strip() for s in segs)}", flush=True)
