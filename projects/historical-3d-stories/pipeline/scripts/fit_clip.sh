#!/bin/sh
# Normalise a generated clip: crop/scale to 1080x1920, 30 fps, drop audio.
# If the clip is shorter than the shot, slow it down to fit (max 1.35x slower).
# Usage: sh pipeline/scripts/fit_clip.sh raw.mp4 stories/<id>/clips/shot-XX.mp4 <shot-seconds>
set -e
IN="$1"; OUT="$2"; NEED="$3"
HAVE=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
F=$(python3 -c "h=float('$HAVE');n=float('$NEED');print(min(1.35,max(1.0,n/h)))")
mkdir -p "$(dirname "$OUT")"
ffmpeg -loglevel error -y -i "$IN" -an \
  -vf "setpts=${F}*PTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
  -c:v libx264 -crf 16 -pix_fmt yuv420p "$OUT"
echo "$OUT (x$F)"
