# LG WashTower 25kg/20kg vs Dobi: pre-production plan

60 s, 1080 × 1920, 30 fps, Bahasa Melayu Malaysia. Status: **model chosen (WT2520NHEGR); 60 s cut built with illustrated people, no voiceover yet.** Facts checked 22 Dec 2026.

Layout boards: `sh refs/fetch.sh && python3 tools/boards.py` writes `out/storyboard-boards.png`.
Boards show timing and composition, not the final look. LG images are not committed (this repository is public).

Campaign line: **"MASIH NAK BERATUR DI DOBI, SEDANGKAN BOLEH BASUH DI RUMAH?"**

## The cut

`sh refs/fetch.sh && python3 tools/draft.py` writes `out/video.mp4` (60 s, 1080 × 1920). People and places are flat illustrated animation (`tools/people.py`); the product is LG's own photos. This replaces the real / AI footage in the shot list, and the end card carries no phone number. Put the voiceover take at `audio/vo.mp3` and render again; without it the video has music and captions only. The music is the original bed from `../lg-aircond-tips/audio/music.py`.

## 1. Open decisions (before rendering)

| # | Decision | Recommendation |
|---|---|---|
| 1 | Which unit? | **Decided: WT2520NHEGR** (Objet, green/beige, touch screen). Smart Pairing is not shown |
| 2 | WhatsApp number for the end card | Needed from the store |
| 3 | Human footage: real or AI | Real phone footage for loading and, if possible, the dobi and family; AI for the rest |
| 4 | "JOM DATANG KER" | Printed as "JOM DATANG **KE**" (typo fix) |
| 5 | Price or plan on screen | None. Add only with current dealer-approved figures and terms |

## 2. Verified product facts

| Fact | Source |
|---|---|
| 25 kg washer, 20 kg dryer, one integrated body | lg.com/my product pages, both models |
| Center Control, AI DD™, TurboWash™ 360, Allergy Care, Dual Inverter Heat Pump™ dryer, LG ThinQ™ | lg.com/my pages for both models |
| Smart Pairing™ | lg.com/my WT2520NHBA page only: do not show it for the NHEGR |
| 10-year warranty on Inverter Direct Drive motor and Dual Inverter Heat Pump | lg.com/my |
| W 700 × H 1890 × D 830 mm | Resellers only. Confirm on the LG spec sheet |
| Weight | Listings conflict (135 kg / 158 kg): do not show |

