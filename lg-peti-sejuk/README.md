# 5 cara pilih peti sejuk ikut family — 9:16, 50 s, animasi kolaj (Malay, TikTok)

```sh
sh render.sh    # -> out/lg-peti-sejuk-tiktok.mp4
```

- `film.js` + `index.html` — paper-collage, stop-motion style canvas animation: torn paper, cut-out stickers,
  3D headlines on paper plates, infographics, one-line captions. Words sit still and straight; `tools/render.js` prints
  any that overlap or leave the frame. `seek(t)` draws one frame.
- `film.json` — scene starts, voice-over pieces and word timings, and the 8 fridge models (capacity, size, price).
- `audio/vo.mp3` — ElevenLabs v4, voice `JUcmMscRoK44lYS1HbIG`; the "lapan model" line is a second take spliced in.
  Music and SFX are synthesised by `tools/audio.py`.
- `tools/upscale.py`, `tools/cutouts.py` — presenter sheet (512 px) -> 2048 px (Real-ESRGAN) -> pose cut-outs, with the
  garbled chest badge replaced by the Pioneer logo. `tools/fetch.sh`, `tools/fridges.py` — LG gallery photos -> cut-outs.
- `assets/` (not in git, public repo): `sheet.png`, `logo-subscribe.webp`, `logo-pioneer.webp`; the rest is generated.

## Claims on screen (checked 26 Dec 2026)
- Models, capacity, size: `lgsubscribe4u.my/data/{products,specs}.json` (LG.com data). The white GV-K25FFGER (612 L)
  is left out at the owner's request.
- Prices: `lgsubscribe4u.my/data/promo.json`, price card V012027 (17 Dec 2026 – 31 Mar 2027), maintenance visit every
  24 months. Expires with the promo. Models not on that card (GRTF622PQHR, GC-B24FFCPB, GC-L257KQKR) show "tanya harga".
- Subscribe benefits (no deposit, care included, 5/7-year warranty over the contract, yours at the end): the website's
  own text. Free delivery and installation: the presenter sheet and the owner's earlier confirmation for fridges.
- The family-size litres in tip 1 are a rough guide, labelled as such on screen.
- The reference site lgsubscribe.com refused automated access (403).
