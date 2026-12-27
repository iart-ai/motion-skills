# Penapis air LG: slow, tak sejuk, tak panas — WD516AN / WD518AN (9:16, 50 s, Malay, TikTok)

```sh
SKILL=<paper-explainer skill folder> sh render.sh    # -> out/lg-penapis-air-tiktok.mp4
```

- Look: the `paper-explainer` skill (torn paper, cut-out stickers, thrown pieces, motion blur). Its paper textures are
  copied from `SKILL` into `assets/` and not committed. Rendered with Playwright instead of HyperFrames.
- `film.js` — every scene and sound cue, timed to the voice-over word times. `film.json` — length and VO placement;
  the voice plays 1.07x (`TEMPO` in `film.js` must match `tempo`). 3D bouncing letters, infographics, KIPMall CTA.
- `audio/vo.mp3` — ElevenLabs v4, the owner's voice `JUcmMscRoK44lYS1HbIG`: the main take up to 46.8 s, then a second
  take with the call to action. Music and SFX: `tools/audio.py`.
- Photos: LG product photos from `jannah-lg-site/public/img/p/`, cut out by `tools/cutouts.py` (pixels unchanged,
  cream paper edge added). Valve, hose, filters, buttons and cups are drawings, not LG artwork.

## Claims on screen (checked 27 Dec 2026)
From LG's owner's manuals for WD516AN (MFL66990830) and WD518AN (MFL66990833) and LG Malaysia's help library:
- Slow: open the supply valves fully (anticlockwise), hose not pinched, orange dispense light = replace filter.
- Filters: Pre Carbon Block+ every 6 months, UF every 12 months; after the ~7 min flush hold Cold 3 s to reset.
- Cold: keep 10 cm from the wall (back and sides), no direct sunlight; after internal pipe sterilisation water may
  not be cold enough for up to 2 hours.
- Hot: hold Hot 3 s to unlock; first cup may be lukewarm; after more than 2 L, wait 10–15 minutes (help library).
- "Visit Care: the technician changes the filter": LG Subscribe plan types on the owner's website data.
- Call to action (the owner's words): walk in to KIPMall Bangi. The map on screen is a drawing, not the real streets.
- Left out on purpose: the generic help page's "hold Cold 3 s to switch cold water on" — on these two models that
  press resets the filter counter.
