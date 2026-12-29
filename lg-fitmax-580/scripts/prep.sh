#!/bin/sh
# usage: sh scripts/prep.sh <folder with the 16 original clips>   -> public/video/c01..c16.mp4 (1080x1920) + public/img/front.jpg
# Uniform lanczos upscale + light denoise/sharpen/grade. No AI reconstruction, no stretching: the product stays as filmed.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/video public/img public/audio
i=0
for p in 609abfae 195e9b8d 134a6af1 9d2fac21 61c51257 2d23b91e b0b3028d 7d122343 d7c8cbe8 86fc98c6 bdbcc670 90303fd0 231f44ec 8aaee812 c6bf71ac 7afa99a5; do
  i=$((i+1)); n=$(printf %02d $i)
  ffmpeg -v error -y -i "$1"/$p-*.mp4 -an -vf "hqdn3d=1.5:1.5:3:3,scale=1080:-2:flags=lanczos+accurate_rnd,crop=1080:1920,unsharp=5:5:0.7:3:3:0.0,eq=contrast=1.05:saturation=1.07:gamma=0.99" -c:v libx264 -preset slow -crf 15 -g 15 -pix_fmt yuv420p public/video/c$n.mp4
done
ffmpeg -v error -y -ss 1.0 -i public/video/c16.mp4 -frames:v 1 -q:v 2 public/img/front.jpg
