# prep-new.sh: audio clean-up, tightened EDL and the cleaned two-camera cut for the fresh reels r16-r21.
# Progress shows on Render Control through the watched reels folder.
V="${NORA_PY:?set NORA_PY to the faster-whisper venv python}"
for k in r16 r17 r18 r19 r20 r21; do
  echo "=== $k $(date +%T)"
  "$V" audio.py $k 2>&1 | tail -2 || continue
  ONLY=$k node edl.mjs 2>&1 | tail -1
  "$V" cut.py $k 2>&1 | tail -2
  ls -la $k/rough-clean.mp4 2>&1 | tail -1
done
echo ALLDONE
