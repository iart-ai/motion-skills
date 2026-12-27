# Penapis air LG: slow, tak sejuk, tak panas — WD516AN / WD518AN (9:16, 97 s, Malay, TikTok)

```sh
python3 tools/slides.py STERILISE.jpg ENERGY.jpg BENEFIT.png TANKLESS.png   # once: the owner's four training slides
SKILL=<paper-explainer skill folder> sh render.sh                            # -> out/lg-penapis-air-tiktok.mp4
```

- Look: the `paper-explainer` skill (torn paper, cut-out stickers, thrown pieces, motion blur). Its paper textures are
  copied from `SKILL` into `assets/` and not committed. Rendered with Playwright instead of HyperFrames.
- `film.js` — every scene and sound cue, timed to the voice-over word times. `film.json` — length and VO placement;
  the voice plays 1.12x (`TEMPO` in `film.js` must match `tempo`).
- `audio/vo.mp3` — ElevenLabs v4, the owner's voice `JUcmMscRoK44lYS1HbIG`: one full take, with the filtration and
  auto-tap lines added and the hot-water line replaced by three short takes. Music and SFX: `tools/audio.py`.
- Photos: LG product photos from `jannah-lg-site/public/img/p/`, cut out by `tools/cutouts.py`. The sterilisation,
  cooling, heating, filter and auto-tap pictures are cropped from LG training slides ("Internal Use Only" /
  "Product Training") by `tools/slides.py`; they are **not committed** (public repo).

## Claims on screen
Corrections from the owner's LG technician (voice notes, 27 Dec 2026) override the earlier public-help-page wording:
- The first filter is **Pre-Carbon** (6 months); UF 12 months.
- After a filter change press nothing: ~7 minutes of automatic flushing, then hold Cold 3 s to reset.
- Automatic internal sterilisation weekly: 15 minutes in weeks 1–3, 30 minutes in week 4. The 2 hours is how long
  until the water is cold again. Manual `Internal Sterilize` button: WD516AN only.
- Holding Hot 3 s is the child lock. After 1.5–2 L the hot water locks itself; wait 20–30 minutes.

From the training slides: outlet sterilise (hold 3 s, 300 ml container, hot water after ~7 min), 4-stage filtration
with 9 heavy metals, 4 cups (480 ml) of cold water below 8°C with 30-minute recovery, WD516AN tap moving up to 10 cm
with cup sensing, 57% energy saving against a tank type (11.3 vs 26.4 kWh, 4-person household, 350 kWh tariff).

From LG's WD516AN / WD518AN owner's manuals and help library: supply valves fully open, hose not pinched, orange
light = replace filter, 10 cm from the wall, no direct sunlight, first cup may be lukewarm.

Call to action (the owner's words): walk in to KIPMall Bangi. The map on screen is a drawing, not the real streets.
