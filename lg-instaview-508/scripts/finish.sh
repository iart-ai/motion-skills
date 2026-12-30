#!/bin/sh
# usage: sh scripts/finish.sh <lg-subscribe-cta skill folder>   out/main.mp4 + out/labels.png -> out/LG-InstaView-508L-Kipmall-Bangi.mp4
# Joins the 8 s LG Subscribe CTA, then adds (seconds into the CTA): shop photo and labels on the map 3.4-5.45, presenter on the closing screen from 5.9.
set -e
cd "$(dirname "$0")/.."
python3 "$1/scripts/add_cta.py" out/main.mp4 -k LG -t "atau WhatsApp kami sekarang" -o out/joined.mp4
C=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/joined.mp4 | awk '{print $1 - 8}')
ffmpeg -v error -y -i out/joined.mp4 -i public/img/p2.png -i out/labels.png -filter_complex "[1:v]scale=540:-1[p];\
[0:v][2:v]overlay=x=0:y='1500*pow(1-min(1,(t-$C-3.4)/0.27),3)':enable='between(t,$C+3.4,$C+5.45)':format=auto[b];\
[b][p]overlay=x=(W-w)/2:y='H-h+h*pow(1-min(1,(t-$C-5.9)/0.35),3)':enable='gte(t,$C+5.9)':format=auto,format=yuv420p[v]" -map "[v]" -map 0:a \
  -c:v libx264 -preset medium -crf 18 -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart out/LG-InstaView-508L-Kipmall-Bangi.mp4
rm out/joined.mp4
