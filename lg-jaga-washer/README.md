# Cara jaga Washer Dryer & WashTower LG — FX1411R5WR · F2515RNTKAR · WT1410NHB · WT2520NHEGR (9:16, 50 s, Malay, TikTok)

```sh
SKILL=<paper-explainer skill folder> sh render.sh      # -> out/lg-jaga-washer-tiktok.mp4
```

- Look: the `paper-explainer` skill. Rendered with the Playwright renderer and mixer of `../lg-penapis-air`.
- `film.js` — every scene and sound cue, timed to the voice-over word times. `film.json` — length and VO pieces
  (`CUTV` in `film.js` must match `pieces`).
- `audio/vo.mp3` — ElevenLabs v4, voice `JUcmMscRoK44lYS1HbIG`, one full take. Music and SFX: synthesised.
- LG product photos and manual figures are LG's: `tools/assets.py` downloads the figures at build time (not committed).

## Source of every care step (LG owner's manuals, maintenance chapter)

| Manual | Used for | Note |
|---|---|---|
| [MFL71964357](https://gscs-manual.lge.com/DFZ/MFL71964357/en-gb/main.html) | FX1411R5WR | linked from LG Malaysia's support page for this model |
| [MFL71989980](https://gscs-manual.lge.com/DFZ/MFL71989980/en-gb/main.html) | F2515RNTKAR | manual of the sibling F2515RNEG (LG Malaysia) |
| [MFL72097585](https://gscs-manual.lge.com/DFZ/MFL72097585/en-gb/main.html) | WT1410NHB | covers WT1410NH* |
| [MFL05831215](https://gscs-manual.lge.com/DFZ/MFL05831215/en-gb/main.html) | WT2520NHEGR | manual of the sibling WT2520NHBA (LG Philippines) |

- After every wash: unload, wipe door and seal, leave the door slightly open.
- Monthly: Tub Clean, empty drum (FX1411: hold Rinse 3 s); smelly: weekly for 3 weeks. Detergent drawer once or twice a month.
- Every 6 months: drain pump filter and water inlet filter; WashTower moisture sensor.
- WashTower: inner lint filter before and after use, outer every 10 loads, dry before refitting; Condenser Care and
  Drum Clean monthly or every 30 loads (1 L of water, poured slowly, for the condenser).
- "Washer dryers have no lint filter": neither manual has a lint-filter section; LG's help library says the same
  ([combo unit lint](https://www.lg.com/us/support/help-library/combo-unit-lint-issues--1337695812363)).
- Left out: the WT1410's cool-air grille (vacuum 3-4 times a year).

The call to action (LG Subscribe KIPMall Bangi) is the one used on the owner's earlier videos.
