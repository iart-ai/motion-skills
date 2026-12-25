#!/bin/sh
# Full build -> out/lg-basuh-tiktok.mp4 (1080x1920, 30 fps, 79 s)
# needs: assets/sheet-hd.jpg (product photos are fetched); pip install numpy scipy pillow opencv-python-headless "rembg[cpu]"; node playwright; ffmpeg
set -e
cd "$(dirname "$0")"
mkdir -p out
[ -f assets/cut/p-love.png ] || python3 tools/cutouts.py
[ -f assets/g-wd11.jpg ] || sh tools/fetch.sh
node tools/render.js
python3 tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-basuh-tiktok.mp4
ffmpeg -v error -i out/lg-basuh-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height -show_entries format=duration -of csv=p=0 out/lg-basuh-tiktok.mp4
