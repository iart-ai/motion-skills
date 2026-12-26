#!/bin/sh
# Full build -> out/lg-dualcool-tiktok.mp4 (1080x1920, 30 fps, 48.3 s)
# needs: ffmpeg; node + playwright; pip install numpy scipy pillow onnxruntime "rembg[cpu]" opencv-python-headless
set -e
cd "$(dirname "$0")"
PY=${PY:-python3}
P=../jannah-lg-site/public/img/p
mkdir -p out assets/fonts assets/raw
for n in 09 12 18 24; do cp $P/ac$n-1.jpg assets/raw/ac$n.jpg; done
cp $P/ac09-3.jpg assets/raw/ac09_open.jpg
[ -f assets/ac/ac24.png ] || $PY tools/cutouts.py
[ -f assets/logo.png ] || curl -sfS -o assets/logo.png https://www.lg.com/content/dam/channel/wcms/my/lg-subscribe/images/LG-Subscribe-Logo.png
cp ../lg-fridge/fonts/display.otf ../lg-fridge/fonts/ui.otf assets/fonts/
[ -f assets/fonts/anton.ttf ] || curl -sfS -o assets/fonts/anton.ttf https://fonts.gstatic.com/s/anton/v27/1Ptgg87LROyAm0K0.ttf
[ -f assets/fonts/type.ttf ] || curl -sfS -o assets/fonts/type.ttf "$(curl -sfS 'https://fonts.googleapis.com/css2?family=Courier+Prime:wght@700' | grep -o 'https://[^)]*\.ttf' | head -1)"
node tools/render.js
$PY tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 22 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-dualcool-tiktok.mp4
ffmpeg -v error -i out/lg-dualcool-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv=p=0 out/lg-dualcool-tiktok.mp4
