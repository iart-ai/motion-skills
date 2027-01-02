# LG WashTower 25/20kg + 14/10kg, Raya Double Ohsem promo (Remotion, 1080×1920, 30 fps, 58 s + 8 s CTA)

```bash
npm install
sh scripts/prep.sh <folder with the 10 original IMG_29xx.mp4> <folder with presenter 1..4.webp, 5.webp and 6.webp logos>   # needs rembg, ImageMagick
npm run audio     # needs public/audio/vo1..vo9.mp3, numpy, scipy, ffmpeg
npm run render    # -> out/main.mp4
python3 scripts/check.py out/main.mp4   # fails on stale paper tiles
npm run labels    # -> out/cta-*.png (presenter and name over the CTA)
npm run finish -- <lg-subscribe-cta skill folder>   # -> out/LG-WashTower-Raya-Double-Ohsem.mp4
```

`public/` (footage, presenter, voice, logos) is not in git because the repo is public.

- All 10 clips are used. They show the 25/20kg only; the 14/10kg is LG's product photo.
- The presenter and the name plate are on screen from the first frame to the last, CTA included. Photo 1 is not used: the hair is cut off in the photo.
- `src/timeline.json`: scene lengths, voice offsets, paper colour and SFX cues, read by the picture and `scripts/audio.py`.
- `src/captions.tsx`: word times come from ElevenLabs. New takes need new times.
- Voice: ElevenLabs `eleven_v4`, voice `JUcmMscRoK44lYS1HbIG`, one take per scene, played at 1.2×.

## Claims (checked 2026-12-31)

| Claim | Source |
|---|---|
| Promo 1-30 Jan 2027; 25/20kg: 7 years RM30 (months 1-8, was RM250), 5 years RM32 (months 1-6, was RM270); 14/10kg: 7 years RM20 (months 1-8, was RM169), 5 years RM23 (months 1-6, was RM189) | Client's promo flyers. Take the video down after 30 Jan 2027 |
| 25 kg wash / 20 kg dry; 14 kg wash / 10 kg dry | lg.com/my LG Subscribe pages, [WT2520NHEGR](https://www.lg.com/my/lg-subscribe/washer-dryers/wt2520nhegr/lgsubscribe/), [WT1410NHB](https://www.lg.com/my/lg-subscribe/washer-dryers/wt1410nhb/lgsubscribe/) |
| 14/10kg: 600 × 1655 × 660 mm | Same page, specs |
| 25/20kg: 700 × 1890 × 830 mm | Not on the LG Malaysia page. LG Thailand (WT2520NHEG) and Malaysian dealer pages agree |
| Duvet mode; AI Wash picks the wash by fabric | Unit's own display in IMG_2969; AI DD on the LG page |
| Detergent and softener drawer | IMG_2971. The 14/10kg has no ezDispense, so it is said of the 25/20kg only |
| 10-year warranty, motor and heat pump | LG page; sticker in IMG_2970 |

# Second film here: Double Ohsem, 3-product combo (composition `Combo`, 47 s + 8 s CTA)

Same project, same paper kit (`src/ui.tsx`). Its own files: `src/combo/`, `scripts/combo_*`, `public/{video,img/combo,audio/combo}` (not in git).

```bash
python3 -I scripts/combo_prep.py <raw clips> <presenter 1..4.webp> ../lg-subscribe-ad/public/img/logo.jpg   # needs rembg
python3 scripts/combo_audio.py                      # voice + synthesised music and SFX -> mix.wav, captions.srt, talk.json
sh scripts/combo_build.sh <lg-subscribe-cta skill folder>   # -> ../output/lg-double-ohsem-combo-2027/
```

- `src/combo/timeline.json` drives everything: scene lengths, word times from ElevenLabs, named beats (picture) and SFX on those beats (audio). New takes need new times.
- `src/combo/parts.tsx`: `Cut` (product cut-out), `Torn` (footage in torn paper), `Host` (presenter, moves with the voice level), `Usp`, `Price`, `Header`, `Arrow`, icons.
- `scripts/combo_repair.py` runs after every render: Chromium now and then loses raster tiles on one frame (seen at 30.1 s). It finds such frames and renders them again.
- Props: `captions` (false = clean version), `lift` (pixels the picture moves up; Reels covers more of the bottom).
- SPX: the repo has no SPX setup, and SPX Graphics plays live HTML overlays, so it has no part in a rendered MP4. All graphics are Remotion components.
- The tower footage shows an old hand-written RM23 tag. It stays under the header band or the `WT14/10KG` label. Keep it covered when you move a shot.

| Claim | Source (checked 2027-01-02) |
|---|---|
| RM8 + RM10 + RM20 = RM38 a month, first 8 months, 1-30 Jan 2027; zero deposit, free delivery, installation and service | Client's brief and poster. Price after month 8 is not given, so the film does not say it |
| WD518AN: 4-stage All-Puri filter, auto sterilization, hot/ambient/cold, ThinQ | Cards and panel in the footage |
| WD518AN: tankless; WT14/10: TurboWash 360, Dual Inverter Heat Pump | Client's brief. AI DD, ThinQ and 14/10 kg are also on lg.com/my |
| B257: LinearCooling, Multi Air Flow, Smart Inverter Compressor | [lg.com/my GC-B257KLJR](https://www.lg.com/my/lg-subscribe/refrigerators/gc-b257kljr/lgsubscribe/) |
| B257 665L | Client's poster. LG's page says 664 L, hence the asterisk |
