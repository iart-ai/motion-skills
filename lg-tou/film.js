// Basuh lepas 10 malam: lagi murah? 63 s 9:16 explainer on TNB's Time of Use tariff and LG's Delay End.
// Pure function of time: window.seek(t) paints frame t. Plan: docs/shotlist.md. VO: audio/vo.wav is the
// ElevenLabs take placed at +0.5 s; times below are word times (faster-whisper) + 0.5.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { laundrySet, streetSet, darkness } from './sets/sets.js';
import { C, DISPLAY, UI, B, sp, kinetic, pill, callout, subtitle } from './kit.js';

const { W, H, FORMAT, E, prog, lerp, clamp, SPRING, wobble, font, text, rrect, TAU } = M;
const S = FORMAT.safe;
const T = { syarat: 5.0, biasa: 9.9, tou: 15.5, kenapa: 29.9, beza: 35.6, lg: 39.4, ingat: 49.6, cta: 55.4, end: 63 };
const RATE = { biasa: 27.03, peak: 28.52, off: 24.43 };

const HITS = [
  [0.0, 'open', 'impact'],
  [1.72, 'clock 10', 'tok', { pitch: 'C5' }],
  [3.12, 'murah?', 'pop', { pitch: 'A5' }],
  [5.06, 'betul', 'bell', { pitch: 'E6' }],
  [7.8, 'tou pill', 'pop', { pitch: 'C6' }],
  [T.biasa, 'to street', 'whoosh', { len: 0.4 }],
  [12.78, '27.03', 'bell', { pitch: 'G5' }],
  [T.tou, 'time of use', 'impact'],
  [19.7, 'peak grows', 'riser', { len: 1.2 }],
  [22.54, '28.52', 'bell', { pitch: 'C5' }],
  [24.74, 'off-peak grows', 'whoosh', { len: 0.6, from: 600, to: 2200 }],
  [26.96, 'hujung minggu', 'pop', { pitch: 'A5' }],
  [28.02, '24.43', 'bell', { pitch: 'E6' }],
  [T.kenapa, 'dusk street', 'whoosh', { len: 0.4 }],
  [32.32, 'balik kerja', 'pop', { pitch: 'C6' }],
  [33.26, 'aircond', 'pop', { pitch: 'D6' }],
  [34.24, 'masak', 'pop', { pitch: 'E6' }],
  [34.94, 'serentak', 'impact'],
  [T.beza, 'bars', 'whoosh', { len: 0.35 }],
  [37.08, '4 sen', 'coins'],
  [T.lg, 'laundry', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [42.84, 'delay end', 'click'],
  [45.5, 'set', 'type', { len: 0.8 }],
  [46.3, '07:00', 'bell', { pitch: 'A5' }],
  [46.8, 'timelapse', 'riser', { len: 2.4 }],
  [T.ingat, 'ingat', 'click'],
  [51.2, 'meter pintar', 'pop', { pitch: 'C6' }],
  [52.34, 'mytnb', 'pop', { pitch: 'D6' }],
  [54.24, 'semenanjung', 'pop', { pitch: 'E6' }],
  [T.cta, 'cta', 'impact'],
  [56.04, 'mesin basuh lg', 'pop', { pitch: 'C6' }],
  [57.82, 'lg kipmall', 'pop', { pitch: 'C6' }],
  [58.4, 'bangi', 'thud', { pitch: 70 }],
  [59.06, 'link card', 'pop', { pitch: 'E6' }],
  [60.12, 'bio', 'bell', { pitch: 'A5' }],
].map(([s, ...r]) => [B(s), ...r]);

const SUBS = [
  [0.5, 'Basuh baju lepas pukul 10 malam,'], [2.8, 'bil lagi murah. Betul ke?'], [5.06, 'Betul.'],
  [6.12, 'Tapi hanya kalau korang guna tarif Time of Use TNB.'],
  [9.98, 'Tarif biasa, harga sama sepanjang hari:'], [12.78, '27.03 sen seunit.'],
  [15.62, 'Time of Use pula, harga ikut jam.'], [18.32, 'Isnin-Jumaat, 2 petang sampai 10 malam,'],
  [21.62, 'waktu puncak: 28.52 sen.'], [24.74, 'Lepas 10 malam sampai 2 petang,'], [26.62, 'dan hujung minggu, 24.43 sen je.'],
  [30.2, 'Petang mahal sebab semua orang balik kerja,'], [33.26, 'pasang aircond, masak, serentak.'],
  [35.68, 'Beza dia, lebih kurang 4 sen'], [37.74, 'untuk setiap unit elektrik.'],
  [39.52, 'Tak nak tunggu sampai tengah malam?'], [41.22, 'Mesin basuh LG ada fungsi Delay End.'],
  [43.9, 'Masuk baju petang tadi, set siap pukul 7 pagi,'], [47.34, 'mesin basuh sendiri waktu luar puncak.'],
  [49.76, 'Tapi ingat, kena ada meter pintar,'], [51.88, 'dan mohon dulu kat myTNB.'], [54.24, 'Semenanjung je.'],
  [T.cta, null],
];

// ------------------------------------------------------------------ the clocks of the story
const ease = E.inOutCubic;
// laundry wall clock / window sky (hours, may run past 24)
function laundryHour(t) {
  if (t < T.lg) return lerp(21.75, 22.0, E.outBack(prog(t, 1.5, 2.0)));
  if (t < 46.8) return 17.0;                                   // "petang tadi"
  return lerp(17.0, 31.0, ease(prog(t, 46.8, 49.4)));          // timelapse to 7 am
}
// drum turns per second: the hook wash is running; with Delay End it runs only once the night has come
const drumSpeed = (t) => {
  if (t < T.lg) return 1.1;
  const h = laundryHour(t);
  return h >= 22 && h < 31 && t < 49.5 ? 1.3 : 0;
};
const SPIN = (() => {   // integrate once -> pure lookup
  const step = 1 / 480, n = Math.ceil(64 / step) + 2, P = new Float64Array(n);
  for (let i = 1; i < n; i++) P[i] = P[i - 1] + drumSpeed((i - 0.5) * step) * step;
  return (t) => { const x = clamp(t, 0, 64) / step, i = Math.floor(x); return lerp(P[i], P[i + 1], x - i); };
})();

function streetHour(t) {
  if (t < T.tou) return lerp(6, 30, ease(prog(t, 10.3, 15.2)));            // a whole day, one price
  if (t < T.kenapa) {
    if (t < 19.7) return lerp(30, 36, ease(prog(t, 15.5, 19.6)));          // 6 am -> noon
    if (t < 24.74) return lerp(38, 46, ease(prog(t, 19.7, 20.94)));        // 2 pm -> 10 pm (peak)
    return lerp(46, 62, ease(prog(t, 24.74, 26.4)));                       // 10 pm -> 2 pm next day
  }
  return lerp(17.4, 19.9, prog(t, T.kenapa, 35.4));                        // dusk, everyone home
}
const HOUSE_ON = [32.32, 33.26, 33.52, 34.24, 34.5, 34.94, 34.94];
function houseLights(t, hour) {
  const night = darkness(hour) * 0.9;
  return HOUSE_ON.map((t0, i) => (t >= T.kenapa && t < T.beza + 0.5 ? clamp(sp(t, t0)) : night * (0.6 + 0.4 * ((i * 37) % 10) / 10)));
}

// ------------------------------------------------------------------ 24-hour tariff ring
function ring(ctx, cx, cy, r, t, hour) {
  const kin = sp(t, 10.0, SPRING.gentle), out = E.inCubic(prog(t, 29.5, 29.9));
  if (kin <= 0 || out >= 1) return;
  ctx.save(); ctx.translate(cx, cy + out * 300); ctx.scale(kin, kin); ctx.globalAlpha = clamp(kin * 1.4) * (1 - out);
  // card
  ctx.beginPath(); ctx.arc(0, 0, r + 86, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
  const A = (h) => -Math.PI / 2 + (h / 24) * TAU;   // 0:00 at the top
  const arc = (h0, h1, col, w = 64) => { ctx.beginPath(); ctx.arc(0, 0, r, A(h0), A(h1)); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'butt'; ctx.stroke(); };
  arc(0, 24, '#D9D4CB');
  const peak = prog(t, 19.7, 20.94), off = prog(t, 24.74, 26.4);
  if (t >= T.tou) {
    if (peak > 0) arc(14, 14 + 8 * ease(peak), C.hot);
    if (off > 0) arc(22, 22 + 16 * ease(off), C.cold);
  }
  // ticks + hour labels
  for (let h = 0; h < 24; h++) {
    const a = A(h), r0 = r - 32, r1 = r - (h % 6 ? 22 : 12);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineWidth = h % 6 ? 2 : 4; ctx.strokeStyle = 'rgba(22,23,26,0.35)'; ctx.stroke();
  }
  [['12 mlm', 0], ['6 pg', 6], ['12 tgh', 12], ['6 ptg', 18]].forEach(([s, h]) => {
    const a = A(h), rr = r + 58;
    text(ctx, s, Math.cos(a) * rr, Math.sin(a) * rr + 10, font(26, 700, UI), C.grey, 'center');
  });
  if (t >= 19.7) [['2 ptg', 14], ['10 mlm', 22]].forEach(([s, h]) => {
    const a = A(h), rr = r - 90;
    text(ctx, s, Math.cos(a) * rr, Math.sin(a) * rr + 10, font(28, 700, UI), C.ink, 'center');
  });
  // hand
  const a = A(hour % 24);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r + 30), Math.sin(a) * (r + 30)); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  // price in the middle: one price all day, or the price of the hour the hand is on
  let price = RATE.biasa, col = C.ink, label = 'TARIF BIASA';
  if (t >= T.tou) {
    const h = hour % 24, isPeak = h >= 14 && h < 22;
    if (t < 21.6) { price = null; }
    else if (isPeak) { price = RATE.peak; col = C.hot; label = 'WAKTU PUNCAK'; }
    else if (t >= 26.4 || t >= 24.74) { price = RATE.off; col = C.cold; label = 'LUAR PUNCAK'; }
    else price = null;
  } else if (t < 12.7) price = null;
  if (price) {
    const k = sp(t, t >= 26.4 ? 28.02 : t >= 21.6 ? 22.54 : 12.78, SPRING.bouncy);
    ctx.save(); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
    text(ctx, price.toFixed(2), 0, 34, font(118, 900, DISPLAY), col, 'center', -3);
    text(ctx, 'sen / kWh', 0, 90, font(32, 700, UI), C.grey, 'center');
    text(ctx, label, 0, -70, font(30, 700, UI), col, 'center', 3);
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ scenes
const veil = (ctx, a, col = C.paper) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); };
// paper fade behind the top block of type so it reads over the busy set
function topFade(ctx, a, h = 720) {
  if (a <= 0) return;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(244,239,230,0.95)'); g.addColorStop(0.7, 'rgba(244,239,230,0.8)'); g.addColorStop(1, 'rgba(244,239,230,0)');
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, 0, W, h); ctx.restore();
}

