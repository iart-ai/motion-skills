// LG PuriCare WD518AN: how it filters + how to change the filter + benefits + price. 86 s 9:16 TikTok-style 3-D reel
// (same family as lg-tips-penuh: HUD block, in-scene chips, keyword captions, the user's mascot).
// Facts: lg.com/my WD518AN product page (filters, UVnano, sterilisation, tap, volumes, temperatures, 17 cm, ThinQ) and
// LG Help Library "[LG Water Purifier] How to replace the filter" (steps, A1 6 months, B 12 months, 7-min rinse,
// hold Cold 3 s). Price from the user: RM8/month for the first 12 months, then RM70/month.
// VO: the user's own HeyGen voice clone (Muslimin Nading) at tempo 1.08, placed at +0.3 s; word times from HeyGen's
// timestamps aligned to the script (number words map onto the numerals shown).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { purifierSet } from './sets/purifier.js';
import { DISPLAY, UI, B, sp } from './kit.js';

const { W, H, FORMAT, E, prog, lerp, clamp, SPRING, font, text, rrect, TAU } = M;
const S = FORMAT.safe;
const YEL = '#FFC93C', RED = '#E5484D', GRN = '#3CCB7F', BLU = '#7FC8FF', INK = '#14181A', ORG = '#F09A4A', VIO = '#B48CFF';
const RAW = 'Air 0.537|paip 0.774|kat 1.011|rumah, 1.169|betul 1.682|ke 1.959|bersih? 2.078|Ni 2.631|LG 2.829|PuriCare 3.105|WD518AN. 3.54|Jom 5.515|tengok 5.752|macam 6.107|mana 6.344|dia 6.542|tapis 6.66|air! 6.897|Air 7.49|masuk, 7.688|terus 8.241|ke 8.478|penapis 8.596|A, 8.952|Pre 9.426|Carbon 9.703|Block 10.019|Plus. 10.177|Dia 10.802|buang 11.039|9 11.316|logam 11.593|berat, 11.869|macam 12.422|plumbum, 12.698|merkuri 13.568|dan 14.2|arsenik. 14.357|Lepas 15.187|tu, 15.504|penapis 15.938|B, 16.333|Ultra 16.807|Filtration. 17.202|Liangnya 18.15|cuma 18.545|0.1 19.336|hingga 20.126|0.3 20.837|mikron. 21.548|Bakteria 22.32|dan 22.913|norovirus 23.07|tersekat, 23.506|tapi 24.295|mineral 24.611|ionik 24.928|tetap 25.283|lalu. 25.52|Air 26.073|mengalir 26.507|dalam 26.903|paip 27.14|keluli 27.417|tahan 27.732|karat. 27.969|Tiada 28.641|tangki, 28.878|jadi 29.629|air 29.906|sentiasa 30.103|segar. 30.577|Muncung 31.406|disteril 31.802|UVnano 32.196|setiap 32.71|jam. 33.026|Paip 33.719|dalaman 34.036|pula 34.431|disteril 34.747|air 35.181|panas, 35.379|automatik 36.051|seminggu 36.485|sekali. 36.841|Paip 37.631|naik 37.907|turun 38.184|sendiri 38.421|ikut 38.777|cawan. 38.974|Pilih 39.827|120 40.419|hingga 41.012|1000 41.308|ml, 41.605|air 42.276|panas 42.474|40, 43.172|75, 43.87|atau 44.568|85 45.121|darjah. 45.674|Badan 46.543|langsing 46.819|17 47.214|cm, 47.609|boleh 48.281|kawal 48.519|guna 48.834|LG 49.071|ThinQ. 49.348|Tukar 50.059|penapis? 50.335|Senang 51.105|je. 51.579|Tarik 52.093|dulang. 52.369|Pusing 53.041|paip 53.396|ke 53.633|tepi. 53.752|Tarik 54.383|penutup 54.7|penapis. 55.016|Angkat 55.727|penapis, 56.241|pusing 57.031|lawan 57.426|jam, 57.702|tarik 58.216|keluar. 58.493|Pasang 59.265|penapis 59.62|baru, 59.937|tulisan 60.49|menghadap 60.924|kiri, 61.28|pusing 61.912|ikut 62.307|jam, 62.544|tekan 63.057|sampai 63.413|padat. 63.65|Pasang 64.401|balik 64.756|penutup, 64.994|mesin 65.665|bilas 66.02|sendiri 66.297|7 66.594|minit. 66.89|Lepas 67.482|tu, 67.798|tekan 68.272|lama 68.668|butang 68.905|sejuk 69.181|3 69.517|saat. 69.853|Siap! 70.248|Penapis 70.891|A, 71.285|6 71.66|bulan 72.036|sekali. 72.233|Penapis 73.024|B, 73.38|12 73.893|bulan 74.406|sekali. 74.604|Harga? 75.355|Langgan 75.863|RM8 76.356|sebulan 76.85|je, 77.206|untuk 77.601|12 77.977|bulan 78.352|pertama. 78.589|Harga 79.26|asal, 79.656|RM70 80.347|sebulan. 81.038|Tekan 81.591|link 81.868|kat 82.026|bio! 82.183'
  .split('|').map((x) => { const k = x.lastIndexOf(' '); return [x.slice(0, k), Number(x.slice(k + 1))]; });
