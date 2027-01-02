#!/bin/sh
# usage: sh scripts/combo_finish.sh <lg-subscribe-cta skill folder> <main.mp4> <final.mp4>
# Joins the 8 s LG Subscribe CTA with the skill's own script, then lays the presenter over it (out/combo-cta-*.png): map 0-5.3 s, closing screen from 5.55 s.
set -e
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
python3 "$1/scripts/add_cta.py" "$2" -k COMBO -t "untuk pakej RM38" -o "$T/joined.mp4"
O="$(cd "$(dirname "$0")/.." && pwd)/out"
C=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/joined.mp4" | awk '{print $1 - 8}')
Y=scale=out_color_matrix=bt709:out_range=tv,format=yuva420p      # without this ffmpeg mixes the PNGs with BT.601 and the reds shift
ffmpeg -v error -y -i "$T/joined.mp4" -i "$O/combo-cta-map.png" -i "$O/combo-cta-end.png" -filter_complex "\
[1:v]$Y[map];[2:v]$Y[end];\
[0:v][map]overlay=x='-600*pow(1-min(1,(t-$C)/0.35),3)':y='8*sin((t-$C)*9)':enable='between(t,$C-0.001,$C+5.3)':format=yuv420[a];\
[a][end]overlay=x=0:y='900*pow(1-min(1,(t-$C-5.55)/0.35),3)':enable='gte(t,$C+5.55)':format=yuv420[v]" -map "[v]" -map 0:a \
  -c:v libx264 -preset medium -crf 18 -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "$3"
