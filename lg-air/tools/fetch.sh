#!/bin/sh
# Official LG Malaysia product photos -> assets/ (LG copyright, not committed: public repo)
set -e
mkdir -p "$(dirname "$0")/../assets" && cd "$(dirname "$0")/../assets"
b=https://www.lg.com/content/dam/channel/wcms/my/images/puricare
curl -sfS --max-time 60 -o wd518-white.jpg "$b/wd518an_agyrlml_eaml_my_c/gallery/D-04.jpg"
curl -sfS --max-time 60 -o wd516-navy.jpg "$b/wd516an_anvrlml_eaml_my_c/gallery/D2.jpg"
