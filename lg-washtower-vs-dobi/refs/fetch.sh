#!/bin/sh
# Official LG Malaysia gallery images (LG copyright: reference and authorised use only, not committed).
cd "$(dirname "$0")" || exit 1
U=https://www.lg.com/content/dam/channel/wcms/my/image-update/washing-machine
for n in 1 2 3; do curl -fsS -o nhba-$n.jpg "$U/wt2520nhba-ablreml/gallery/2010x1334/wt2520nhba-2010x1334-$n.jpg"; done
P=$U/wt2520nhegr-abgreml/gallery-new/2010x1334/washtower-wt-2025-w1s3cvkk2hm-wt2520nhegr-my-beige-green
for s in 01-front-lightoff 03-frontopen 08-side 11-panelon; do curl -fsS -o nhegr-$s.jpg "$P-$s.jpg"; done
