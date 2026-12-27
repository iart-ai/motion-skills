#!/bin/sh
# Full build -> out/lg-rumah-baru-tiktok.mp4 (1080x1920, 30 fps, ~50 s)
# needs: ffmpeg; node + playwright; pip install numpy scipy pillow opencv-python-headless "rembg[cpu]"
set -e
cd "$(dirname "$0")"
mkdir -p out assets/st assets/prod assets/fonts
font() { [ -f "assets/fonts/$1" ] || curl -sfS -o "assets/fonts/$1" "$(curl -sfS "https://fonts.googleapis.com/css2?family=$2" | grep -o 'https://[^)]*\.ttf' | head -1)"; }
font head.ttf Baloo+2:wght@800; font body.ttf Poppins:wght@600; font bold.ttf Poppins:wght@800
# LG's product photos: copied from the site / fetched from lg.com at build time, not committed here
for n in ac09-1 nu55-1 b257-1 wt1410-3 wd516-3 as30-3; do cp ../jannah-lg-site/public/img/p/$n.jpg assets/prod/; done
[ -f assets/prod/dw.jpg ] || curl -sfS -o assets/prod/dw.jpg https://www.lg.com/content/dam/channel/wcms/my/image-update/dishwasher/dfc335hm-abmreml/gallery/basic/free-standing-xd3-2024-dfc335hm-gallery-basic-large.jpg
[ -f assets/prod/dw-c.jpg ] || python3 -I tools/prep.py   # dw-c is the last file prep writes
python3 -I tools/voice.py
node tools/prices.mjs
node tools/render.js
python3 -I tools/audio.py
ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -c:v libx264 -crf 21 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.75:level=false \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/lg-rumah-baru-tiktok.mp4
ffmpeg -v error -i out/lg-rumah-baru-tiktok.mp4 -f null -
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -show_entries format=duration -of csv=p=0 out/lg-rumah-baru-tiktok.mp4