const at = (i) => RAW[i][1];
const T = {
  hook: 0, A: at(18), B: at(38), pipe: at(59), uv: at(72), feat: at(86), change: at(113), tray: at(117), tap: at(119), cover: at(123),
  out: at(126), newA: at(133), back: at(145), rinse: at(148), reset: at(155), siap: at(161), sched: at(162), price: at(172), cta: at(185), end: 86,
};
const KEY_RED = new Set([6, 53, 183]);
const KEY_YEL = new Set([30, 31, 32, 34, 35, 37, 46, 48, 49, 50, 52, 55, 56, 63, 64, 65, 66, 67, 74, 82, 84, 87, 88, 93, 95, 99, 100, 102, 106, 112, 118, 120, 122, 124, 126, 130, 133, 135, 138, 141, 144, 151, 152, 158, 159, 160, 161, 164, 169, 174, 178]);

const HUD = [
  { t: T.hook, kick: 'LG PURICARE · WD518AN', kc: BLU, title: 'AIR PAIP, BETUL KE BERSIH?', main: 'JOM TENGOK CARA DIA TAPIS', sub: 'SISTEM PENAPIS ALL-PURI 4 PERINGKAT', acc: BLU, chip: 'TIADA TANGKI', cc: BLU },
  { t: T.A, kick: 'CARA TAPIS · PENAPIS A1', kc: ORG, title: 'A1 · PRE CARBON BLOCK+', main: 'BUANG 9 LOGAM BERAT', sub: 'MERKURI · PLUMBUM · ARSENIK · KADMIUM · DLL', acc: ORG, chip: '9 LOGAM BERAT', cc: ORG },
  { t: T.B, kick: 'CARA TAPIS · PENAPIS B', kc: BLU, title: 'B · ULTRA FILTRATION (UF)', main: 'LIANG 0.1 – 0.3 MIKRON', sub: 'BAKTERIA & NOROVIRUS TERSEKAT · MINERAL LALU', acc: BLU, chip: 'BUANG VIRUS', cc: BLU },
  { t: T.pipe, kick: 'KELEBIHAN 1', kc: GRN, title: 'PAIP KELULI TAHAN KARAT', main: 'TIADA TANGKI, AIR TERUS SEGAR', sub: 'DARI PENAPIS TERUS KE MUNCUNG', acc: GRN, chip: 'TANKLESS', cc: GRN },
  { t: T.uv, kick: 'KELEBIHAN 2', kc: VIO, title: 'STERIL UVNANO + AIR PANAS', main: 'MUNCUNG UV SETIAP JAM · 99.99%', sub: 'PAIP DALAMAN STERIL AUTO SEMINGGU SEKALI', acc: VIO, chip: 'STERIL AUTO', cc: VIO },
  { t: T.feat, kick: 'KELEBIHAN 3', kc: GRN, title: 'PAIP NAIK TURUN SENDIRI', main: '120 – 1000 ML · PANAS 40 / 75 / 85°C', sub: 'LANGSING 17 CM · LG THINQ · KUNCI KANAK-KANAK', acc: GRN, chip: 'AUTO', cc: GRN },
  { t: T.change, kick: 'TUKAR PENAPIS · DIY', kc: YEL, title: 'TUKAR SENDIRI, SENANG JE', main: '7 LANGKAH MUDAH', sub: 'IKUT PANDUAN RASMI LG', acc: YEL, chip: 'DIY', cc: YEL, steps: true },
  { t: T.sched, kick: 'JADUAL TUKAR PENAPIS', kc: YEL, title: 'BILA NAK TUKAR?', main: 'A1: 6 BULAN SEKALI  ·  B: 12 BULAN SEKALI', sub: 'ANGGARAN 10L SEHARI, KELUARGA 4 ORANG', acc: YEL, chip: 'PENAPIS', cc: YEL },
  { t: T.price, kick: 'LG SUBSCRIBE', kc: RED, title: 'HARGA LANGGANAN', main: 'RM8 SEBULAN · 12 BULAN PERTAMA', sub: 'HARGA ASAL RM70 SEBULAN', acc: RED, chip: 'PROMO', cc: RED },
];
const hudAt = (t) => { let i = 0; HUD.forEach((h, j) => { if (t >= h.t) i = j; }); return i; };
const STEPS = [
  [T.tray, 'TARIK DULANG KE DEPAN'], [T.tap, 'PUSING PAIP KE TEPI'], [T.cover, 'TARIK PENUTUP PENAPIS'],
  [T.out, 'ANGKAT · PUSING LAWAN JAM · TARIK'], [T.newA, 'BARU: TULISAN KE KIRI · IKUT JAM · TEKAN'],
  [T.back, 'PASANG PENUTUP · BILAS AUTO 7 MINIT'], [T.reset, 'TEKAN LAMA BUTANG SEJUK 3 SAAT'],
];

