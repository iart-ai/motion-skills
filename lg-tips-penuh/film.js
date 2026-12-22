// Sumbat penuh = baju tak bersih? 60 s 9:16 TikTok-style 3-D tips reel, after the "info card" format of
// instagram.com/reel/Dg-rfr1OzH7 (HUD top block, in-scene chips, big keyword captions, chibi character, hard cuts).
// Topic, script, set and character are our own. VO: ElevenLabs Ashraf at tempo 1.03, placed at +0.3 s.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { roomSet } from './sets/room.js';
import { DISPLAY, UI, B, sp } from './kit.js';

const { W, H, FORMAT, E, prog, lerp, clamp, SPRING, font, text, rrect, TAU } = M;
const S = FORMAT.safe;
const YEL = '#FFC93C', RED = '#E5484D', GRN = '#3CCB7F', INK = '#14181A';

const RAW = 'Tahu 0|tak, 0.24|sumbat 0.68|baju 1.28|penuh-penuh 1.6|dalam 2.36|mesin 2.64|basuh, 2.92|sebenarnya 3.52|buat 4.12|baju 4.32|makin 4.52|tak 4.907|bersih? 5.04|Mesin 6.08|front 6.48|load 6.72|basuh 7.12|dengan 7.48|cara 7.72|angkat 8.08|baju, 8.4|lepas 8.96|tu 9.28|jatuhkan. 9.52|Kalau 10.48|drum 10.8|penuh, 11.04|baju 11.64|tak 11.96|ada 12.107|ruang 12.24|nak 12.56|jatuh. 12.68|Jadi 13.36|kotoran 13.84|tak 14.373|tergosok. 14.56|Air 15.36|dan 15.68|sabun 15.84|pun 16.28|tak 16.44|sampai 16.64|ke 17.04|tengah 17.16|gumpalan 17.4|baju. 17.84|Sisa 18.56|sabun 18.92|tertinggal, 19.2|baju 20.04|keluar 20.32|masih 20.8|bau. 21.44|Lebih 22|teruk 22.24|lagi, 22.64|motor 23.2|dan 23.6|penyerap 23.76|hentak 24.12|kena 24.64|kerja 24.92|lebih 25.08|kuat. 25.36|Mesin 25.92|bergegar, 26.24|cepat 27.04|rosak. 27.44|Jadi, 28.24|ingat 28.88|tiga 29.2|cara 29.4|ni. 29.68|Satu: 30.32|isi 31.28|tiga 31.52|suku 31.92|drum 32.24|je. 32.6|Tinggalkan 33.04|ruang 33.52|lebih 33.8|kurang 34.08|satu 34.32|tapak 34.64|tangan 34.96|kat 35.28|atas. 35.6|Dua: 36.4|asingkan 37.32|baju 37.68|berat, 37.92|macam 38.48|tuala 38.8|dan 39.36|jeans, 39.52|dengan 40.12|baju 40.44|ringan. 40.72|Tiga: 41.6|pilih 42.36|kitaran 42.76|ikut 43.28|jenis 43.6|kain. 43.88|Mesin 44.72|basuh 45.08|LG 45.36|dengan 45.88|AI 46.24|Direct 46.64|Drive 46.96|boleh 47.44|kesan 47.8|berat 48.08|dan 48.56|jenis 48.72|kain 49.04|untuk 49.36|korang. 49.6|Ingat: 50.32|tiga 51|suku 51.28|drum, 51.52|satu 52.2|tapak 52.48|tangan, 52.8|asingkan, 53.52|pilih 54.44|kitaran. 54.8|Share 55.68|kat 56|family 56.24|yang 56.44|suka 56.64|sumbat 57.04|mesin, 57.4|dan 58|follow 58.16|untuk 58.56|tips 58.88|rumah 59.12|lagi! 59.44'
  .split('|').map((x) => { const k = x.lastIndexOf(' '); return [x.slice(0, k), Number(x.slice(k + 1)) / 1.03 + 0.3]; });
