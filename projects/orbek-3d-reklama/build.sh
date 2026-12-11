#!/bin/sh
# Rebuild the Orbek pump ad (9:16, 1080x1920, 30 fps).
# usage: sh build.sh /path/to/original_orbek_reels.mp4   (its voice track and last 5 s card are reused)
set -e
SRC="$1"; cd "$(dirname "$0")"; OUT=out; mkdir -p $OUT
[ -d node_modules/three ] || npm i --no-save three@0.170.0
python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & SRV=$!
sleep 1
node render.mjs video $OUT/p0.mp4 0 250 & node render.mjs video $OUT/p1.mp4 250 500 & node render.mjs video $OUT/p2.mp4 500 750 & wait %2 %3 %4 2>/dev/null || wait
kill $SRV
ffmpeg -v error -y -ss 25 -i "$SRC" -t 5 -an -c:v libx264 -crf 16 -pix_fmt yuv420p -r 30 $OUT/card.mp4
printf "file p0.mp4\nfile p1.mp4\nfile p2.mp4\nfile card.mp4\n" > $OUT/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $OUT/list.txt -c copy $OUT/video.mp4
ffmpeg -v error -y -i $OUT/video.mp4 -i "$SRC" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $OUT/orbek-nasos-3d.mp4
echo "done: $OUT/orbek-nasos-3d.mp4"