const HITS = [
  [0, 'open', 'impact'], [at(8), 'LG', 'pop', { pitch: 'C6' }], [at(11), 'jom', 'whoosh', { len: 0.4 }],
  [T.A, 'A', 'whoosh', { len: 0.4, from: 400, to: 5000 }],
  ...[31, 34, 35, 37].map((i, k) => [at(i), `metal ${k}`, 'tick']), [at(32), 'trapped', 'thud', { pitch: 120 }],
  [T.B, 'B', 'whoosh', { len: 0.4 }], [at(49), 'mikron', 'blip', { pitch: 'E6' }], [at(53), 'tersekat', 'thud', { pitch: 100 }], [at(57), 'mineral', 'bell', { pitch: 'A6' }],
  [T.pipe, 'pipe', 'whoosh', { len: 0.4 }], [at(67), 'tiada tangki', 'pop', { pitch: 'D6' }],
  [T.uv, 'uv', 'riser', { len: 0.6 }], [at(74), 'uvnano', 'blip', { pitch: 'G6' }], [at(82), 'panas', 'whoosh', { len: 0.6, from: 800, to: 3000 }],
  [T.feat, 'tap', 'boing', { pitch: 'C5', to: 'G5' }], ...[93, 95].map((i, k) => [at(i), `vol ${k}`, 'tick']), ...[99, 100, 102].map((i, k) => [at(i), `temp ${k}`, 'blip', { pitch: ['C6', 'E6', 'G6'][k] }]),
  [at(106), '17cm', 'pop', { pitch: 'C6' }], [at(112), 'thinq', 'bell', { pitch: 'A5' }],
  [T.change, 'change', 'impact'],
  [T.tray, 'tray', 'whoosh', { len: 0.3, from: 2000, to: 800 }], [T.tap, 'tap', 'click'], [T.cover, 'cover', 'thud', { pitch: 90 }],
  [at(128), 'twist out', 'click'], [at(131), 'out', 'whoosh', { len: 0.35 }], [at(139), 'twist in', 'click'], [at(142), 'push', 'thud', { pitch: 110 }],
  [T.back, 'cover back', 'thud', { pitch: 90 }], [T.rinse, 'rinse', 'riser', { len: 0.8 }], [at(157), 'press', 'click'], [T.siap, 'siap', 'bell', { pitch: 'E6' }],
  [T.sched, 'sched', 'whoosh', { len: 0.4 }], [at(164), '6 bulan', 'pop', { pitch: 'C6' }], [at(169), '12 bulan', 'pop', { pitch: 'E6' }],
  [T.price, 'price', 'impact'], [at(174), 'RM8', 'coins'], [at(183), 'RM70', 'thud', { pitch: 70 }], [T.cta, 'cta', 'bell', { pitch: 'A5' }],
].map(([s, ...r]) => [B(s), ...r]);

