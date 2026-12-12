# LG Subscribe — "Dari TikTok Sampai Depan Rumah" (Remotion, 1080×1920, 30fps, 60s)

```bash
npm install
npm run studio        # preview in Remotion Studio (composition: LGSubscribeAd)
npm run audio         # regenerate public/audio/sfx.wav + music.wav (procedural, original)
npm run render        # -> out/lg-subscribe-ad.mp4  (H.264, AAC)
```

## Structure
- `src/timeline.json` — single source of truth for scene ranges, VO start times and SFX cue times (read by both Remotion and `scripts/make-audio.py`, so picture and sound stay in sync).
- `src/scenes/S1..S7.tsx` — one component per scene (hook, link-in-bio, product pick, order+WhatsApp, confirmed, truck delivery, hero+CTA).
- `src/ui.tsx` — phone mockup, cursor (eased path + click ripple), kinetic type, backgrounds, film finish.
- `public/img` — product photos and logo pulled from lgsubscribe4u.my; `public/video/site-recording.mp4` — your screen recording (trimmed to 11s).
- `public/audio` — `vo1..9.wav` (ElevenLabs "Shahrul" voice, cut per sentence from one take), `sfx.wav`, `music.wav` (synthesised by `scripts/make-audio.py`, ducked under the VO).

## Real vs. illustrated
- Real: TikTok profile screenshot, site recording, product names/images, the RM55.00 / RM110.00 OHSEM figures (copied from the recording), the WhatsApp pre-filled enquiry text (from the site's own `wa.product` string), logo, URL.
- Illustrated (not photographed): the delivery truck, neighbourhood, house, crew, customer and living room are vector illustrations; the WhatsApp conversation is a dramatisation of your script.
