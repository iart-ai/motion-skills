# LG GC-G22FFQAB 508L InstaView: UGC + paper cut (Remotion, 1080×1920, 30 fps, 54.8 s + 8 s CTA)

```bash
npm install
sh scripts/prep.sh <folder with the 16 original .MOV clips> <folder with presenter 1.webp 2.webp 3.webp>   # needs rembg
npm run audio     # needs public/audio/vo1..vo8.mp3, numpy, scipy, ffmpeg
npm run render    # -> out/main.mp4
python3 scripts/check.py out/main.mp4   # fails on stale paper tiles
npm run labels    # -> out/labels.png (CTA shop photo and labels; needs the shop photo as public/img/store.jpg)
npm run finish -- <lg-subscribe-cta skill folder>   # -> out/LG-InstaView-508L-Kipmall-Bangi.mp4
```

`public/` (footage, presenter, voice, mix) is not in git because the repo is public.

- All 16 clips, in filming order: IMG_3527 to IMG_3556, plus a size scene cut out of IMG_3527 (`scripts/fridge.py`). The presenter is in every scene and on the CTA's last screen.
- `src/timeline.json`: scene lengths, voice offsets, paper colour and SFX cues, read by the picture and `scripts/audio.py`.
- `src/captions.tsx`: word times come from ElevenLabs. New takes need new times.
- Voice: ElevenLabs `eleven_v4`, voice `JUcmMscRoK44lYS1HbIG`, one take per scene, played at 1.2×.
- Music and SFX are synthesised in `scripts/audio.py`; the double knock in scene 3 is the real sound of IMG_3534.

## Claims (checked 2026-12-30)

From https://www.lg.com/my/lg-subscribe/refrigerators/gc-g22ffqab/ unless noted:

| Claim | Source |
|---|---|
| 508 L French Door, InstaView, knock twice to see inside | Title, key features |
| Cubed ice, water, crushed ice; UVnano helps keep the nozzle clean | Ice & water specs, key features |
| W 83.5 × H 178.7 × D 73 cm | "835 x 1787 x 730" |
| No plumbing; refillable tank | "No plumbing required"; FAQ on non-plumbed fridges |
| 10-year compressor warranty | "10-year warranty on compressor parts"; sticker in IMG_3528 |
| Automatic ice (Slim SpacePlus) | Specs |
| Hygiene Fresh+ reduces odour | "carbon filtration system to keep the inside of your fridge odor-free" |
| Folding shelf fits tall bottles | "1-step folding"; feature picture |
| 6 freezer drawers, 2 vegetable drawers | Seen in IMG_3541 and IMG_3555 |

No price is shown: none was supplied for this video.