function hook(ctx, t) {
  topFade(ctx, 1, 840);
  kinetic(ctx, 'LEPAS 10 MALAM', W / 2, 360, 104, C.ink, 0.5, 4.9, t, { align: 'center' });
  kinetic(ctx, '= MURAH?', W / 2, 500, 140, C.accent, 2.8, 4.9, t, { align: 'center' });
  const k = sp(t, 5.06, SPRING.wobbly);
  if (k > 0 && t < 9.7) {
    ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.06 + 0.1 * wobble(B(t - 5.06), 2, 4)); ctx.scale(k, k);
    rrect(ctx, -250, -80, 500, 150, 40); ctx.fillStyle = C.cold; ctx.fill();
    text(ctx, 'BETUL.', 0, 30, font(100, 900, DISPLAY), '#fff', 'center', -2);
    ctx.restore();
  }
  pill(ctx, 'TAPI KENA GUNA TARIF', W / 2, 620, 6.12, 9.7, t, { bg: C.ink, size: 40, align: 'center' });
  pill(ctx, 'TIME OF USE (ToU) TNB', W / 2, 720, 7.8, 9.7, t, { size: 48, align: 'center' });
}

function tariffTitles(ctx, t) {
  kinetic(ctx, 'TARIF BIASA', W / 2, 330, 96, C.ink, 10.0, T.tou - 0.25, t, { align: 'center' });
  kinetic(ctx, 'TIME OF USE', W / 2, 330, 96, C.accent, T.tou, 29.5, t, { align: 'center' });
  pill(ctx, 'SAMA SEPANJANG HARI', W / 2, 1220, 11.1, T.tou - 0.2, t, { bg: C.ink, size: 40, align: 'center' });
  pill(ctx, 'ISNIN - JUMAAT', W / 2, 1220, 18.32, 24.6, t, { bg: C.hot, size: 40, align: 'center' });
  pill(ctx, 'SABTU · AHAD · CUTI UMUM = MURAH', W / 2, 1220, 26.96, 29.5, t, { bg: C.cold, size: 34, align: 'center' });
  const nk = prog(t, 12.9, 13.3) * (1 - prog(t, 29.4, 29.8));
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = nk;
    text(ctx, 'Sumber: TNB, kadar mulai 1 Julai 2025 (guna sehingga 1,500 kWh sebulan)', W / 2, 1338, font(24, 700, UI), C.ink, 'center');
    ctx.restore();
  }
}

