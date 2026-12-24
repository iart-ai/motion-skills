#!/bin/sh
# Official LG Malaysia gallery photos of GC-B257KLJR -> assets/g-*.jpg (not committed: public repo)
set -e
cd "$(dirname "$0")/../assets"
base=https://www.lg.com/content/dam/channel/wcms/my/image-update/refrigerators/gc-b257kljr-apyrlml/gallery/2010/side-by-side-vs6-ck-2025-gsbc40pype-gallery
for v in front frontopen frontopen-food frontrightopen-food leftside display drawer handle; do
  curl -sfS --max-time 60 -o g-$v.jpg "$base-$v-vari-01.jpg"
done
