#!/bin/sh
# usage: sh scripts/prep.sh <folder with the 16 original .MOV clips> <folder with presenter 1.webp 2.webp 3.webp>
# -> public/video/<IMG number>.mp4 (1080x1920, 60 fps kept for slow motion) + public/img + public/audio/knock.wav. Uniform scale and a light grade only.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/video public/img public/audio
SRC="$1"; export SRC
printf '%s\n' 3527 3528 3529 3531 3532 3534 3536 3537 3539 3541 3546 3548 3549 3553 3555 3556 | xargs -P 2 -I{} sh -c 'ffmpeg -v error -y -i "$SRC"/*IMG_{}.MOV -an -vf "scale=1080:-2:flags=lanczos,crop=1080:1920,unsharp=5:5:0.4:3:3:0,eq=contrast=1.05:saturation=1.08" -c:v libx264 -preset fast -crf 16 -g 15 -pix_fmt yuv420p public/video/{}.mp4'
ffmpeg -v error -y -ss 0.1 -t 0.6 -i "$SRC"/*IMG_3534.MOV -vn -af "highpass=f=90,afade=t=out:st=0.45:d=0.15" -ac 1 -ar 48000 public/audio/knock.wav
python3 scripts/presenter.py "$2"
python3 scripts/fridge.py
