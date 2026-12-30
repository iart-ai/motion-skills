# LG GC-J257SQNW 635L Side by Side — LG Subscribe Kipmall Bangi (Remotion, 1080×1920, 30 fps, 59.5 s)

```bash
npm install
sh scripts/prep.sh <folder with the 16 original .MOV clips> <pioneer logo> <lg subscribe logo>
npm run audio    # needs public/audio/vo1..vo6.mp3, numpy, scipy, ffmpeg
npm run render   # -> out/LG-GC-J257SQNW-635L-Kipmall-Bangi.mp4
```

`public/` (footage, voice, mix, logos) is not in git because the repo is public.

- `src/timeline.json` — scene lengths, voice offsets and SFX cues, read by both the picture and `scripts/audio.py`.
- Voice: ElevenLabs `eleven_v4`, voice `JUcmMscRoK44lYS1HbIG`, one take per scene, played at 1.08×.
- Music and SFX are synthesised in `scripts/audio.py` (no third-party assets).
- `scripts/cutout.py` cuts the filmed fridge out of IMG_3462 for the paper-cut size, price and end scenes.

## Claims on screen (checked 2026-12-29)

All from the official page: https://www.lg.com/my/lg-subscribe/refrigerators/gc-j257sqnw/lgsubscribe/

| Claim | On the page |
|---|---|
| RM16/month for the first 6 months, normal price RM133/month | "~~RM 133.00~~ RM 16.00, applicable to the first 6 month(s)" |
| 5 years care, free repair during the subscription | "per month 5 years care"; "free repair services throughout your subscription period" (terms apply) |
| 635 L, matte black, side by side | Title and specs (footnote: 635 L is by EU standard) |
| W 91.3 × H 179 × D 73.5 cm | 913 x 1790 x 735 mm |
| Door-in-Door, DoorCooling+, LinearCooling ±0.5°C, UVnano, ThinQ Wi-Fi and door alert, Smart Inverter | Features, specs, FAQ |
| Automatic ice (Spaceplus), cubed and crushed ice, water, no plumbing | Ice & water specs |
| Freezer: 3 glass shelves, 2 drawers. Fridge: 4 door baskets, 2 vegetable boxes | Compartment specs |

Not used: **InstaView** (listed under Key Features, but the spec table says "InstaView: No").
