#!/bin/sh
# Full build -> out/lg-jaga-washer-tiktok.mp4 (1080x1920, 30 fps, 50 s)
# needs: ffmpeg; node + playwright; pip install numpy scipy pillow "rembg[cpu]"; SKILL=<paper-explainer skill folder>
set -e
cd "$(dirname "$0")"
PY=${PY:-python3}
mkdir -p out assets/skill assets/fonts
if [ ! -f assets/skill/sky.jpg ]; then
  S=${SKILL:?set SKILL to the paper-explainer skill folder}/assets
  for f in sky.jpg watercolor.jpg bluepaper.jpg desk.jpg black_top.webp black_bot.webp sheet_cream.webp sheet_blue.webp; do cp "$S/img/$f" assets/skill/; done
  cp "$S/fonts/InterTight-Variable.ttf" assets/skill/
fi
font() { [ -f "assets/fonts/$1" ] || curl -sfS -o "assets/fonts/$1" "$(curl -sfS "https://fonts.googleapis.com/css2?family=$2" | grep -o 'https://[^)]*\.ttf' | head -1)"; }
font mono.ttf Courier+Prime:wght@700
[ -f assets/st/wt2520.webp ] || $PY tools/assets.py
cp ../lg-penapis-air/tools/render.js ../lg-penapis-air/tools/audio.py tools/   # same renderer and mixer, not duplicated in git
node tools/render.js
$PY tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 21 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-jaga-washer-tiktok.mp4
ffmpeg -v error -i out/lg-jaga-washer-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv=p=0 out/lg-jaga-washer-tiktok.mp4
