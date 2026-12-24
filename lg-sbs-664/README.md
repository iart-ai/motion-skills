# LG Side by Side 664L (GC-B257KLJR) — LG Subscribe Kipmall Bangi, 9:16, 59.5 s

```sh
sh render.sh    # -> out/lg-sbs-664-tiktok.mp4   (pip: bpy scipy pillow numpy; plus playwright, ffmpeg)
```

- `film.json` — duration, scene starts, fridge camera/door keyframes, VO word timings. Picture and sound both read it.
- `tools/blender.py` — 3D model (913 x 1790 x 735 mm) textured with LG's photos, rendered to transparent frames.
- `film.js` + `index.html` — kitchen, panels, presenter, captions; `seek(t)` draws one frame.
- `audio/vo.mp3` — ElevenLabs v4, voice `JUcmMscRoK44lYS1HbIG`. Music and SFX are synthesised by `tools/audio.py`.

## Not in git (public repo)
`tools/fetch.sh` downloads the LG gallery photos. Put these in `assets/` yourself:
- `sheet-hd.jpg` — Muslimin presenter sticker sheet (2048 px).
- `kitchen.jpg`, `family.jpg`, `crowded.jpg` — generated background plates (Canva design `DAHeqMdNjjk`, pages 1-3).

## Claims on screen (lg.com/my page for GC-B257KLJR, read 24 Dec 2026)
664L (not 665L), LinearCooling ±0.5 °C (LG internal test), Door Cooling+, Smart Inverter Compressor,
ThinQ, Smart Diagnosis. Subscribe benefits (tanpa deposit, percuma penghantaran dan pemasangan, servis berkala)
were confirmed valid by the owner on 24 Dec 2026; re-confirm before reusing the ad under a later promotion.
