#!/bin/sh
# Full build -> out/lg-basuh-tiktok.mp4 (1080x1920, 30 fps, 50 s)
# needs: assets/sheet-hd.jpg; pip install numpy scipy pillow opencv-python-headless "rembg[cpu]"; node playwright; ffmpeg
set -e
cd "$(dirname "$0")"
mkdir -p out
[ -f assets/cut/p-love.png ] || python3 tools/cutouts.py
node tools/render.js
python3 tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-basuh-tiktok.mp4
ffmpeg -v error -i out/lg-basuh-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height -show_entries format=duration -of csv=p=0 out/lg-basuh-tiktok.mp4