function demandMeter(ctx, cx, cy, r, v, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.globalAlpha = clamp(k * 1.5);
  rrect(ctx, -r - 50, -r - 50, 2 * r + 100, r + 150, 30); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
  ctx.lineCap = 'butt';
  for (let i = 0; i < 24; i++) {
    const q = i / 24, a0 = Math.PI + Math.PI * q, a1 = a0 + Math.PI / 24 - 0.03;
    ctx.beginPath(); ctx.arc(0, 0, r, a0, a1); ctx.lineWidth = 34;
    ctx.strokeStyle = q < v ? (q < 0.5 ? C.cold : q < 0.75 ? '#F2B04A' : C.hot) : '#E6E2DA'; ctx.stroke();
  }
  const a = Math.PI + Math.PI * clamp(v);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  text(ctx, 'PERMINTAAN ELEKTRIK', 0, 80, font(28, 700, UI), C.grey, 'center', 3);
  ctx.restore();
}

function kenapa(ctx, t) {
  topFade(ctx, 1, 600);
  kinetic(ctx, 'KENAPA', S.x, 330, 90, C.ink, 30.0, T.beza - 0.2, t);
  kinetic(ctx, 'PETANG MAHAL?', S.x, 440, 96, C.hot, 30.72, T.beza - 0.2, t);
  const lit = HOUSE_ON.filter((t0) => t >= t0).length / HOUSE_ON.length;
  demandMeter(ctx, W / 2, 790, 190, lerp(0.25, 0.98, E.outCubic(lit)), sp(t, 31.0) * (1 - prog(t, T.beza - 0.2, T.beza + 0.2)));
  const tags = [['BALIK KERJA', 32.32], ['AIRCOND', 33.26], ['MASAK', 34.24]];
  tags.forEach(([s, t0], i) => pill(ctx, s, [S.x, S.x + 345, S.x + 615][i], 1010, t0, T.beza - 0.2, t, { bg: C.ink, size: 34 }));
  kinetic(ctx, 'SERENTAK!', W / 2, 1230, 140, C.accent, 34.94, T.beza - 0.1, t, { align: 'center' });
}

