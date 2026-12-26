# Cara pilih penapis air ikut family — 9:16, 50 s (Malay, TikTok), Blender

```sh
sh render.sh    # -> out/lg-air-tiktok.mp4 and out/lg-air.blend
```

- `film.py` — every scene, built and rendered in Blender (Workbench engine, no GPU needed): extruded bouncing text,
  infographics, character poses, original LG product photos, water-wave transitions, word-by-word captions.
  It also bakes the motion into keyframes and saves a packed `.blend` with the sound in its sequencer.
- `film.json` — scene starts and voice-over word timings.
- `audio/vo.mp3` — ElevenLabs v4, voice `JUcmMscRoK44lYS1HbIG`. Music and SFX are synthesised by `tools/audio.py`.
- `tools/upscale.py`, `tools/cutouts.py` — presenter sheet (512 px) -> 2048 px (Real-ESRGAN) -> 15 pose cut-outs.
  The upscaler redraws fine detail, and `cutouts.py` removes the small chest badge it garbles.
- `assets/` (not in git, public repo): `sheet.png`, `logo-subscribe.webp`, `logo-pioneer.webp`, LG photos via `tools/fetch.sh`.
  The pink WD518AN photo is read from `jannah-lg-site/public/img/p/wd518-3.jpg`.

## Claims on screen (checked 26 Dec 2026)
- Tankless, 4-stage All-Puri (WQA certified), 9 heavy metals, norovirus, UF pore 0.1–0.3 µm, hot/cold/ambient,
  17 cm slim: lg.com/my product pages for
  [WD518AN](https://www.lg.com/my/lg-subscribe/water-purifiers/wd518an-agyrlml/) and
  [WD516AN](https://www.lg.com/my/water-purifiers/water-purifiers/wd516an/). The norovirus figure is LG's internal test.
- Promo: the owner's `lgsubscribe4u.my/data/promo.json` (price card V012027, 17 Dec 2026 – 31 Mar 2027):
  RM8/month for the first 12 months, then RM70, on the 7-year Self Service plan. Other plans cost more
  (RM10 Combine, RM11 Regular Visit). Expires with the promo.
- Subscribe benefits (no deposit, free delivery and installation): the presenter sheet, and the owner's earlier
  confirmations for fridges and washers. Filter and service terms depend on the plan.
- CTA: showroom address from `lgsubscribe4u.my`. The reference site lgsubscribe.com refused automated access.
