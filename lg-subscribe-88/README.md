# LG Subscribe — Promosi 88% (1080×1920, 30 fps, 49.9 s)

```sh
sh render.sh    # -> out/lg-subscribe-88.mp4  (needs playwright, ffmpeg, numpy, scipy, pillow)
```

- `film.json` — VO word timings, inserted pauses and scene starts (all in VO seconds). Picture and sound both read it.
- `film.js` + `index.html` — the animation; `seek(t)` draws one frame.
- `audio/vo.mp3` — ElevenLabs v4, voice `OKXs3meiBjKES3o87ubz`. Music and SFX are synthesised by `tools/audio.py`.

## Not in git (public repo)
Put these in `assets/` before rendering:
- `presenter-sheet.webp` — the Nurul Jannah sticker sheet (1254×1254).
- `topload.jpg` (tx2516dt5o) and `oled.jpg` (OLED evo G5 83") — LG Malaysia gallery photos from lg.com/my.

The other product photos come from `../jannah-lg-site/public/img`.

## Price claim
RM8/month = selected water purifier, 7-year self-service plan, first 12 months; RM70 after; promo ends 31 Mar 2027
(`jannah-lg-site/src/data/products.js`). Keep the footnote while RM8 is on screen.
