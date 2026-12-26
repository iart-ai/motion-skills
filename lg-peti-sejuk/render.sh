#!/bin/sh
# Full build -> out/lg-peti-sejuk-tiktok.mp4 (1080x1920, 30 fps, 50 s)
# needs: assets/{sheet.png,logo-subscribe.webp,logo-pioneer.webp}; ffmpeg; node + playwright;
#   pip install numpy scipy pillow onnxruntime "rembg[cpu]" opencv-python-headless
# and, for the first build, a Real-ESRGAN x4 ONNX model: ESRGAN=path/to/model.onnx sh render.sh
set -e
cd "$(dirname "$0")"
PY=${PY:-python3}
mkdir -p out assets/fonts
[ -f assets/sheet-hd.png ] || $PY tools/upscale.py "$ESRGAN"
[ -f assets/cut/p-love.png ] || $PY tools/cutouts.py
[ -f assets/raw/GC-B257KLJR.jpg ] || sh tools/fetch.sh
[ -f assets/fridge/GC-B257KLJR.png ] || $PY tools/fridges.py
cd assets/fonts
[ -f anton.ttf ] || curl -sfS -o anton.ttf https://fonts.gstatic.com/s/anton/v27/1Ptgg87LROyAm0K0.ttf
[ -f marker.ttf ] || curl -sfS -o marker.ttf https://fonts.gstatic.com/s/permanentmarker/v16/Fh4uPib9Iyv2ucM6pGQMWimMp004Hao.ttf
[ -f ui.otf ] || cp ../../../lg-fridge/fonts/ui.otf .
cd ../..
node tools/render.js
$PY tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 22 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-peti-sejuk-tiktok.mp4
ffmpeg -v error -i out/lg-peti-sejuk-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv=p=0 out/lg-peti-sejuk-tiktok.mp4
