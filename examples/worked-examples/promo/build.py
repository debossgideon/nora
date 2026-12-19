# Builds index.html for the Dezny Playbook promo reel (HyperFrames).
# Stage is authored at 1080x1920 and scaled 2x onto a 2160x3840 root.
import json
from pathlib import Path

HERE = Path(__file__).parent
WORDS = json.loads((HERE / "transcript.json").read_text())

FIX = {"Lego": "Lagos", "205,000,000": "205 million", "playbook.": "Playbook.",
       "seven": "seven-"}

def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        text = FIX.get(w["text"], w["text"])
        cur.append({"t": text, "s": round(w["start"], 2), "e": round(w["end"], 2)})
        if text[-1] in ".,?!" or len(cur) == 3:
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return groups

SFX = [  # (file, time, volume)
    ("pop", 0.24, .55), ("impact", 2.08, .8), ("whoosh", 4.8, .5), ("thud", 5.6, .8),
    ("sweep", 7.55, .4), ("whoosh", 8.96, .5), ("tick", 10.24, .7), ("pop", 12.4, .6),
    ("pop", 13.28, .6), ("pop", 14.16, .6), ("impact", 15.56, .8), ("sweep", 16.9, .4),
    ("impact", 18.52, .9), ("shimmer", 18.6, .35), ("whoosh", 19.96, .5), ("whoosh", 20.93, .5),
    ("whoosh", 21.96, .5), ("whoosh", 23.48, .5), ("popup", 24.84, .5), ("whoosh", 26.36, .5),
    ("check", 27.78, .7), ("check", 28.42, .7), ("check", 29.06, .7), ("check", 30.02, .7),
    ("thud", 32.9, .85), ("impact", 34.74, .9), ("whoosh", 35.94, .5), ("impact", 37.86, .9),
    ("popup", 39.78, .6),
]

audio = "\n".join(
    f'<audio id="sfx{i}" src="assets/sfx/{f}.wav" data-start="{t}" data-volume="{v}"></audio>'
    for i, (f, t, v) in enumerate(SFX)
)

html = (HERE / "template.tpl").read_text()
html = html.replace("/*CAPTIONS*/", json.dumps(caption_groups(), ensure_ascii=False))
html = html.replace("<!--AUDIO-->", audio)
(HERE / "index.html").write_text(html)
print("index.html written,", len(SFX), "sfx cues")
