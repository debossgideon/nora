# who.json: whisper words + speaker from mic level difference (L host - R guest)
import json, numpy as np
L = np.load("lev.npy"); d = L[:, 0] - L[:, 1]
segs = json.load(open("../analysis/cam1-transcript.json"))
w = [dict(x) for s in segs for x in s["words"]]
def mic(x):
    s = slice(int(x["start"]*20), max(int(x["end"]*20), int(x["start"]*20)+2)); return float(np.median(d[s]))
for x in w: x["d"] = mic(x)
print("d percentiles", np.percentile([x["d"] for x in w], [5, 25, 50, 75, 95]).round(1))
json.dump(w, open("who-raw.json", "w"))
