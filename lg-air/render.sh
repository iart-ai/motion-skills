#!/bin/sh
# Full build -> out/lg-air-tiktok.mp4 (1080x1920, 30 fps, 50 s) and out/lg-air.blend
# needs: assets/{sheet.png,logo-subscribe.webp,logo-pioneer.webp}; ffmpeg; Python 3.13 with
#   pip install bpy pillow numpy scipy fonttools onnxruntime "rembg[cpu]" opencv-python-headless
# and, for the first build, a Real-ESRGAN x4 ONNX model: ESRGAN=path/to/model.onnx sh render.sh
set -e
cd "$(dirname "$0")"
PY=${PY:-python3}
mkdir -p out
[ -f assets/sheet-hd.png ] || $PY tools/upscale.py "$ESRGAN"
[ -f assets/cut/p-love.png ] || $PY tools/cutouts.py
[ -f assets/wd516-navy.jpg ] || sh tools/fetch.sh
$PY film.py stills 1        # writes out/cues.json for the mixer
$PY tools/audio.py
$PY film.py blend
rm -rf out/f
# bpy segfaults after roughly 200 renders in one process: 100-frame batches, then retry whatever is missing
export PY
for try in 1 2 3; do
  seq 1 100 1401 | xargs -P2 -I{} sh -c '"$PY" film.py render {} $(({} + 99)) > /dev/null' || echo "a batch failed, retrying"
  [ "$(ls out/f | wc -l)" -eq 1500 ] && break
done
[ "$(ls out/f | wc -l)" -eq 1500 ]
ffmpeg -v error -y -framerate 30 -i out/f/%04d.jpg -i out/mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-air-tiktok.mp4
ffmpeg -v error -i out/lg-air-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv=p=0 out/lg-air-tiktok.mp4
