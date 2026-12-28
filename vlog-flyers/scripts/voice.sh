#!/bin/sh
# usage: voice.sh in.mp4 public/voice.wav   (needs: pip install demucs)
set -e
t=$(mktemp -d)
ffmpeg -v error -i "$1" -ac 2 -ar 44100 "$t/full.wav"
python3 -m demucs --two-stems=vocals -n htdemucs -o "$t" "$t/full.wav"   # drops room noise and any bed
ffmpeg -v error -y -i "$t/htdemucs/full/vocals.wav" -af \
  "adeclip,highpass=f=85,afftdn=nr=10:nf=-42,agate=threshold=0.018:ratio=3:attack=8:release=180,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=140,loudnorm=I=-16:TP=-2:LRA=8" \
  -ar 48000 "$2"
rm -rf "$t"
