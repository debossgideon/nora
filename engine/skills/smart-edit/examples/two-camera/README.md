# Two-camera podcast reels

Used for YOUNGMONEY v2 (2026-12-18, five reels). Copy these files into the video's work folder, then change the
ranges, shots and overlay times: they are from that interview.

Folder layout: `sync.py`, `diarize.mjs`, `lev.py`, `turns.py` run in the project folder, next to `source.mov`
(camera 1, guest) and `cam2.mov` (camera 2, host), which can be symlinks. Everything else runs in a `v2/` folder inside it.

1. Extract the audio: `ffmpeg -i source.mov -vn audio/audio.mp3`, and `ffmpeg -i cam2.mov -vn -ac 1 audio/cam2.mp3`.
2. `python3 sync.py`: camera offset at several points. Put the offset and drift in `lev.py` and `cut.py` (`c2`).
   A negative cam2 time is the same match wrapped round: check it with a second, longer search.
3. `node diarize.mjs`, `python3 lev.py`, `python3 turns.py`: who speaks each word. Needs one mic per L/R channel.
4. `shots.mjs`: reel ranges and the camera plan ("1", "2" or "S" for split screen).
5. `python3 audio.py r1`, then `node edl.mjs`, then `python3 cut.py r1 audio` (voice only, to verify words) and
   `python3 cut.py r1` (4K picture). Run picture cuts one reel at a time.
6. `node recheck.mjs`: re-listen to doubtful words on the speaker's own mic.
7. `overlays.mjs`, `sh snap.sh r1 2,8,20`, `sh render.sh r1`, `sh qa.sh r1`.

`audio.py` holds its own copy of the ranges (with padding), so change them there too.
Needs: ffmpeg with zscale, Python 3 with numpy, DeepFilterNet, hyperframes, and the Deepgram key.
