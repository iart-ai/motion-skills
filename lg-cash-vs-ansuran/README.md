# LG: cash vs ansuran (talking head, 9:16, ~55 s)

HeyGen digital-twin A-roll (Muslimin Nading) + Remotion overlays: CASH vs LG Subscribe cards, real LG product photos, scoreboard, Kipmall Bangi CTA, word captions, procedural SFX.

Claims come from the official "Outright vs LG Subscribe" table and FAQ on https://www.lg.com/my/lg-subscribe/ (checked 15 Dec 2026):
no upfront payment, monthly fee, 5 or 7 year warranty during subscription vs 1–2 years outright, maintenance + consumables included, product stays with the customer after the contract.

## Build
```bash
npm install
npm run sfx                                        # public/audio/*.wav
python3 scripts/align.py subtitles.srt <aroll-secs> # src/timing.json from HeyGen SRT (or --fake)
# put the HeyGen render at public/video/aroll.mp4
npm run render
```
Cues are tied to spoken phrases (`at("...")` in src/lib.ts), so a new A-roll only needs a new timing.json.
