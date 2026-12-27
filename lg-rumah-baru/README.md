# Rumah baru, barang elektrik siap! — LG Subscribe (9:16, 49.9 s, Malay, TikTok)

```sh
sh render.sh      # -> out/lg-rumah-baru-tiktok.mp4
```

Kenduri kahwin → rumah kosong → Nurul Jannah → lima ruang dengan produk LG → kelebihan → happy ending + WhatsApp.
`film.js` is the whole film as `seek(t)`; every cut and pop hangs on the voice-over word times from `tools/voice.py`.

## Sources
- Characters: AI images (HeyGen), stylised 3D, not photos of real people. Backgrounds: AI images (Figma).
  The happy casual couple is the wedding faces placed on the casual bodies (`tools/prep.py`). Closed mouths are painted
  in code; lip sync is mouth open/closed on the voice envelope, not phoneme-level.
- Voice (ElevenLabs v4, played at 1.2x): Jannah `JOCyls6Fdo4qfmTUnFrJ`; husband `NHFTLozDZneDWyQjRGAO` (Ashraf);
  wife `vzENlyfJ5X29uOlVQMWY` (Aina). Music and SFX are synthesised in `tools/audio.py`.
- Product photos are LG's own pixels (margins cropped), from `../jannah-lg-site` and lg.com/my.

## Claims on screen (check before posting)
- Monthly fees come from `../jannah-lg-site/src/data/products.js` (LG Subscribe price card V012027) via
  `tools/prices.mjs`. Q1 promo: 17 Dec 2026 – 31 Mar 2027.
- Dishwasher DFC335HM RM150/month, 5 years care: lg.com/my/lg-subscribe, read 27 Dec 2026.
- "Zero deposit, free delivery, free installation, free periodic service" are the client's brief. Periodic visits
  depend on the plan (self-service plans have none), hence the asterisk.
- WhatsApp 019-899 7187 is the number in the site's `store.js`. The brief said "019-899 71887", which has one digit
  too many for an 019 number.
