# LG GXJB18HBGVR 580L Black Glass Multi Door — LG Subscribe Kipmall Bangi (Remotion, 1080×1920, 30 fps, 59 s)

```bash
npm install
sh scripts/prep.sh <folder with the 16 original clips>
npm run audio    # needs public/audio/vo1..vo7.mp3, numpy, scipy, ffmpeg
npm run render   # -> out/LG-GXJB18HBGVR-580L-Kipmall-Bangi.mp4
```

Logos go in `public/img/lgsubscribe.png` and `pioneer.png`.

`public/` (footage, voice, mix, logos) is not in git because the repo is public.

- `src/timeline.json` — scene lengths, voice offsets and SFX cues, read by both the picture and `scripts/audio.py`.
- Voice: ElevenLabs `eleven_v4` with the client's own voice, one take per scene, played at 1.1×.
- Music and SFX are synthesised in `scripts/audio.py` (no third-party assets).

## Claims on screen (checked 2026-12-29)

| Claim | Source |
|---|---|
| 580 L, multi door / French door, black glass | [1], [2] |
| W 83.5 × H 186 × D 69.6 cm; doors open width 110.4 cm; side 4 mm; rear ≥ 5 cm | [1] (LG dimension drawing), [2] |
| DoorCooling+, LinearCooling ±0.5°C, Hygiene Fresh+, AI Inverter compressor, ThinQ Wi-Fi | [1] |
| Auto Ice Maker (cubed), 3.8 L pull & fill tank, no water line | [1], [2] |
| RM95/month 7 years, RM115/month 5 years | Supplied by the client in the revised brief of 2026-12-29. |

[1] https://lgsubscribeonlinestore.com/en/catalogs/refrigerators/GXJB18HBGVR/
[2] https://www.lgsubscribe.com/refrigerator/multi-door/gxjb18hbgvr

Both are dealer sites; lg.com/my had no page for this exact model.