const at = (i) => RAW[i][1];
const T = { hook: 0, lift: at(14), packed: at(25), soap: at(38), shake: at(55), intro: at(70), r1: at(75), r2: at(90), r3: at(101), recap: at(122), cta: at(132), out: 60 };
const KEY_RED = new Set([4, 12, 13, 27, 29, 33, 36, 37, 42, 43, 50, 53, 54, 67, 68, 69]);
const KEY_YEL = new Set([2, 20, 24, 31, 40, 46, 58, 60, 61, 72, 77, 78, 79, 85, 86, 87, 91, 93, 95, 97, 100, 102, 103, 105, 106, 109, 111, 112, 113, 116, 119, 123, 124, 126, 127, 128, 129, 130, 131, 140]);

// HUD per section: kicker, title, panel main + sub, status chip
const HUD = [
  { t: T.hook, kick: 'TIPS BASUH · MITOS', kc: YEL, title: 'SUMBAT PENUH = JIMAT MASA?', main: 'BAJU MAKIN TAK BERSIH!', sub: 'SALAH FAHAM PALING BIASA', acc: RED, chip: 'X DRUM PENUH SANGAT', cc: RED },
  { t: T.lift, kick: 'TIPS BASUH · CARA KERJA', kc: '#7FC8FF', title: 'FRONT LOAD: ANGKAT & JATUH', main: 'BAJU DIANGKAT, LEPAS TU JATUH', sub: 'JATUHAN NI YANG GOSOK KOTORAN', acc: '#7FC8FF', chip: 'ADA RUANG', cc: GRN },
  { t: T.packed, kick: 'TIPS BASUH · PUNCA 1', kc: RED, title: '1. TIADA RUANG NAK JATUH!', main: 'KOTORAN TAK TERGOSOK', sub: 'BAJU BERPUSING SEKETUL', acc: RED, chip: 'X TAK JATUH', cc: RED },
  { t: T.soap, kick: 'TIPS BASUH · PUNCA 2', kc: RED, title: '2. SABUN TAK SAMPAI KE TENGAH!', main: 'SISA SABUN TERTINGGAL', sub: 'BAJU KELUAR MASIH BAU', acc: RED, chip: 'X MASIH BAU', cc: RED },
  { t: T.shake, kick: 'TIPS BASUH · PUNCA 3', kc: RED, title: '3. MESIN KERJA LEBIH KUAT!', main: 'MOTOR & PENYERAP HENTAK TERBEBAN', sub: 'MESIN BERGEGAR · CEPAT ROSAK', acc: RED, chip: '! BERGEGAR', cc: RED },
  { t: T.intro, kick: 'TIPS BASUH · CARA BETUL', kc: GRN, title: '3 CARA BASUH YANG BETUL', main: 'INGAT 3 CARA NI', sub: 'BAJU BERSIH · MESIN TAHAN LAMA', acc: GRN, chip: 'CARA BETUL', cc: GRN },
  { t: T.r1, kick: 'TIPS BASUH · CARA 1', kc: GRN, title: '1. ISI 3/4 DRUM JE', main: 'TINGGAL RUANG SATU TAPAK TANGAN', sub: 'DI ATAS BAJU DALAM DRUM', acc: GRN, chip: '3/4 DRUM', cc: GRN },
  { t: T.r2, kick: 'TIPS BASUH · CARA 2', kc: GRN, title: '2. ASINGKAN BERAT & RINGAN', main: 'TUALA & JEANS SATU MUATAN', sub: 'BAJU RINGAN MUATAN LAIN', acc: GRN, chip: 'ASINGKAN', cc: GRN },
  { t: T.r3, kick: 'TIPS BASUH · CARA 3', kc: GRN, title: '3. PILIH KITARAN IKUT KAIN', main: 'MESIN BASUH LG · AI DIRECT DRIVE', sub: 'KESAN BERAT & JENIS KAIN', acc: GRN, chip: 'AI DD', cc: GRN },
  { t: T.recap, kick: 'TIPS BASUH · INGAT', kc: YEL, title: 'INGAT 4 PERKARA NI!', main: '', sub: '', acc: YEL, chip: 'SHARE & FOLLOW', cc: YEL, list: true },
];
const hudAt = (t) => { let i = 0; HUD.forEach((h, j) => { if (t >= h.t) i = j; }); return i; };