Sources: [WT2520NHBA](https://www.lg.com/my/washer-dryers/washtower/wt2520nhba/) · [WT2520NHEGR, LG Subscribe](https://www.lg.com/my/lg-subscribe/washer-dryers/wt2520nhegr/) · [reseller spec page](https://www.lgsmarthome.my/en/products/washer-dryers/wt2520nhegr)

Accuracy rules for the edit:

- Do not show a full 25 kg wash moving into the dryer in one go: the dryer holds 20 kg.
- No cycle times. LG's figures are for small loads under stated test conditions, and pages differ.
- No savings, electricity or "cheaper than dobi" figures.
- No named or branded laundromat.

## 3. Storyboard and shot list

| Shot | Time (s) | Picture | Camera / transition | On screen | Source |
|---|---|---|---|---|---|
| 1 | 0–2.5 | Busy dobi, every machine running, people queueing | Slow push-in | Campaign line | Real / AI |
| 2 | 2.5–5.5 | Customer enters with two heavy baskets | Tracking, waist height; hard cut | Caption | Real / AI |
| 3 | 5.5–8 | Tired face, queue soft behind | Close-up, shallow focus | Caption | Real / AI |
| 4 | 8–11 | Sitting, checks phone, looks at machines | Slow side dolly | Caption | Real / AI |
| 5 | 11–13.5 | Wall clock spins while people blur | Time-lapse | Caption | AI + motion graphics |
| 6 | 13.5–16 | Row of full baskets | Lateral slide | PERJALANAN · KOS DOBI · MENUNGGU | AI + type |
| 7 | 16–18 | Dobi drum spins and becomes the WashTower drum | Match cut, whoosh, warm light | — | Compositing |
| 8 | 18–22 | Full product reveal in a modern laundry room | Vertical rise, base to top, light sweep | — | Official photo on 3D room |
| 9 | 22–25 | LG logo and control panel detail | Macro push, reflection pass | LG WASHTOWER 25KG / 20KG | Official photo |
| 10 | 25–28.5 | Lower door open, washer drum | Push to lower drum | BASUH 25KG | Official open-door photo |
| 11 | 28.5–31.5 | Upper door open, dryer drum | Tilt up | KERING 20KG | Official open-door photo |
| 12 | 31.5–35 | Center Control panel lit | Slow lateral macro | SATU MENARA, KAWALAN DI TENGAH | Official panel photo |
| 13 | 35–38 | Person loads washer, closes door, presses start | Three quick cuts | — | **Real footage, showroom unit** |
| 14 | 38–43 | Family relaxes, WashTower behind | Gentle handheld | Caption | Real / AI family + product composite |
| 15 | 43–50 | Parents and child laughing together | Slow pull-back | Caption | Same |
| 16 | 50–55 | Hero shot, centred, studio light | Slow push-in, settles | STOP BERATUR DI DOBI! · BAWA PENGALAMAN DOBI KE RUMAH ANDA. · LG WASHTOWER 25KG / 20KG | Official photo |
| 17 | 55–60 | End card | Hold 3 s or more | JOM DATANG KE LG SUBSCRIBE KIPMALL BANGI · WHATSAPP SEKARANG! · number | Motion graphics |

## 4. Voiceover

| Time (s) | Line |
|---|---|
| 0.5–7.5 | "Setiap minggu kena angkut baju, pergi dobi, lepas tu kena tunggu lagi?" |
| 8.5–15.5 | "Belum kira masa perjalanan, kos dobi dan masa menunggu." |
| 18–24.5 | "Sekarang, bawa pengalaman dobi ke rumah. Ini LG WashTower." |
| 25.5–37.5 | "Basuh sampai dua puluh lima kilo. Kering sampai dua puluh kilo. Dua dalam satu menara, panel kawalan di tengah." |
| 38.5–47 | "Tak perlu lagi beratur di dobi. Masa yang ada boleh diluangkan bersama keluarga." |
| 50.5–59 | "Stop beratur di dobi! Datang ke LG Subscribe KIPMall Bangi, atau WhatsApp sekarang." |

Delivery: warm, confident, conversational; slightly flat and tired for 0–16 s, lifting from 16 s.

## 5. Look, sound, type

- **Dobi:** cool white-green fluorescent light, busy frame, handheld.
- **Home:** warm morning light, off-white walls, light wood, uncluttered, smooth camera.
- **Accent:** LG red `#A50034`; key words in yellow. Fonts from `../lg-washtower/fonts` (check their licence for ad use).
- **Safe area:** keep text within x 60–960, y 220–1500 px, clear of TikTok/Reels buttons.
- **Captions:** every spoken line, two lines at most.
- **Music:** original synth bed, about 90 bpm sparse until 16 s, then full and bright. Duck under the voice.
- **SFX:** dobi hum and beeps, clock tick, whoosh at shot 7, door click, panel beep.

## 6. Visual references

| File in `refs/` | Use |
|---|---|
| `nhegr-01-front-lightoff.jpg` | Reveal, hero, end card, room composites |
| `nhegr-03-frontopen.jpg` | Drums and doors |
| `nhegr-11-panelon.jpg` | Panel detail |
| `nhegr-08-side.jpg` | Depth and side shape |
| `nhba-1/2/3.jpg` | Black alternative: front, open, angled |

Official LG videos: not reviewed. Do not reuse LG campaign footage or its celebrity without written permission.

## 7. Production plan

**Product accuracy.** The WashTower is composited from LG's photos, never generated by AI video, which tends to distort logos, panels and doors. Camera moves are crops, parallax and light over the still, so there is no orbit around the unit; a true 3D orbit needs LG's CAD model. Where AI footage has the product behind people, the photo is composited over it afterwards.

**Showroom shoot (about 30 min).** Phone vertical, 4K 30 fps, tripod: (a) open door and load, (b) close door, (c) press start on the panel, (d) five seconds of the whole unit with a person beside it for scale. The same visit can confirm the model on the floor.

**Stages**

1. Confirm decisions in section 1.
2. Record voiceover; lock timing to the words.
3. Still keyframes for every human shot (one fixed character and family), for approval.
4. Animate approved stills, or edit real footage.
5. Product shots and compositing; typography; music and SFX.
6. Low-resolution draft for review, then final H.264 MP4, 1080 × 1920, about -14 LUFS.

**Accounts and licences (checked 22 Dec 2026)**

- AI human footage needs paid credits: Arcads shows 0 and HeyGen is on the free plan.
- ElevenLabs is on the free plan (about 9,000 characters left), which does not include commercial use. Use a paid plan or record a human voice.
- LG logo and product images: get the LG Subscribe dealer's or LG's approval for this ad before publishing.
- Real people filmed need their consent; filming in a dobi needs the owner's permission.
