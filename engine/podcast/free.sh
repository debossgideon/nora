#!/bin/sh
# wait until no HyperFrames render is running (ours or another session's)
while pgrep -f "hyperframes render" >/dev/null; do sleep 5; done
