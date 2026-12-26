#!/bin/sh
# Official LG Malaysia gallery photos -> assets/raw/*.jpg (LG copyright, not committed: public repo)
set -e
mkdir -p "$(dirname "$0")/../assets/raw" && cd "$(dirname "$0")/../assets/raw"
b=https://www.lg.com/content/dam/channel/wcms/my
r=/jcr:content/renditions/thum-1600x1062.jpeg
get() { curl -sfS --retry 2 --max-time 60 -o "$1.jpg" "$b/$2"; }
g=image-update/refrigerators/gxjb18jbqrc-aeprlmz/gallery/gallery/multi-door-vn5-2026-gxjb18jbqtd-gmbs30sdep-matteblack-gallery
get GXJB18JBQRC "$g-01-front-2010.jpg$r"
get GXJB18JBQRC_open "$g-02-frontopen-food-2010.jpg$r"
get GC-J257SQNW images/refrigerators/gc-j257sqnw_amcrlml_eaml_my_c/gallery/large01.jpg
f=images/rent-up/gn-f452pqak_aeprlml_eaml_my_c/gallery/1600/top-freezer-vt4-2024-gn-f452pqak-ltd46blma-ep
get GN-F452PQAK "$f-front-1600X1062.jpg$r"
get GC-G22FFQAB images/refrigerators/gc-g22ffqab_aeprlml_eaml_my_c/gallery/large01.jpg
get GC-L257KQKR "image-update/refrigerators/gc-l257kqkr/gallery/gallery-lg-com/2010x1334/01-HA-REF-VS6-L-Good-GC-L257KQKR-Front-2010x1334.jpg$r"
get GRTF622PQHR "image-update/refrigerators/grtf622pqhqr-aeprlml/gallery/gallery/top-freezer-vt1-2025-grtf622pqhqr-silver-gallery-01-front-view-2010.jpg$r"
get GC-B24FFCPB images/rent-up/refrigerators/gc-b24ffcpb_aevrlml_eaml_my_c/gallery/large01.jpg
get GC-B257KLJR image-update/refrigerators/gc-b257kljr-apyrlml/gallery/zoom-1044x1334/side-by-side-vs6-ck-2025-gsbc40pype-gallery-front-vari-01.jpg
