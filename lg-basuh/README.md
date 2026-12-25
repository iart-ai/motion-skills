# Cara pilih mesin basuh ikut family — 9:16, 50 s (Malay, TikTok)

```sh
sh render.sh    # -> out/lg-basuh-tiktok.mp4
```

Needs `pip install numpy scipy pillow opencv-python-headless "rembg[cpu]"`, node with playwright, ffmpeg.

- `film.json` — scene starts and VO word timings; picture, captions and sound read it.
- `film.js` + `index.html` — 3D bouncing text, infographics, washers drawn in SVG, mascot, captions; `seek(t)` draws one frame.
- `audio/vo.mp3` — ElevenLabs v4, voice `JUcmMscRoK44lYS1HbIG`, 47.6 s. Music and SFX are synthesised by `tools/audio.py`.
- `tools/cutouts.py` — cuts 15 poses from `assets/sheet-hd.jpg` (the presenter sheet, 2048 px; not in git, public repo).

## Claims on screen (checked 25 Dec 2026)
- Capacity: LG Malaysia [buying guide](https://www.lg.com/my/lg-experience/buying-guides/washing-machine-buying-guide/):
  up to 7.5 kg for 1–2 people, up to 9.5 kg "average family", 10–11 kg "larger families", 12 kg+ "large households",
  5 T-shirts ≈ 1 kg, leave 10 cm behind and 2 cm each side. The head counts 3–4 / 5–6 / 7+ are our reading of those words.
- Subscribe benefits (no deposit, free delivery and installation, periodic service): confirmed by the owner on
  24 Dec 2026 for the fridge ad and on 25 Dec 2026 for washers. Re-confirm for any later promotion.
- CTA web address is the owner's `lgsubscribe4u.my`, not the reference site lgsubscribe.com.
