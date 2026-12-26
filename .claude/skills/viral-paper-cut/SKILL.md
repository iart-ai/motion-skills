---
name: viral-paper-cut
description: Use when making or editing a short vertical video (TikTok, Reels, Shorts) that should go viral, or in paper cut, kolaj, paper collage or stop-motion style. Triggers include "video viral", "gaya paper cut", "buat macam video kolaj tu", "skill paling viral".
---

# Video viral paper cut

9:16, 1080x1920, 30 fps, 30-50 s, Bahasa Melayu unless asked otherwise. No skill can promise views; this stacks the odds.

## 1. Script first
- **Hook (0-3 s):** the viewer's own problem as a question, on screen and spoken in the first second, no intro or logo
  first. Example: "Peti sejuk asyik penuh? Salah pilih saiz, duit melayang!" Offer 3 hooks, recommend one.
- **Body:** a numbered promise ("5 cara pilih..."), then one idea per scene, each shown as it is said.
- **Payoff:** what the hook promised (products, prices, answer), then benefits.
- **Close:** one CTA; hold the last frame 1 s.
- Every claim and price gets checked, and listed with date and source in the video's README. No invented numbers.

## 2. Voice
Use the `vo` skill. One take per scene; the user approves the audio before mixing (you cannot hear it).

## 3. Paper cut picture
Copy the newest engine, `lg-peti-sejuk/` (`film.js`, `film.json`, `index.html`, `render.sh`, `tools/`), and rewrite
scenes, timings and captions. Do not start a new renderer. Its `tools/cutouts.py`, `tools/fridges.py` and
`tools/fetch.sh` are specific to that video's images; adapt them.

- Flat bold colour per scene with halftone dots; torn paper with white fibre edge and drop shadow.
- Cut-out stickers with white border. Pictures move in stop-motion steps and "boil"; **words sit still and straight**.
- Headlines on paper plates. One-line captions, spoken word highlighted. One row per product, same layout for each.
- Torn-paper wipe between scenes; something new on screen every 2-4 s.
- Show only products that have a price.

Generated AI footage instead of code animation: use `arcads:collage-motion` (costs credits, ask first).

## 4. Sound and rhythm
- Every pop, slap and wipe has a sound on the same frame (`cue()` in `film.js`, synthesised in `tools/audio.py`).
- Music ducked under the voice; final mix -14 LUFS, true peak -1.5 dB.
- Cut dead air. Leave 0.3-0.7 s after a question, reveal or price.

## 5. Check before sending
1. `node tools/render.js 1 10 20` (stills) must print `text check: no overlapping or off-frame words`. Look at the stills.
2. `sh render.sh`, then watch a contact sheet of frames: first frame works muted, nothing under TikTok's right-side
   buttons or bottom caption area.
3. Send the MP4 with 3 hook options and a caption with hashtags.

The repo is public: keep `assets/` (presenter sheet, logos) and `out/` out of git.

## Editing the user's own footage
Same rules: hook on the first frame, cut silences and fillers, burned-in captions, punch-ins of 110-120% on key words,
sound on each cut, paper cut stickers and headlines on top.
