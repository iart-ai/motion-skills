# LG Filter Tutorial Video Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or subagent-driven-development). Steps use checkbox syntax.

**Goal:** Video Remotion 1080x1920, 45s, BM, tutorial tukar penapis LG WD518AN/WD516AN bila ikon titisan oren.
**Architecture:** Projek baharu `lg-filter-tutorial/` salin struktur `lg-subscribe-ad` (lib.ts masa/ease, scenes S1..S8, Root). Gambar vektor SVG dilukis dalam kod. VO ElevenLabs Ashraf per babak; muzik+SFX dijana skrip.
**Tech Stack:** Remotion 4.0.549, React 19, TypeScript, ElevenLabs MCP, ffmpeg.
**Spec:** docs/superpowers/specs/2026-12-13-lg-filter-tutorial-design.md

## Global Constraints
- 1080x1920, 30fps, 1350 frame (45s) | BM pertuturan | tiada harga/waranti/peratus | jenama LG sahaja, tiada outro kedai
- Kapsyen putih tebal + garis gelap, 1–3 perkataan, kata kunci berwarna | satu warna latar/babak
- Tertib langkah ditanda "belum disahkan dengan video rujukan" dalam laporan akhir

## Review Focus
- Teks kapsyen tak terpotong dalam zon selamat TikTok (bawah 320px, sisi 60px)
- VO setiap babak tak melebihi tempoh babak
- Audio selari (tiada VO bertindih)
- Jumlah durasi 40–50s

### Task 1: Skrip + VO
**Files:** Create `lg-filter-tutorial/script.json`, `public/audio/vo*.mp3`
**Produces:** `script.json` = `[{id, start, dur, text, caption[]}]` 8 babak: hook, cabut plag, buka penutup, tarik lama, pasang baharu(PRE/SP), tutup, reset, penutup.
- [ ] Tulis skrip; jana VO per babak (ElevenLabs, voice NHFTLozDZneDWyQjRGAO); ukur durasi dengan ffprobe; selaraskan `dur` ≥ VO+0.3s. Semak: jumlah 40–50s.
- [ ] Commit.

### Task 2: Scaffold + lib + komponen asas
**Files:** Create `package.json`, `src/{index.ts,Root.tsx,lib.ts,ui.tsx}`
**Produces:** `ip(f,[a,b],[x,y])`, `sec(t)`, `<Caption words colorIdx/>`, `<StepBadge n/>`, `<Purifier state="orange|white" .../>` SVG
- [ ] npm install; `npx remotion compositions` papar `LGFilter` 1350f. Commit.

### Task 3: Babak S1–S8 (animasi SVG)
**Files:** Create `src/scenes/S1..S8.tsx`
- [ ] Bina satu babak demi satu; `npx remotion still` bingkai tengah setiap babak, semak visual (PNG). Commit.

### Task 4: Audio mix + render
**Files:** Create `scripts/make-audio.mjs`; Output `out/lg-filter-tutorial.mp4`
- [ ] Jana muzik+SFX; render h264; ffprobe sahkan 1080x1920, 40–50s, ada audio; ekstrak 6 bingkai semak. Push + draf PR.
