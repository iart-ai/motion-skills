#!/bin/sh
# usage: sh scripts/prep.sh <folder with the 10 original clips *IMG_29xx.mp4> <folder with presenter 1..4.webp, Pioneer logo 5.webp, LG Subscribe logo 6.webp>
# -> public/video/<IMG number>.mp4 (1080x1920, 60 fps kept for slow motion) + public/img. Uniform scale and a light grade only.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/video public/img public/audio
SRC="$1"; export SRC
printf '%s\n' 2967 2968 2969 2970 2971 2973 2974 2975 2976 2977 | xargs -P 4 -I{} sh -c 'ffmpeg -v error -y -i "$SRC"/*IMG_{}.mp4 -an -vf "scale=1080:-2:flags=lanczos,crop=1080:1920,unsharp=5:5:0.4:3:3:0,eq=contrast=1.05:saturation=1.08" -c:v libx264 -preset fast -crf 16 -g 15 -pix_fmt yuv420p public/video/{}.mp4'
convert "$2/5.webp" -trim +repage -resize 800x PNG32:public/img/pioneer.png
cp "$2/6.webp" public/img/lg-subscribe.webp
python3 scripts/presenter.py "$2"
python3 scripts/products.py