const HITS = [
  [0, 'open', 'impact'],
  ...[0.9, 1.8, 2.7, 3.6, 4.5].map((s, k) => [s + 0.15, `stuff ${k}`, 'thud', { pitch: 140 - k * 8 }]),
  [at(13), 'bersih?', 'boing', { pitch: 'G5', to: 'C5' }],
  [T.lift, 'cut drum', 'whoosh', { len: 0.35 }],
  [at(20), 'angkat', 'blip', { pitch: 'C6' }],
  [at(24), 'jatuh', 'thud', { pitch: 90 }],
  [T.packed, 'packed', 'impact'],
  [at(33), 'jatuh?', 'pop', { pitch: 'C5', to: 'A4' }],
  [T.soap, 'cut soap', 'whoosh', { len: 0.35 }],
  [at(43), 'sampai', 'pop', { pitch: 'E5' }],
  [at(54), 'bau', 'boing', { pitch: 'E5', to: 'A4' }],
  [T.shake, 'shake', 'whoosh', { len: 0.4 }],
  [at(58), 'motor', 'pop', { pitch: 'C6' }],
  [at(60), 'penyerap', 'pop', { pitch: 'E6' }],
  ...Array.from({ length: 8 }, (_, k) => [at(66) + k * 0.16, `rattle ${k}`, 'tick']),
  [at(69), 'rosak', 'thud', { pitch: 70 }],
  [T.intro, 'rules', 'impact'],
  [T.r1, '1', 'whoosh', { len: 0.35 }],
  [at(86), 'tapak tangan', 'bell', { pitch: 'G5' }],
  [T.r2, '2', 'whoosh', { len: 0.35 }],
  [at(93), 'berat', 'thud', { pitch: 110 }],
  [at(100), 'ringan', 'pop', { pitch: 'E6' }],
  [T.r3, '3', 'whoosh', { len: 0.35 }],
  [at(111), 'AI DD', 'blip', { pitch: 'A5' }],
  [at(116), 'berat ok', 'bell', { pitch: 'E6' }],
  [at(119), 'kain ok', 'bell', { pitch: 'A6' }],
  [T.recap, 'recap', 'impact'],
  ...[123, 126, 129, 130].map((i, k) => [at(i), `check ${k}`, 'blip', { pitch: ['C6', 'D6', 'E6', 'G6'][k] }]),
  [at(140), 'follow', 'bell', { pitch: 'A5' }],
].map(([s, ...r]) => [B(s), ...r]);