// ------------------------------------------------------------------ scene state
const sec = (t) => { let k = 'hook'; for (const n of ['A', 'B', 'pipe', 'uv', 'feat', 'change', 'sched', 'price']) if (t >= T[n]) k = n; return k; };
const SHOTS = {
  hook: [[1.7, 1.5, 6.0], [1.3, 1.4, 5.5], [0.3, 0.8, 0.4], [0.28, 0.78, 0.4]],
  A: [[1.7, 1.0, 3.3], [1.4, 0.9, 3.0], [-0.05, 0.5, 0.42], [-0.1, 0.5, 0.42]],
  B: [[-1.6, 1.0, 3.3], [-1.3, 0.95, 3.0], [0.1, 0.5, 0.42], [0.1, 0.52, 0.42]],
  pipe: [[2.3, 1.6, 4.1], [1.9, 1.45, 3.8], [0.0, 0.8, 0.5], [0.0, 0.8, 0.5]],
  uv: [[1.3, 0.95, 3.0], [1.0, 0.85, 2.7], [0.0, 0.58, 0.85], [0.0, 0.55, 0.85]],
  feat: [[1.0, 1.3, 4.9], [1.6, 1.35, 5.1], [0.0, 0.85, 0.5], [0.0, 0.85, 0.5]],
  change: [[2.0, 1.15, 4.4], [1.7, 1.1, 4.2], [-0.1, 0.65, 0.6], [-0.1, 0.65, 0.6]],
  sched: [[1.9, 1.4, 4.4], [1.5, 1.3, 4.1], [0.0, 0.65, 0.5], [0.0, 0.65, 0.5]],
  price: [[1.7, 1.5, 6.0], [1.3, 1.4, 5.7], [0.3, 0.8, 0.4], [0.28, 0.8, 0.4]],
};
const ORDER = ['hook', 'A', 'B', 'pipe', 'uv', 'feat', 'change', 'sched', 'price'];
const endOf = (s) => { const i = ORDER.indexOf(s); return i < ORDER.length - 1 ? T[ORDER[i + 1]] : T.end; };
function camAt(t) {
  const s = sec(t), [c0, c1, a0, a1] = SHOTS[s];
  // the reset step pushes in to the panel
  if (s === 'change' && t >= T.reset - 0.3) {
    const k = E.inOutCubic(prog(t, T.reset - 0.3, T.reset + 0.5));
    return { cam: [lerp(1.7, 0.9, k), lerp(1.1, 1.4, k), lerp(4.2, 3.2, k)], at: [-0.1 * (1 - k), lerp(0.65, 1.15, k), lerp(0.6, 0.95, k)], fov: 34 };
  }
  const k = E.inOutSine(prog(t, T[s === 'hook' ? 'hook' : s], endOf(s)));
  const punch = 1 - clamp(sp(t, T[s], SPRING.snappy));
  return { cam: c0.map((x, i) => lerp(x, c1[i], k)), at: a0.map((x, i) => lerp(x, a1[i], k)), fov: 34 + 4 * punch };
}
const ramp = (t, a, d = 0.5) => clamp(E.inOutCubic(prog(t, a, a + d)));
function sceneOpts(t) {
  const s = sec(t), { cam, at: aim, fov } = camAt(t);
  const o = { cam, at: aim, fov, xray: 0, flow: 0, metals: 0, germs: 0, minerals: 0, uv: 0, steam: 0, tapDrop: 0, cup: 0, pour: 0, cupShow: 1, tray: 0, headTurn: 0, cover: 0, aOut: 0, aIn: 0, hot: {}, display: { big: '250', small: 'ml' } };
  if (s === 'hook') { o.tapDrop = ramp(t, at(7), 0.6); o.pour = t > at(8) + 0.4 ? 1 : 0; o.cup = clamp(prog(t, at(8) + 0.4, T.A)) * 0.85; }
  if (s === 'A' || s === 'B' || s === 'pipe') {
    o.xray = s === 'A' ? ramp(t, T.A, 0.6) : 1; o.flow = 1;
    o.metals = s === 'A' ? clamp(prog(t, at(28), at(37))) : 1;
    o.germs = s === 'B' ? clamp(prog(t, at(50), at(53) + 0.5)) : s === 'pipe' ? 1 : 0;
    o.minerals = s !== 'A' && t > at(55) ? 1 : 0;
    o.hot = { A: s === 'A' ? ramp(t, at(22), 0.3) : 0, B: s === 'B' ? ramp(t, at(40), 0.3) : 0, pipe: s === 'pipe' ? ramp(t, at(62), 0.3) : 0 };
  }
  if (s === 'uv') { o.xray = 1 - ramp(t, T.uv, 0.5) * 0.6; o.flow = 1; o.metals = 1; o.germs = 1; o.uv = ramp(t, at(74), 0.3) * (t < at(77) + 0.2 ? 1 : 0.4); o.steam = t > at(81) ? 1 : 0; o.hot = { pipe: ramp(t, at(81), 0.3) }; o.display = { big: '85', small: '°C · STERIL', col: '#e5484d' }; }
  if (s === 'feat') {
    const k = t < at(88) + 0.2 ? ramp(t, at(86), 0.5) : 1 - ramp(t, at(90), 0.6) * 0.3;
    o.tapDrop = k; o.cup = 0.2;
    const vols = [[93, '120'], [94, '250'], [95, '1000']], temps = [[99, '40'], [100, '75'], [102, '85']];
    vols.forEach(([i, v]) => { if (t >= at(i)) o.display = { big: v, small: 'ml', press: 3 }; });
    temps.forEach(([i, v]) => { if (t >= at(i)) o.display = { big: v, small: '°C PANAS', col: '#e5484d', press: 2 }; });
    if (t >= at(104)) o.display = { big: '250', small: 'ml' };
  }
  if (s === 'change') {
    o.cupShow = 0;
    o.tray = ramp(t, T.tray, 0.5) * (1 - ramp(t, at(147), 0.5));
    o.headTurn = ramp(t, T.tap, 0.5) * (1 - ramp(t, at(147), 0.5));
    o.cover = ramp(t, T.cover, 0.6) * (1 - ramp(t, T.back, 0.6));
    o.aOut = clamp(prog(t, T.out, at(132) + 0.4));
    o.aIn = clamp(prog(t, T.newA, at(144) + 0.3));
    o.xray = t >= T.cover && t < T.back + 0.6 ? 0.25 : 0;
    if (t >= T.rinse) { const left = Math.max(0, 7 - Math.floor((t - T.rinse) * 3)); o.display = { big: `${left}:00`, small: 'BILAS AUTO', col: '#5aa9e6' }; }
    if (t >= T.reset) o.display = { big: '3s', small: 'TEKAN LAMA', press: Math.floor((t - T.reset) * 4) % 2 ? 0 : -1, drop: '#f09a4a' };
    if (t >= T.siap) o.display = { big: 'OK', small: 'PENAPIS BARU', col: '#3ccb7f', press: 0, drop: '#5aa9e6' };
  }
  if (s === 'sched') { o.xray = ramp(t, T.sched, 0.5) * 0.7; o.aIn = 1; o.aOut = 1; o.hot = { A: ramp(t, at(162), 0.3) * (1 - ramp(t, at(167), 0.3)), B: ramp(t, at(167), 0.3) }; o.flow = 1; }
  if (s === 'sched' || s === 'change') { if (o.aIn >= 1) o.aOut = 1; }
  if (s === 'price') { o.tapDrop = 1; o.cup = 0.85; }
  return o;
}

