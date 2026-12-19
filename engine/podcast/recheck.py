# Re-listen to doubtful lines on the speaker's own cleaned mic with whisper large-v3.
import json, re, subprocess, numpy as np
from faster_whisper import WhisperModel
from gpu_whisper import load  # RTX GPU when available, else CPU
R = json.loads(re.search(r"RANGE=(\{.*?\});", open("shots.mjs").read()).group(1))
L = [("r6","guest",255,260),("r6","guest",276,284),("r7","guest",341,361),("r8","guest",368,380),("r8","guest",386,395),
     ("r10","guest",519,537),("r10","guest",551,566),("r11","host",644,673),("r11","host",683,692),("r12","host",1060,1074),
     ("r13","guest",1148,1163),("r14","guest",1186,1202),("r15","guest",1295,1316),("r15","host",1317,1325)]
m = load("large-v3")
for k, who, a, b in L:
    off = R[k][0] - 1
    pcm = subprocess.run(["ffmpeg","-v","error","-ss",str(a-off),"-t",str(b-a),"-i",f"{k}/{who}-studio.wav","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), beam_size=5, language="en")
    print(f"{k} {who} {a}-{b}: {' '.join(s.text.strip() for s in segs)}", flush=True)