// ------------------------------------------------------------------ scene state
const sectionAt = (t) => (t < T.lift ? 'hook' : t < T.packed ? 'lift' : t < T.soap ? 'packed' : t < T.shake ? 'soap' : t < T.intro ? 'shake' : t < T.r1 ? 'intro' : t < T.r2 ? 'r1' : t < T.r3 ? 'r2' : t < T.recap ? 'r3' : 'recap');
const speed = (t) => { const s = sectionAt(t); return s === 'packed' || s === 'soap' ? 0.22 : s === 'shake' ? 1.1 : 0.5; };
const SPIN = (() => {
  const step = 1 / 480, n = Math.ceil(61 / step) + 2, P = new Float64Array(n);
  for (let i = 1; i < n; i++) P[i] = P[i - 1] + speed((i - 0.5) * step) * step;
  return (t) => { const x = clamp(t, 0, 61) / step, i = Math.floor(x); return lerp(P[i], P[i + 1], x - i); };
})();
// [section, cam0, cam1, aim0, aim1, fov]
const SHOTS = {
  hook: [[1.5, 1.7, 6.3], [1.1, 1.5, 5.5], [-0.05, 0.85, 0], [-0.1, 0.85, 0], 34],
  lift: [[-0.05, 0.95, 3.5], [-0.25, 0.85, 3.1], [-0.35, 0.72, 0.1], [-0.35, 0.72, 0.1], 34],
  packed: [[-0.75, 0.9, 3.3], [-0.5, 0.85, 3.0], [-0.35, 0.72, 0.1], [-0.35, 0.72, 0.1], 34],
  soap: [[-0.3, 1.15, 3.3], [-0.35, 1.0, 2.95], [-0.35, 0.7, 0.1], [-0.35, 0.7, 0.1], 34],
  shake: [[3.4, 1.9, 4.8], [3.0, 1.6, 4.3], [-0.15, 0.8, -0.2], [-0.15, 0.78, -0.2], 34],
  intro: [[2.0, 1.7, 6.2], [1.6, 1.5, 5.6], [0.2, 0.9, 0], [0.2, 0.88, 0], 34],
  r1: [[-0.35, 0.95, 3.4], [-0.3, 0.85, 3.0], [-0.35, 0.74, 0.1], [-0.35, 0.74, 0.1], 34],
  r2: [[0.2, 2.1, 4.9], [-0.1, 1.9, 4.4], [-0.3, 0.45, 0.6], [-0.3, 0.45, 0.6], 34],
  r3: [[0.5, 1.75, 3.6], [0.3, 1.65, 3.2], [-0.3, 1.35, 0.1], [-0.3, 1.38, 0.1], 34],
  recap: [[1.9, 1.7, 6.3], [1.4, 1.5, 5.5], [0.1, 0.88, 0], [0.1, 0.86, 0], 34],
};
const SEC_T = { hook: T.hook, lift: T.lift, packed: T.packed, soap: T.soap, shake: T.shake, intro: T.intro, r1: T.r1, r2: T.r2, r3: T.r3, recap: T.recap };
const SEC_END = { hook: T.lift, lift: T.packed, packed: T.soap, soap: T.shake, shake: T.intro, intro: T.r1, r1: T.r2, r2: T.r3, r3: T.recap, recap: T.out };
function camAt(t) {
  const s = sectionAt(t), [c0, c1, a0, a1, fov] = SHOTS[s];
  const k = E.inOutSine(prog(t, SEC_T[s], SEC_END[s]));
  const punch = 1 - clamp(sp(t, SEC_T[s], SPRING.snappy));    // every hard cut lands with a small push-in
  return { cam: c0.map((x, i) => lerp(x, c1[i], k)), at: a0.map((x, i) => lerp(x, a1[i], k)), fov: fov + 4 * punch };
}
function charAt(t) {
  const s = sectionAt(t);
  if (s === 'hook') { const p = (t % 0.9) / 0.9; return { x: 0.62, z: 0.55, ry: -1.05, armR: 0.6 + 1.3 * Math.sin(Math.PI * p) ** 2, armL: 0.25, bob: 0.02 * Math.sin(t * 7), nod: 0.15 * Math.sin(Math.PI * p) }; }
  if (s === 'shake') return { x: 0.75, z: 0.5, ry: -0.7, armR: 2.7 + 0.15 * Math.sin(t * 20), armL: 2.7 + 0.15 * Math.sin(t * 20 + 1), bob: 0.03 * Math.abs(Math.sin(t * 12)), tilt: 0.1 * Math.sin(t * 9) };
  if (s === 'intro') return { x: 0.7, z: 0.5, ry: -0.45, armR: 2.9 - 0.25 * Math.abs(Math.sin(t * 4)), armL: 0.2, nod: -0.1, bob: 0 };
  if (s === 'r2') return { x: 1.05, z: 0.35, ry: -0.8, armR: 1.4, armL: 0.2, nod: 0.25 };
  if (s === 'recap') return { x: 0.7, z: 0.5, ry: -0.35, armR: t > at(140) ? 2.8 : 1.2 + 0.2 * Math.sin(t * 3), armL: 0.2, bob: t > at(140) ? 0.05 * Math.abs(Math.sin(t * 6)) : 0, tilt: 0.12 };
  return { x: 0.7, z: 0.5, ry: -0.6, armR: 0.2, armL: 0.2 };
}
function sceneOpts(t) {
  const s = sectionAt(t), { cam, at: aim, fov } = camAt(t);
  const o = { cam, at: aim, fov, spin: SPIN(t), char: charAt(t), load: 'tumble', count: 11, door: 0, suds: null, xray: 0, hot: {}, shake: 0, baskets: 0, display: { top: 'COTTON', big: '1:15' } };
  if (s === 'hook') { o.door = 1; o.load = 'packed'; o.pileK = clamp(t / (T.lift - 0.5)); o.display = { top: 'MUATAN', big: 'PENUH!', col: '#ff6b6b' }; }
  if (s === 'packed') o.load = 'packed';
  if (s === 'soap') { o.load = 'packed'; o.suds = 'ring'; }
  if (s === 'shake') { o.load = 'packed'; o.xray = clamp(E.outCubic(prog(t, T.shake, T.shake + 0.6))); o.shake = clamp(prog(t, at(64), at(66))); o.hot = { motor: clamp(prog(t, at(58), at(58) + 0.3)), shock: clamp(prog(t, at(60), at(60) + 0.3)) }; o.display = { top: 'MUATAN', big: 'BERAT!', col: '#ff6b6b' }; }
  if (s === 'lift' || s === 'r1') o.suds = s === 'lift' && t > at(20) ? 'all' : null;
  if (s === 'r2') o.baskets = clamp(sp(t, T.r2 + 0.1, SPRING.bouncy), 0, 1.2);
  if (s === 'r3') o.display = t < at(115) ? { top: 'AI DD', big: 'KESAN...', col: '#7fd4ff' } : t < at(118) ? { top: 'AI DD · BERAT', big: 'OK ✓', col: '#7fe0a8' } : { top: 'AI DD · KAIN', big: 'LEMBUT ✓', col: '#7fe0a8' };
  if (s === 'recap') { o.display = { top: 'SIAP', big: '✓', col: '#7fe0a8' }; o.char.show = false; }
  return o;
}