function beza(ctx, t) {
  const k = sp(t, T.beza + 0.05), out = E.inCubic(prog(t, T.lg - 0.1, T.lg + 0.25));
  if (k <= 0 || out >= 1) return;
  veil(ctx, 0.55 * clamp(k) * (1 - out));
  ctx.save(); ctx.translate(0, out * -H); ctx.globalAlpha = clamp(k * 1.4);
  topFade(ctx, 1, 640);
  kinetic(ctx, 'BEZA DIA', S.x, 330, 100, C.ink, 35.68, 99, t);
  const base = 1180, scale = 26, bw = 300;
  const bar = (x, v, col, lbl, t0) => {
    const g = sp(t, t0, SPRING.bouncy), h = (v - 20) * scale * 2.0 * clamp(g, 0, 1.2);
    rrect(ctx, x, base - h, bw, h, 18); ctx.fillStyle = col; ctx.fill();
    text(ctx, v.toFixed(2), x + bw / 2, base - h - 24, font(72, 900, DISPLAY), col, 'center', -2);
    text(ctx, lbl, x + bw / 2, base + 52, font(32, 700, UI), C.ink, 'center', 2);
  };
  bar(S.x + 40, RATE.peak, C.hot, 'PUNCAK', 35.8);
  bar(W - S.x - 40 - bw, RATE.off, C.cold, 'LUAR PUNCAK', 36.1);
  const gk = sp(t, 37.08, SPRING.wobbly);
  if (gk > 0) {
    ctx.save(); ctx.translate(W / 2, 470); ctx.scale(gk, gk);
    rrect(ctx, -270, -70, 540, 140, 36); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '~4 SEN SEUNIT', 0, 26, font(68, 900, DISPLAY), '#fff', 'center', -2);
    ctx.restore();
    text(ctx, '28.52 - 24.43 = 4.09 sen/kWh', W / 2, 590, font(30, 700, UI), C.ink, 'center');
  }
  ctx.restore();
}

