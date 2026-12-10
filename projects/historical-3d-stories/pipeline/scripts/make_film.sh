#!/bin/sh
# One command on the Mac: voice -> timing -> score -> 3D film render -> final FFmpeg pass.
# Usage: sh pipeline/scripts/make_film.sh 01-temur-tomb uz
# Needs: ffmpeg, node (npm install done in pipeline/remotion), uzbek-vois studio for Gapiring
# (or pip3 install edge-tts for RU/EN and as fallback).
set -e
ID="$1"; LANG_="${2:-uz}"
cd "$(dirname "$0")/../.."
python3 pipeline/scripts/tts.py "$ID" "$LANG_"
python3 pipeline/scripts/build_story.py "$ID"
python3 pipeline/scripts/score.py "$ID" "$LANG_"
python3 pipeline/scripts/build_story.py "$ID"
NAME=$(echo "$ID" | sed 's/^[0-9]*-//; s/-.*//')   # 01-temur-tomb -> temur
cd pipeline/remotion
# WebGL films must render with one tab: with concurrency > 1 frames come out tiled and lose captions.
npx remotion render src/index.ts "Film-$NAME-$LANG_" "../../out/${ID}_${LANG_}.mp4" --concurrency=1 ${REMOTION_CHROME:+--browser-executable=$REMOTION_CHROME}
cd ../..
sh pipeline/scripts/post.sh "out/${ID}_${LANG_}.mp4"
