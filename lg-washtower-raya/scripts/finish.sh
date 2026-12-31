#!/bin/sh
# usage: sh scripts/finish.sh <lg-subscribe-cta skill folder>   out/main.mp4 + out/cta-*.png -> out/LG-WashTower-Raya-Double-Ohsem.mp4
# Joins the 8 s LG Subscribe CTA, then lays the presenter and name over it (seconds into the CTA): map 0-5.3, "SEWA KAT SINI!" 3.5-5.3, closing screen from 5.6.
set -e
cd "$(dirname "$0")/.."
python3 "$1/scripts/add_cta.py" out/main.mp4 -k RAYA -t "untuk harga promo" -o out/joined.mp4
C=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/joined.mp4 | awk '{print $1 - 8}')
Y=scale=out_color_matrix=bt709:out_range=tv,format=yuva420p      # without this ffmpeg mixes the PNGs with BT.601 and the reds shift
ffmpeg -v error -y -i out/joined.mp4 -i out/cta-map.png -i out/cta-here.png -i out/cta-end.png -filter_complex "\
[1:v]$Y[map];[2:v]$Y[here];[3:v]$Y[end];\
[0:v][here]overlay=x='1100*pow(1-min(1,(t-$C-3.5)/0.27),3)':y=0:enable='between(t,$C+3.5,$C+5.3)':format=yuv420[a];\
[a][map]overlay=0:0:enable='between(t,$C-0.001,$C+5.3)':format=yuv420[b];\
[b][end]overlay=x=0:y='900*pow(1-min(1,(t-$C-5.55)/0.35),3)':enable='gte(t,$C+5.55)':format=yuv420[v]" -map "[v]" -map 0:a \
  -c:v libx264 -preset medium -crf 18 -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart out/LG-WashTower-Raya-Double-Ohsem.mp4
rm out/joined.mp4
