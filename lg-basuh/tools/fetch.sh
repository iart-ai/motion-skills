#!/bin/sh
# Official LG Malaysia product photos -> assets/g-*.jpg (LG copyright, not committed: public repo)
set -e
mkdir -p "$(dirname "$0")/../assets" && cd "$(dirname "$0")/../assets"
base=https://www.lg.com/content/dam/channel/wcms/my/image-update/washing-machine
curl -sfS --max-time 60 -o g-wt25.jpg "$base/wt2520nhegr-abgreml/gallery-new/2010x1334/washtower-wt-2025-w1s3cvkk2hm-wt2520nhegr-my-beige-green-01-front-lightoff.jpg"
curl -sfS --max-time 60 -o g-wt14.jpg "$base/wt1410nhb-apbrpml/gallery/450x450/wt2520nhba-450x450-1.jpg"
curl -sfS --max-time 60 -o g-wd11.jpg "$base/fx1411r5wr-agwreml/gp1/gallery/450x450/front-loading-washing-machine-gvx-2026-fx1411r5wr-id-essencewhite-01-11kg-front.jpg"
