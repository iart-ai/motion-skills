#!/bin/sh
# usage: sh scripts/prep.sh <folder with the 16 original .MOV clips> <pioneer logo> <lg subscribe logo>
# -> public/video/<IMG number>.mp4 (1080x1920, 30 fps) + public/img. Uniform scale and a light grade only: the product stays as filmed.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/video public/img public/audio
for n in 3462 3465 3467 3468 3470 3471 3475 3477 3478 3479 3481 3482 3488 3489 3496 3497; do
  ffmpeg -v error -y -i "$1"/*IMG_$n.MOV -an -vf "fps=30,scale=1080:-2:flags=lanczos,crop=1080:1920,unsharp=5:5:0.4:3:3:0,eq=contrast=1.05:saturation=1.05" -c:v libx264 -preset medium -crf 15 -g 15 -pix_fmt yuv420p public/video/$n.mp4
done
ffmpeg -v error -y -ss 0.5 -i public/video/3462.mp4 -frames:v 1 -q:v 2 public/img/front.jpg
ffmpeg -v error -y -i "$2" -vf "crop=1666:590:185:257" public/img/pioneer.png
ffmpeg -v error -y -i "$3" public/img/lgsubscribe.png
python3 scripts/cutout.py