function lgScene(ctx, t) {
  topFade(ctx, 1 - prog(t, 42.6, 43.0) + prog(t, 46.6, 47.0), 700);
  kinetic(ctx, 'TAK NAK TUNGGU', W / 2, 340, 92, C.ink, 39.52, 42.6, t, { align: 'center' });
  kinetic(ctx, 'TENGAH MALAM?', W / 2, 450, 92, C.accent, 40.02, 42.6, t, { align: 'center' });
  callout(ctx, 'DELAY END', LAUNDRY.project('panel', W, H), -40, -330, 42.84, 46.6, t, { bg: C.accent, size: 44 });
  pill(ctx, 'SET SIAP 07:00 PAGI', W / 2, 330, 45.5, 49.4, t, { bg: C.ink, size: 46, align: 'center' });
  const h = laundryHour(t), running = drumSpeed(t) > 0 && t >= 46.8;
  // timelapse readout
  const tk = prog(t, 46.8, 47.0) * (1 - prog(t, 49.4, 49.7));
  if (tk > 0) {
    const hh = Math.floor(h % 24), mm = Math.floor((h % 1) * 60);
    ctx.save(); ctx.globalAlpha = tk;
    rrect(ctx, W / 2 - 230, 430, 460, 130, 30); ctx.fillStyle = running ? C.cold : 'rgba(22,23,26,0.9)'; ctx.fill();
    text(ctx, `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, W / 2, 525, font(92, 900, DISPLAY), '#fff', 'center', -2);
    ctx.restore();
    pill(ctx, 'MEMBASUH · LUAR PUNCAK', W / 2, 590, 47.4, 49.4, t, { bg: C.cold, size: 38, align: 'center' });
  }
}

function ingat(ctx, t) {
  veil(ctx, 0.5 * prog(t, T.ingat, T.ingat + 0.3));
  kinetic(ctx, 'INGAT!', S.x, 380, 130, C.accent, 49.76, 99, t);
  [['PERLU METER PINTAR', 51.2], ['MOHON DI myTNB', 52.34], ['SEMENANJUNG SAHAJA', 54.24]].forEach(([s, t0], i) => {
    const k = sp(t, t0, SPRING.bouncy);
    if (k <= 0) return;
    ctx.save(); ctx.translate(S.x, 520 + i * 200 + (1 - k) * 80); ctx.globalAlpha = clamp(k * 1.5);
    const sq = 0.05 * wobble(B(t - t0), 2.4, 5); ctx.scale(1 + sq, 1 - sq);
    rrect(ctx, 0, 0, S.w, 160, 30); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(80, 80, 40, 0, TAU); ctx.fillStyle = i === 2 ? C.hot : C.cold; ctx.fill();
    text(ctx, String(i + 1), 80, 100, font(54, 900, DISPLAY), '#fff', 'center');
    text(ctx, s, 150, 104, font(58, 900, DISPLAY), C.ink, 'left', -1);
    ctx.restore();
  });
}

function cta(ctx, t) {
  const k = sp(t, T.cta, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * H); ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, H); ctx.restore();
  kinetic(ctx, 'Nak tengok', S.x, 400, 60, '#fff', 55.54, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'MESIN BASUH', S.x, 520, 120, '#fff', 56.04, 99, t);
  kinetic(ctx, 'LG?', S.x, 640, 120, '#fff', 56.4, 99, t);
  kinetic(ctx, 'Jom datang', S.x, 790, 60, '#fff', 56.84, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'LG KIPMALL', S.x, 930, 140, '#fff', 57.82, 99, t);
  kinetic(ctx, 'BANGI', S.x, 1090, 150, '#fff', 58.4, 99, t);
  const bk = sp(t, 59.06, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 1150 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 230, 34); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, 'atau tekan link', 50, 82, font(44, 700, UI), C.grey);
    text(ctx, 'DI BIO', 50, 190, font(110, 900, DISPLAY), C.accent, 'left', -3);
    const ay = 150 - 14 * Math.abs(Math.sin(Math.max(0, t - 60.12) * 5)) * clamp(t - 60.12);
    ctx.translate(S.w - 120, ay);
    ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(54, -30); ctx.lineTo(20, -30); ctx.lineTo(20, 40); ctx.lineTo(-20, 40); ctx.lineTo(-20, -30); ctx.lineTo(-54, -30); ctx.closePath();
    ctx.fillStyle = C.accent; ctx.fill();
    ctx.restore();
  }
}

// ------------------------------------------------------------------ cameras
const V = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
function path(keys, t) {
  let i = 0;
  for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j;
  const nx = keys[i + 1];
  if (!nx) return [keys[i][1], keys[i][2]];
  const k = ease(prog(t, keys[i][0], nx[0]));
  return [V(keys[i][1], nx[1], k), V(keys[i][2], nx[2], k)];
}
const LAUNDRY_KEYS = [
  [0, [1.9, 1.7, 4.4], [0.15, 1.25, -0.6]],
  [9.9, [1.6, 1.55, 3.9], [0.15, 1.1, -0.6]],
  [T.lg, [1.9, 1.75, 4.6], [0.1, 1.35, -0.6]],
  [42.2, [1.9, 1.75, 4.6], [0.1, 1.35, -0.6]],
  [43.0, [0.75, 1.6, 1.15], [0.38, 1.42, -0.2]],
  [46.3, [0.75, 1.6, 1.15], [0.38, 1.42, -0.2]],
  [47.0, [0.4, 1.75, 4.8], [0.0, 1.45, -0.6]],
  [63, [-0.2, 1.8, 5.2], [0.0, 1.5, -0.6]],
];
const STREET_KEYS = [
  [T.biasa, [-3.5, 2.6, 13.5], [0, 2.4, 0]],
  [T.kenapa, [3.5, 2.4, 12.5], [0, 2.3, 0]],
  [T.kenapa + 0.01, [-4.0, 1.7, 8.5], [-1.0, 1.7, 0]],
  [T.lg, [3.0, 1.7, 8.5], [1.0, 1.7, 0]],
];

let LAUNDRY = null, STREET = null;

function laundryDisplay(t) {
  if (t < T.lg) return { top: 'COTTON', big: '1:15', col: '#7fd4ff' };
  if (t < 42.84) return { top: 'SEDIA', big: '--:--', col: '#9aa3ad' };
  if (t < 45.5) return { top: 'DELAY END', big: Math.floor(t * 2.5) % 2 ? '--:--' : '', col: '#ff6b8f' };
  if (drumSpeed(t) > 0) return { top: 'MEMBASUH · SIAP', big: '07:00', col: '#7fd4ff' };
  if (laundryHour(t) >= 31) return { top: 'SIAP', big: '07:00', col: '#7fe0a8' };
  return { top: 'DELAY END · SIAP', big: '07:00', col: '#ff6b8f' };
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 2,
  async init() {
    await G.initGL({ exposure: 0.85 });
    LAUNDRY = laundrySet(); STREET = streetSet();
  },
  draw(ctx, u, t) {
    if (t < T.cta + 0.6) {
      const street = t >= T.biasa && t < T.lg;
      if (street) {
        const [cam, at] = path(STREET_KEYS, t), hour = streetHour(t);
        G.renderSet(ctx, STREET, t, u, { cam, at, hour, lights: houseLights(t, hour) });
        if (t < T.kenapa + 0.4) { veil(ctx, 0.35); ring(ctx, W / 2, 780, 300, t, hour); tariffTitles(ctx, t); }
        if (t >= T.kenapa && t < T.beza + 0.3) kenapa(ctx, t);
        if (t >= T.beza) beza(ctx, t);
      } else {
        const [cam, at] = path(LAUNDRY_KEYS, t);
        G.renderSet(ctx, LAUNDRY, t, u, { cam, at, hour: laundryHour(t), spin: SPIN(t), running: drumSpeed(t) > 0 ? 1 : 0, display: laundryDisplay(t) });
        if (t < T.biasa) hook(ctx, t);
        if (t >= T.lg && t < T.ingat + 0.2) lgScene(ctx, t);
        if (t >= T.ingat) ingat(ctx, t);
      }
    }
    if (t >= T.cta) cta(ctx, t);
    if (t < T.cta) subtitle(ctx, t, SUBS);
  },
});