// ------------------------------------------------------------------ 2-D layers
function vignette(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, 'rgba(10,14,16,0.78)'); g.addColorStop(1, 'rgba(10,14,16,0)');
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
  chip(ctx, 'LG PURICARE', x, y0 - 70, BLU, 1, { size: 28 });
  chip(ctx, h.chip, W - S.x, y0 - 70, h.cc, sp(t, h.t + 0.1, SPRING.bouncy), { align: 'right', size: 24 });
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate((1 - clamp(k)) * -30, 0);
  ctx.letterSpacing = '3px'; text(ctx, h.kick, x, y0 + 28, font(24, 700, UI), h.kc); ctx.letterSpacing = '0px';
  text(ctx, h.title, x, y0 + 82, font(50, 900, DISPLAY), '#fff', 'left', -0.5);
  ctx.restore();
  if (h.steps) { stepList(ctx, t, x, y0 + 112); return; }
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate((1 - clamp(k)) * -30, 0);
  rrect(ctx, x, y0 + 112, S.w, 104, 12); ctx.fillStyle = 'rgba(16,20,22,0.9)'; ctx.fill();
  ctx.fillStyle = h.acc; ctx.fillRect(x, y0 + 112, 7, 104);
  ctx.font = font(32, 900, DISPLAY); const mw = ctx.measureText(h.main).width, ms = Math.min(32, 32 * (S.w - 60) / mw);
  text(ctx, h.main, x + 30, y0 + 160, font(ms, 900, DISPLAY), '#fff');
  ctx.letterSpacing = '2px'; text(ctx, h.sub, x + 30, y0 + 196, font(21, 700, UI), h.acc); ctx.letterSpacing = '0px';
  ctx.restore();
}
// filter change: the current step, big, with a row of 7 dots for progress
function stepList(ctx, t, x, y) {
  let i = -1; STEPS.forEach(([s], j) => { if (t >= s) i = j; });
  rrect(ctx, x, y, S.w, 104, 12); ctx.fillStyle = 'rgba(16,20,22,0.9)'; ctx.fill(); ctx.fillStyle = YEL; ctx.fillRect(x, y, 7, 104);
  if (i < 0) { text(ctx, '7 LANGKAH MUDAH', x + 30, y + 48, font(32, 900, DISPLAY), '#fff'); ctx.letterSpacing = '2px'; text(ctx, 'IKUT PANDUAN RASMI LG', x + 30, y + 84, font(21, 700, UI), YEL); ctx.letterSpacing = '0px'; return; }
  const k = sp(t, STEPS[i][0], SPRING.snappy);
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate((1 - clamp(k)) * 30, 0);
  ctx.letterSpacing = '2px'; text(ctx, `LANGKAH ${i + 1} / 7`, x + 30, y + 40, font(22, 700, UI), YEL); ctx.letterSpacing = '0px';
  ctx.font = font(32, 900, DISPLAY); const sw = ctx.measureText(STEPS[i][1]).width, ss = Math.min(32, 32 * (S.w - 60) / sw);
  text(ctx, STEPS[i][1], x + 30, y + 82, font(ss, 900, DISPLAY), '#fff');
  ctx.restore();
  for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.arc(x + S.w - 30 - (6 - j) * 26, y + 34, 8, 0, TAU); ctx.fillStyle = j <= i ? YEL : 'rgba(255,255,255,0.25)'; ctx.fill(); }
}
function tag(ctx, str, p, dx, dy, col, t0, t1, t) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t1, t1 + 0.2));
  if (k <= 0 || out >= 1) return;
  const [ax, ay] = p;
  ctx.font = font(26, 700, UI); ctx.letterSpacing = '2px'; const cw = ctx.measureText(str).width + 55; ctx.letterSpacing = '0px';
  const x = clamp(ax + dx, S.x, W - S.x - cw), y = ay + dy;
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.strokeStyle = col; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, x + 30, clamp(k)), lerp(ay, y + 46, clamp(k))); ctx.stroke();
  ctx.beginPath(); ctx.arc(ax, ay, 8, 0, TAU); ctx.fillStyle = col; ctx.fill();
  chip(ctx, str, x, y, col, k, { size: 26 });
  ctx.restore();
}
// a curved arrow showing a twist: ccw (lawan jam) or cw (ikut jam)
function twist(ctx, p, ccw, k) {
  if (k <= 0) return;
  const [x, y] = p, r = 95, a0 = ccw ? 0.2 : Math.PI - 0.2, sweep = (ccw ? -1 : 1) * 4.2 * clamp(k);
  ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.strokeStyle = YEL; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + sweep, ccw); ctx.stroke();
  const ae = a0 + sweep, hx = x + Math.cos(ae) * r, hy = y + Math.sin(ae) * r, d = ccw ? -1 : 1;
  ctx.translate(hx, hy); ctx.rotate(ae + d * Math.PI / 2);
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -16); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fillStyle = YEL; ctx.fill();
  ctx.restore();
}
function sceneTags(ctx, t) {
  const P = (n) => SET.project(n, W, H);
  tag(ctx, 'AIR PAIP MASUK', P('inlet'), 60, 120, BLU, at(19), T.B - 0.2, t);
  tag(ctx, 'A1 · PRE CARBON BLOCK+', P('A'), -260, -330, ORG, at(23), T.B - 0.2, t);
  tag(ctx, '9 LOGAM BERAT TERSEKAT', P('A'), -200, 220, ORG, at(30), T.B - 0.2, t);
  tag(ctx, 'B · ULTRA FILTRATION', P('B'), 0, -330, BLU, at(41), T.pipe - 0.2, t);
  tag(ctx, 'VIRUS & BAKTERIA TERSEKAT', P('B'), -120, 220, RED, at(52), T.pipe - 0.2, t);
  tag(ctx, 'MINERAL IONIK LALU', P('pipe'), -80, -260, GRN, at(55), T.pipe - 0.2, t);
  tag(ctx, 'PAIP KELULI TAHAN KARAT', P('pipe'), -200, -300, GRN, at(62), T.uv - 0.2, t);
  tag(ctx, 'TIADA TANGKI', P('inlet'), 20, 160, GRN, at(66), T.uv - 0.2, t);
  tag(ctx, 'UVNANO · SETIAP JAM', P('tap'), -280, 200, VIO, at(74), T.feat - 0.2, t);
  tag(ctx, 'STERIL AIR PANAS · MINGGUAN', P('tap'), -250, -380, RED, at(81), T.feat - 0.2, t);
  tag(ctx, 'NAIK TURUN 7 CM', P('tap'), 80, 140, GRN, at(87), at(92), t);
  tag(ctx, 'LG THINQ · APP', P('panel'), 90, -200, BLU, at(108), T.change - 0.2, t);
  tag(ctx, 'TARIK KE DEPAN', P('tray'), -60, 120, YEL, T.tray + 0.2, T.tap - 0.1, t);
  tag(ctx, 'PUSING KE TEPI', P('panel'), 60, -150, YEL, T.tap + 0.2, T.cover - 0.1, t);
  tag(ctx, 'TARIK PENUTUP', P('cover'), 80, 160, YEL, T.cover + 0.2, T.out - 0.1, t);
  tag(ctx, 'ANGKAT · LAWAN JAM', P('A'), -240, -300, YEL, T.out + 0.1, T.newA - 0.1, t);
  tag(ctx, 'TULISAN KE KIRI · IKUT JAM', P('A'), -240, -300, GRN, T.newA + 0.1, T.back - 0.1, t);
  tag(ctx, 'BILAS AUTO 7 MINIT', P('cover'), -60, 200, BLU, T.rinse, T.reset - 0.1, t);
  tag(ctx, 'TEKAN LAMA SEJUK 3s', P('panel'), -330, 260, YEL, T.reset + 0.3, T.sched - 0.2, t);
  tag(ctx, 'A1 · 6 BULAN SEKALI', P('A'), -260, 230, ORG, at(163), T.price - 0.2, t);
  tag(ctx, 'B · 12 BULAN SEKALI', P('B'), 20, -320, BLU, at(168), T.price - 0.2, t);
  const s = sec(t);
  if (s === 'change') {
    twist(ctx, P('A'), true, clamp(prog(t, at(128), at(130))) * (1 - clamp(prog(t, at(132), at(132) + 0.3))));
    twist(ctx, P('A'), false, clamp(prog(t, at(139), at(141))) * (1 - clamp(prog(t, at(143), at(143) + 0.3))));
  }
  if (s === 'feat') widthBracket(ctx, t, P);
}
function widthBracket(ctx, t, P) {
  const k = clamp(E.outCubic(prog(t, at(105), at(105) + 0.5))) * (1 - clamp(prog(t, at(108), at(108) + 0.3)));
  if (k <= 0) return;
  const [lx, ly] = P('L'), [rx, ry] = P('R'), y = Math.min(ly, ry) - 40, cx = (lx + rx) / 2;
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = YEL; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(lx, y + 20); ctx.lineTo(lx, y); ctx.lineTo(lerp(cx, lx, k), y); ctx.moveTo(lerp(cx, rx, k), y); ctx.lineTo(rx, y); ctx.lineTo(rx, y + 20); ctx.stroke();
  ctx.restore();
  chip(ctx, 'LANGSING 17 CM', cx, y - 70, YEL, k, { align: 'center', size: 28 });
}
// price card: RM70 struck out, RM8 big
function priceCard(ctx, t) {
  if (t < T.price) return;
  const k = sp(t, at(173), SPRING.bouncy); if (k <= 0) return;
  const x = S.x, y = 640, w = 540, h = 430;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(0, (1 - clamp(k)) * 80);
  rrect(ctx, x, y, w, h, 26); ctx.fillStyle = 'rgba(16,20,22,0.94)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = YEL; ctx.stroke();
  ctx.letterSpacing = '3px'; text(ctx, 'LANGGAN LG PURICARE', x + 34, y + 58, font(24, 700, UI), YEL); ctx.letterSpacing = '0px';
  const big = sp(t, at(174), SPRING.bouncy);
  ctx.save(); ctx.translate(x + 34, y + 210); ctx.scale(clamp(big, 0, 1.2), clamp(big, 0, 1.2));
  text(ctx, 'RM8', 0, 0, font(170, 900, DISPLAY), YEL, 'left', -4); ctx.restore();
  text(ctx, '/bulan', x + 360, y + 200, font(40, 700, UI), '#fff');
  text(ctx, '12 bulan pertama', x + 34, y + 270, font(36, 900, DISPLAY), '#fff');
  const o = sp(t, at(181), SPRING.snappy);
  if (o > 0) {
    ctx.globalAlpha = clamp(o * 1.5);
    text(ctx, 'Harga asal', x + 34, y + 345, font(30, 700, UI), 'rgba(255,255,255,0.7)');
    text(ctx, 'RM70/bulan', x + 34, y + 395, font(48, 900, DISPLAY), 'rgba(255,255,255,0.75)');
    const sk = clamp(prog(t, at(184), at(184) + 0.4)); ctx.fillStyle = RED; ctx.fillRect(x + 30, y + 378, 290 * sk, 7);
  }
  ctx.restore();
}
function mascot(ctx, t, IMG) {
  const show = (t < T.A - 0.2) || t >= T.price;
  if (!IMG.mascot || !show) return;
  const t0 = t < T.A ? 0.2 : T.price + 0.1, out = t < T.A ? clamp(prog(t, T.A - 0.6, T.A - 0.2)) : 0;
  const k = sp(t, t0, SPRING.snappy) * (1 - out), im = IMG.mascot, h = 980, w = (h * im.width) / im.height;
  const bob = 6 * Math.sin(t * 2.2);
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  ctx.drawImage(im, W - w + 70 + (1 - clamp(k)) * 420, H - h - 300 + bob, w, h);
  ctx.restore();
}
const CAP = (() => {
  const out = []; let cur = [];
  RAW.forEach((w, i) => { cur.push(i); if (/[.?!:]$/.test(w[0]) || cur.length >= 8) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  return out;
})();
function captions(ctx, t) {
  if (t < at(0) - 0.05 || t >= T.end - 0.3) return;
  let ci = 0; CAP.forEach((c, j) => { if (t >= at(c[0]) - 0.08) ci = j; });
  const c = CAP[ci], size = 62, f = font(size, 900, DISPLAY), maxW = W - 2 * S.x - 40;
  ctx.font = f; ctx.letterSpacing = '0px';
  const sw = size * 0.5;   // wide gaps: the 12px outline eats into a normal space
  const lines = [[]]; let lw = 0;
  c.forEach((i) => { const w = ctx.measureText(RAW[i][0]).width; if (lw + w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([i, w]); lw += w + sw; });
  const y0 = 1340 - (lines.length - 1) * 38;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, [, w]) => a + w, 0) + sw * (ln.length - 1);
    let x = W / 2 - tw / 2;
    ln.forEach(([i, w]) => {
      const spoken = t >= at(i) - 0.05;
      const col = KEY_RED.has(i) ? RED : KEY_YEL.has(i) ? YEL : '#fff';
      const s = spoken && t - at(i) < 0.25 ? 1.1 : 1;
      ctx.save(); ctx.translate(x + w / 2, y0 + li * 78); ctx.scale(s, s);
      ctx.font = f; ctx.letterSpacing = '0px'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(12,14,16,0.95)'; ctx.strokeText(RAW[i][0], 0, 0);
      ctx.fillStyle = spoken ? col : 'rgba(255,255,255,0.55)'; ctx.fillText(RAW[i][0], 0, 0);
      ctx.restore();
      x += w + sw;
    });
  });
}
function cta(ctx, t) {
  const k = sp(t, T.cta, SPRING.bouncy);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  const w = 660, h = 74, x = W / 2 - w / 2, y = 1520 + (1 - clamp(k)) * 60;
  rrect(ctx, x, y, w, h, 14); ctx.fillStyle = YEL; ctx.fill();
  ctx.letterSpacing = '3px'; text(ctx, 'TEKAN LINK DI BIO · LANGGAN SEKARANG', W / 2, y + 48, font(28, 900, DISPLAY), INK, 'center'); ctx.letterSpacing = '0px';
  ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp(k);
  text(ctx, '*RM8/bulan untuk 12 bulan pertama, kemudian RM70/bulan. Tertakluk terma LG Subscribe.', W / 2, 1640, font(23, 700, UI), 'rgba(255,255,255,0.8)', 'center');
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
    SET = purifierSet();
  },
  draw(ctx, u, t, IMG) {
    G.renderSet(ctx, SET, t, u, sceneOpts(t));
    vignette(ctx);
    mascot(ctx, t, IMG);
    sceneTags(ctx, t);
    priceCard(ctx, t);
    hud(ctx, t);
    captions(ctx, t);
    cta(ctx, t);
  },
});
