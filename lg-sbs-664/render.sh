#!/bin/sh
# Full build -> out/lg-sbs-664-tiktok.mp4 (1080x1920, 30 fps)
set -e
cd "$(dirname "$0")"
[ -f assets/g-front.jpg ] || sh tools/fetch.sh
python3 tools/cutouts.py
rm -rf out/fridge
python3 tools/blender.py > /dev/null
node tools/render.js
python3 tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-sbs-664-tiktok.mp4
ffmpeg -v error -i out/lg-sbs-664-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height -show_entries format=duration -of csv=p=0 out/lg-sbs-664-tiktok.mp4
