#!/bin/sh
# Final FFmpeg pass: loudness to -14 LUFS (YouTube/Instagram), true peak -1 dB,
# H.264 high profile, 1080x1920, 30 fps, yuv420p, faststart for upload.
# Usage: sh pipeline/scripts/post.sh out/<story>_<lang>.mp4
set -e
IN="$1"; OUT="${IN%.mp4}_final.mp4"
ffmpeg -y -i "$IN" \
  -vf "scale=1080:1920:flags=lanczos,format=yuv420p" -r 30 \
  -c:v libx264 -profile:v high -preset slow -crf 17 -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1:LRA=9" -c:a aac -b:a 192k -ar 48000 \
  "$OUT"
echo "$OUT"