// ------------------------------------------------------------------ 2-D layers
function vignette(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, 'rgba(10,14,16,0.75)'); g.addColorStop(1, 'rgba(10,14,16,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
  const b = ctx.createLinearGradient(0, H - 760, 0, H);
  b.addColorStop(0, 'rgba(10,14,16,0)'); b.addColorStop(1, 'rgba(10,14,16,0.7)');
  ctx.fillStyle = b; ctx.fillRect(0, H - 760, W, 760);
}
function chip(ctx, str, x, y, col, k, { align = 'left', size = 26, bg = 'rgba(16,20,22,0.92)' } = {}) {
  if (k <= 0) return 0;
  ctx.save();
  ctx.font = font(size, 700, UI); ctx.letterSpacing = `${size * 0.08}px`;
  const w = ctx.measureText(str).width + size * 2.1, h = size * 1.75;
  const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  ctx.globalAlpha = clamp(k * 1.5);
  ctx.translate(x0 + w / 2, y + h / 2); ctx.scale(lerp(0.8, 1, clamp(k)), lerp(0.8, 1, clamp(k))); ctx.translate(-w / 2, -h / 2);
  rrect(ctx, 0, 0, w, h, 12); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = col; ctx.stroke();
  ctx.beginPath(); ctx.arc(size * 0.85, h / 2, size * 0.24, 0, TAU); ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(str, size * 1.4, h / 2 + 1);
  ctx.restore(); ctx.letterSpacing = '0px';
  return w;
}
function hud(ctx, t) {
  const i = hudAt(t), h = HUD[i], k = sp(t, h.t, SPRING.snappy);
  const x = S.x, y0 = 250;
  chip(ctx, 'TIPS BASUH', x, y0 - 70, YEL, 1, { size: 28 });
  chip(ctx, h.chip, W - S.x, y0 - 70, h.cc, sp(t, h.t + 0.1, SPRING.bouncy), { align: 'right', size: 24 });
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate((1 - clamp(k)) * -30, 0);
  ctx.letterSpacing = '3px'; text(ctx, h.kick, x, y0 + 28, font(24, 700, UI), h.kc); ctx.letterSpacing = '0px';
  text(ctx, h.title, x, y0 + 82, font(50, 900, DISPLAY), '#fff', 'left', -0.5);
  if (!h.list) {
    rrect(ctx, x, y0 + 112, S.w, 104, 12); ctx.fillStyle = 'rgba(16,20,22,0.9)'; ctx.fill();
    ctx.fillStyle = h.acc; ctx.fillRect(x, y0 + 112, 7, 104);
    text(ctx, h.main, x + 30, y0 + 160, font(32, 900, DISPLAY), '#fff');
    ctx.letterSpacing = '2px'; text(ctx, h.sub, x + 30, y0 + 196, font(21, 700, UI), h.acc); ctx.letterSpacing = '0px';
  }
  ctx.restore();
  if (h.list) recapList(ctx, t, x, y0 + 112);
}
function recapList(ctx, t, x, y) {
  const items = [[123, '3/4 DRUM JE'], [126, 'RUANG SATU TAPAK TANGAN'], [129, 'ASINGKAN BERAT & RINGAN'], [130, 'PILIH KITARAN IKUT KAIN']];
  items.forEach(([wi, s], k) => {
    const a = sp(t, at(wi), SPRING.bouncy); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(a * 1.5); ctx.translate((1 - clamp(a)) * -40, 0);
    const yy = y + k * 66;
    rrect(ctx, x, yy, S.w, 56, 10); ctx.fillStyle = 'rgba(16,20,22,0.9)'; ctx.fill();
    ctx.fillStyle = GRN; ctx.fillRect(x, yy, 7, 56);
    text(ctx, `${k + 1}  ${s}`, x + 28, yy + 38, font(28, 900, DISPLAY), '#fff');
    text(ctx, '✓', x + S.w - 30, yy + 40, font(34, 900, DISPLAY), GRN, 'right');
    ctx.restore();
  });
}
// a chip floating above a point in the scene, joined by a thin leader
function tag(ctx, str, p, dx, dy, col, t0, t1, t) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t1, t1 + 0.2));
  if (k <= 0 || out >= 1) return;
  const [ax, ay] = p, x = clamp(ax + dx, S.x, W - S.x - 380), y = ay + dy;
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.strokeStyle = col; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, x + 30, clamp(k)), lerp(ay, y + 46, clamp(k))); ctx.stroke();
  ctx.beginPath(); ctx.arc(ax, ay, 8, 0, TAU); ctx.fillStyle = col; ctx.fill();
  chip(ctx, str, x, y, col, k, { size: 26 });
  ctx.restore();
}
function sceneTags(ctx, t) {
  const P = (n) => SET.project(n, W, H);
  tag(ctx, 'X PENUH · TAK MUAT', P('door'), 120, -330, RED, 1.2, T.lift - 0.2, t);
  tag(ctx, 'ANGKAT → JATUH = GOSOK', P('drumGap'), -200, -300, '#7FC8FF', at(20), T.packed - 0.2, t);
  tag(ctx, 'X TIADA RUANG NAK JATUH', P('centre'), -220, -360, RED, at(31), T.soap - 0.2, t);
  tag(ctx, 'SABUN DI TEPI JE', P('drumL'), 0, -380, YEL, at(40), T.shake - 0.2, t);
  tag(ctx, 'X TENGAH TAK SAMPAI', P('centre'), -120, 240, RED, at(43), T.shake - 0.2, t);
  tag(ctx, 'MOTOR', P('motor'), -260, -260, RED, at(58), T.intro - 0.2, t);
  tag(ctx, 'PENYERAP HENTAK', P('shock'), 40, 200, RED, at(60), T.intro - 0.2, t);
  tag(ctx, 'BERAT: TUALA · JEANS', P('heavy'), -60, -330, '#7FC8FF', at(93), T.r3 - 0.2, t);
  tag(ctx, 'RINGAN: T-SHIRT', P('light'), 20, -250, GRN, at(100) - 0.3, T.r3 - 0.2, t);
  tag(ctx, 'AI DD · KESAN BERAT & KAIN', P('panel'), -240, 230, GRN, at(111), T.recap - 0.2, t);
  if (sectionAt(t) === 'r1') palmGap(ctx, t, P);
}
// rule 1: a bracket marking the free space above the load
function palmGap(ctx, t, P) {
  const k = clamp(E.outCubic(prog(t, at(81), at(81) + 0.5)));
  if (k <= 0) return;
  const [tx, ty] = P('drumTop'), [, gy] = P('drumGap'), [lx] = P('drumL');
  const x = lx + 30, w = (tx - lx) * 2 - 60;
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(60,203,127,0.22)'; ctx.fillRect(x, ty, w, (gy - ty) * k);
  ctx.setLineDash([16, 10]); ctx.strokeStyle = GRN; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w * k, gy); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  chip(ctx, 'RUANG 1 TAPAK TANGAN', W / 2, ty - 70, GRN, sp(t, at(85), SPRING.bouncy), { align: 'center', size: 28 });
  chip(ctx, '3/4 DRUM', W / 2, gy + 30, GRN, sp(t, at(77), SPRING.bouncy), { align: 'center', size: 28 });
}

