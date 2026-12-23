#!/bin/sh
# Full build -> out/lg-subscribe-88.mp4 (1080x1920, 30 fps)
set -e
cd "$(dirname "$0")"
python3 tools/cutouts.py
rm -rf out/frames
node tools/render.js
python3 tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-subscribe-88.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration,size -of compact out/lg-subscribe-88.mp4
