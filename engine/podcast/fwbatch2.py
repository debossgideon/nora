# fwbatch.py k1 k2 ...: re-transcribe <k>/voice.wav -> <k>/check/transcript.json (flat word array)
import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
from gpu_whisper import load  # RTX GPU when available, else CPU
m = load("medium.en")
for k in sys.argv[1:]:
    import subprocess
    pcm = subprocess.run(["ffmpeg","-v","error","-i",f"{k}/voice.wav","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    a = np.frombuffer(pcm, np.float32)
    segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5, condition_on_previous_text=True, initial_prompt="Welcome back to Degxifi Connect. Today, we are talking about marriage, men, and women in Nigeria and the UK. I think, honestly, it is a big topic.")
    w = [{"id": f"w{i}", "text": x.word.strip(), "start": round(x.start, 2), "end": round(x.end, 2)} for i, x in enumerate(x for s in segs for x in s.words)]
    json.dump(w, open(f"{k}/check/transcript.raw.json", "w"), indent=1); print(k, len(w), "words", flush=True)
