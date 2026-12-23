#!/bin/sh
# Full build -> out/lg-subscribe-88.mp4 (1080x1920, 30 fps)
set -e
cd "$(dirname "$0")"
python3 tools/cutouts.py
rm -rf out/frames out/frames-feed out/lg88-*.mp4
node tools/render.js
FEED=1 node tools/render.js
python3 tools/audio.py
AF=loudnorm=I=-14:TP=-1.5:LRA=11
AV="-ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart"
for p in reels feed; do
  if [ $p = feed ]; then V=out/silent-feed.mp4; CROP=crop=1080:1350:0:180; else V=out/silent.mp4; CROP=null; fi
  ffmpeg -v error -y -i $V -i out/mix.wav -vf $CROP -c:v libx264 -crf 19 -pix_fmt yuv420p -af $AF $AV out/lg88-$p-penuh.mp4
  ffmpeg -v error -y -i $V -i out/mix-short.wav -vf "$(cat out/short.filter),$CROP" -r 30 -c:v libx264 -crf 19 -pix_fmt yuv420p -af $AF $AV out/lg88-$p-pendek.mp4
done
for f in out/lg88-*.mp4; do ffmpeg -v error -i $f -f null - && echo "$f $(ffprobe -v error -select_streams v -show_entries stream=width,height -show_entries format=duration -of csv=p=0 $f | tr '\n' ' ')"; done
