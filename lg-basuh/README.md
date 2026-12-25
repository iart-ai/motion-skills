# Cara pilih mesin basuh ikut family — 9:16, 79 s (Malay, TikTok)

```sh
sh render.sh    # -> out/lg-basuh-tiktok.mp4
```

Needs `pip install numpy scipy pillow opencv-python-headless "rembg[cpu]"`, node with playwright, ffmpeg.

- `film.json` — scene starts and VO word timings; picture, captions and sound read it.
- `film.js` + `index.html` — 3D bouncing text, infographics, washers drawn in SVG, mascot, captions; `seek(t)` draws one frame.
- `audio/{vo,dobi,promo}.mp3` — ElevenLabs v4, voice `JUcmMscRoK44lYS1HbIG`, spliced as listed in `film.json` `vo`. Music and SFX are synthesised by `tools/audio.py`.
- `tools/fetch.sh` — official LG product photos for the WashTower and price scenes (not in git).
- `tools/cutouts.py` — cuts 15 poses from `assets/sheet-hd.jpg` (the presenter sheet, 2048 px; not in git, public repo).

## Claims on screen (checked 25 Dec 2026)
- Capacity: LG Malaysia [buying guide](https://www.lg.com/my/lg-experience/buying-guides/washing-machine-buying-guide/):
  up to 7.5 kg for 1–2 people, up to 9.5 kg "average family", 10–11 kg "larger families", 12 kg+ "large households",
  5 T-shirts ≈ 1 kg, leave 10 cm behind and 2 cm each side. The head counts 3–4 / 5–6 / 7+ are our reading of those words.
- Subscribe benefits (no deposit, free delivery and installation, periodic service): confirmed by the owner on
  24 Dec 2026 for the fridge ad and on 25 Dec 2026 for washers. Re-confirm for any later promotion.
- Promo prices (read 25 Dec 2026 from the owner's lgsubscribe4u.my `data/promo.json`, price card V012027, 17 Dec 2026 – 31 Mar 2027,
  7-year Combine Maintenance plan, first 8 months then normal): washer dryer 11/7 kg FX1411R5WR RM9 then RM75,
  WashTower 14/10 kg WT1410NHB RM20 then RM169, WashTower 25/20 kg WT2520NHEGR RM30 then RM250. Expires with the promo.
- CTA web address is the owner's `lgsubscribe4u.my`, not the reference site lgsubscribe.com.
