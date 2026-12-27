# Rumah baru, barang elektrik siap! — LG Subscribe (9:16, 49.9 s, Malay, TikTok)

```sh
sh render.sh      # -> out/lg-rumah-baru-tiktok.mp4
```

Kenduri kahwin → rumah kosong → Nurul Jannah → lima ruang dengan produk LG → jumlah set rumah lengkap → happy ending + WhatsApp.
`film.js` is the whole film as `seek(t)`; every cut and pop hangs on the voice-over word times from `tools/voice.py`.

## Sources
- Characters: AI images (HeyGen), stylised 3D, not photos of real people. Backgrounds: AI images (Figma).
  The happy casual couple is the wedding faces placed on the casual bodies (`tools/prep.py`). Closed mouths are painted
  in code; lip sync is mouth open/closed on the voice envelope, not phoneme-level.
- Voice (ElevenLabs v4, played at 1.2x): Jannah `JOCyls6Fdo4qfmTUnFrJ`; husband `NHFTLozDZneDWyQjRGAO` (Ashraf);
  wife `vzENlyfJ5X29uOlVQMWY` (Aina). Music and SFX are synthesised in `tools/audio.py`.
- Product photos are LG's own pixels (margins cropped), from `../jannah-lg-site` and lg.com/my.

## Claims on screen (check before posting)
- Monthly fees are the owner's website, https://lgsubscribe4u.my (snapshot in `web/`, read 27 Dec 2026): its default
  "Kira Combo" plan (lowest promo price; some are self-service), summed per room. No extra RM10 combo discount.
- Whole-home set (2 aircond, TV, fridge, WashTower, water purifier, 2 air purifiers; dishwasher excluded):
  RM263 months 1–8, RM482 9–12, RM619 13–60, RM404 61–84; RM43,440 over 84 months, saving RM3,996.
- Q1 promo: 17 Dec 2026 – 31 Mar 2027. TV 50% offer ends 31 Dec 2026, so the living-room headline is the price after it.
- The website shows no price for the dishwasher (DFC335HM), so the video says "tanya harga".
- "Zero deposit, free delivery, free installation, free periodic service" are the client's brief. Periodic visits
  depend on the plan (self-service plans have none), hence the asterisk.
- WhatsApp 019-899 7187 is the number in the site's `store.js`. The brief said "019-899 71887", which has one digit
  too many for an 019 number.
