#!/bin/sh
# usage: sh scripts/combo_build.sh <lg-subscribe-cta skill folder>     renders every version into ../output/lg-double-ohsem-combo-2027/ (not in git)
# BROWSER=/path/to/chromium uses an installed browser instead of Remotion's download.
set -e
cd "$(dirname "$0")/.."
D=../output/lg-double-ohsem-combo-2027; mkdir -p "$D/audio" "$D/assets" out
B=${BROWSER:+--browser-executable=$BROWSER}
for s in Map End; do npx remotion still src/index.ts ComboCta$s out/combo-cta-$(echo $s | tr ME me).png $B --log=error; done
one() { # name, props
  npx remotion render src/index.ts Combo "out/$1.mp4" --props="$2" --codec=h264 --crf=17 --audio-codec=aac --audio-bitrate=256k --log=error $B
  python3 scripts/combo_repair.py "out/$1.mp4" "$2"
  sh scripts/combo_finish.sh "$SKILL" "out/$1.mp4" "$D/LG-Double-Ohsem-Combo-$1.mp4"; echo "$1 done"
}
SKILL=$1
one TikTok '{"captions":true,"lift":0}'
one Reels '{"captions":true,"lift":60}'
one Clean '{"captions":false,"lift":0}'
cp public/audio/combo/voiceover.wav public/audio/combo/music.wav "$D/audio/"
cp public/audio/combo/captions.srt "$D/LG-Double-Ohsem-Combo.srt"
mkdir -p "$D/assets/images" "$D/assets/footage" "$D/assets/voice-takes"
cp public/img/combo/*.png "$D/assets/images/"; cp public/video/wd518.mp4 public/video/b257.mp4 public/video/wt1410.mp4 "$D/assets/footage/"; cp public/audio/combo/vo?.mp3 "$D/assets/voice-takes/"
ffmpeg -v error -y -i "$D/LG-Double-Ohsem-Combo-TikTok.mp4" -vf scale=540:-2 -c:v libx264 -crf 26 -c:a aac -b:a 128k -movflags +faststart "$D/preview-540p.mp4"
ffmpeg -v error -y -i "$D/LG-Double-Ohsem-Combo-TikTok.mp4" -vf "fps=1/2.8,scale=270:-1,tile=10x2:padding=6:color=white" -frames:v 1 "$D/preview-sheet.jpg"
# the project itself, runnable after npm install
rm -rf "$D/remotion-project.zip"; git ls-files -co --exclude-standard . > out/files.txt; find public -type f \( -path '*combo*' -o -name 'wd518.mp4' -o -name 'b257.mp4' -o -name 'wt1410.mp4' \) >> out/files.txt
python3 - "$D/remotion-project.zip" <<'P'
import sys, zipfile
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
    for f in open('out/files.txt').read().split('\n'):
        if f: z.write(f)
P