// big centred captions: sentence-sized lines, key words coloured, the spoken word pops
const CAP = (() => {
  const out = []; let cur = [];
  RAW.forEach((w, i) => { cur.push(i); if (/[.?!:]$/.test(w[0]) || cur.length >= 8) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  return out;
})();
function captions(ctx, t) {
  if (t < at(0) - 0.05 || t >= T.out - 0.2) return;
  let ci = 0; CAP.forEach((c, j) => { if (t >= at(c[0]) - 0.08) ci = j; });
  const c = CAP[ci], size = 66, f = font(size, 900, DISPLAY), maxW = W - 2 * S.x - 40;
  ctx.font = f; ctx.letterSpacing = '0px';
  const sw = size * 0.5;   // wide gaps: the 12px outline eats into a normal space
  const lines = [[]]; let lw = 0;
  c.forEach((i) => { const w = ctx.measureText(RAW[i][0]).width; if (lw + w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([i, w]); lw += w + sw; });
  const y0 = 1330 - (lines.length - 1) * 40;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, [, w]) => a + w, 0) + sw * (ln.length - 1);
    let x = W / 2 - tw / 2;
    ln.forEach(([i, w]) => {
      const spoken = t >= at(i) - 0.05, k = sp(t, at(i) - 0.05, SPRING.bouncy);
      const col = KEY_RED.has(i) ? RED : KEY_YEL.has(i) ? YEL : '#fff';
      const s = spoken ? 1 + 0.12 * Math.max(0, 1 - Math.abs(k - 1) * 3) * (t - at(i) < 0.4) : 1;
      ctx.save(); ctx.translate(x + w / 2, y0 + li * 82); ctx.scale(s, s);
      ctx.font = f; ctx.letterSpacing = '0px'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(12,14,16,0.95)'; ctx.strokeText(RAW[i][0], 0, 0);
      ctx.fillStyle = spoken ? col : 'rgba(255,255,255,0.55)'; ctx.fillText(RAW[i][0], 0, 0);
      ctx.restore();
      x += w + sw;
    });
  });
}
// the user's mascot (assets/mascot.png, cut out thighs-up) presents the recap from the right edge
function mascot(ctx, t, IMG) {
  if (!IMG.mascot || t < T.recap) return;
  const k = sp(t, T.recap + 0.1, SPRING.snappy), im = IMG.mascot, h = 1000, w = (h * im.width) / im.height;
  const bob = 6 * Math.sin((t - T.recap) * 2.2);
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  ctx.drawImage(im, W - w + 60 + (1 - clamp(k)) * 400, H - h - 280 + bob, w, h);
  ctx.restore();
}
function cta(ctx, t) {
  const k = sp(t, at(140), SPRING.bouncy);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  const w = 640, h = 70, x = W / 2 - w / 2, y = 1520 + (1 - clamp(k)) * 60;
  rrect(ctx, x, y, w, h, 14); ctx.fillStyle = YEL; ctx.fill();
  ctx.letterSpacing = '3px'; text(ctx, 'FOLLOW · SHARE KAT FAMILY', W / 2, y + 46, font(30, 900, DISPLAY), INK, 'center'); ctx.letterSpacing = '0px';
  ctx.restore();
}

let SET = null;
M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  images: { mascot: 'assets/mascot.png' },
  hits: HITS,
  samples: 2,
  async init() {
    await G.initGL({ exposure: 0.95 });
    SET = roomSet();
  },
  draw(ctx, u, t, IMG) {
    G.renderSet(ctx, SET, t, u, sceneOpts(t));
    vignette(ctx);
    mascot(ctx, t, IMG);
    sceneTags(ctx, t);
    hud(ctx, t);
    captions(ctx, t);
    cta(ctx, t);
  },
});
