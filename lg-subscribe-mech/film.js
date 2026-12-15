// Macam mana tak bayar penuh? 55 s 9:16 "mechanism" explainer of LG Subscribe, after the cutaway-washer
// reel format (step header, running counter + status pill, glass shell, callouts, comic stamps, word captions).
// Pure function of time. VO: audio/vo.wav = ElevenLabs take placed at +0.6 s; WORDS are its word times.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { washerSet } from './sets/sets.js';
import { C, DISPLAY, UI, B, sp, kinetic, callout } from './kit.js';

const { W, H, FORMAT, E, prog, lerp, clamp, SPRING, font, text, rrect, TAU } = M;
const S = FORMAT.safe;
const VO = 0.6;
const YEL = '#F6C443';

// word timings from the ElevenLabs alignment (seconds in the take)
const WORDS = [['Mesin', 0], ['basuh', 0.4], ['LG', 0.8], ['baru,', 1.12], ['masuk', 1.84], ['rumah.', 2.16], ['Tapi', 2.8], ['tak', 3.36], ['bayar', 3.52], ['harga', 3.8], ['penuh', 3.96], ['pun.', 4.32], ['Macam', 4.96], ['mana', 5.2], ['boleh?', 5.52], ['Jom,', 6.24], ['kita', 6.8], ['bedah.', 7.04], ['Satu.', 7.92], ['Korang', 8.72], ['langgan,', 9.04], ['bukan', 9.84], ['beli.', 10.16], ['Bayaran', 10.96], ['pendahuluan?', 11.36], ['Kosong.', 12.32], ['Yang', 13.2], ['ada', 13.56], ['cuma', 13.84], ['bayaran', 14.16], ['bulanan,', 14.56], ['tetap,', 15.28], ['sama', 16], ['setiap', 16.4], ['bulan.', 16.76], ['Dua.', 17.6], ['Waranti,', 18.32], ['sehingga', 19.2], ['tujuh', 19.76], ['tahun.', 20.16], ['Motor,', 20.88], ['papan', 21.6], ['kawalan,', 21.92], ['semua', 22.72], ['dilindungi.', 23.16], ['Tiga.', 24.32], ['Servis', 25.04], ['penyelenggaraan,', 25.44], ['termasuk.', 26.48], ['Pakar', 27.36], ['LG', 27.68], ['datang', 28.04], ['servis,', 28.36], ['ikut', 28.96], ['jadual.', 29.28], ['Empat.', 30.24], ['Penapis', 30.88], ['dan', 31.44], ['alat', 31.6], ['ganti', 31.84], ['pun,', 32.24], ['termasuk.', 32.72], ['Tak', 33.6], ['payah', 33.76], ['cari', 34.12], ['sendiri.', 34.4], ['Lima.', 35.28], ['Semua', 36.08], ['urusan', 36.56], ['langganan,', 36.96], ['dalam', 37.68], ['app', 38.08], ['LG', 38.4], ['ThinQ.', 38.72], ['Dan', 39.6], ['bila', 39.76], ['tamat', 39.96], ['kontrak...', 40.32], ['mesin', 41.2], ['ni,', 41.6], ['jadi', 42.16], ['milik', 42.48], ['korang.', 42.84], ['Jadi,', 43.6], ['bukan', 44.24], ['beli.', 44.56], ['Langgan.', 45.28]]
  .map(([w, s]) => [w, s + VO]);
const at = (i) => WORDS[i][1];
const T = { bedah: 7.4, s1: 8.5, s2: 18.2, s3: 24.9, s4: 30.8, s5: 35.85, end: 40.2, wrap: 44.2, cta: 46.8, out: 55 };

// ------------------------------------------------------------------ steps: header, counter, status pill
const STEPS = [
  { t: 0, n: '', a: 'Macam mana ', b: 'tak bayar penuh?', yr: 0, pill: 'BELI TUNAI?', col: C.grey, sub: 'harga penuh sekali gus' },
  { t: T.s1, n: '1', a: 'Langgan, ', b: 'bukan beli', yr: 0, pill: 'LANGGAN', col: C.accent, sub: 'bayaran depan RM0' },
  { t: T.s2, n: '2', a: 'Waranti, ', b: 'sehingga 7 tahun', yr: 1, pill: 'DILINDUNGI', col: C.cold, sub: 'ikut pelan' },
  { t: T.s3, n: '3', a: 'Servis, ', b: 'termasuk', yr: 3, pill: 'DISERVIS', col: C.cold, sub: 'ikut jadual' },
  { t: T.s4, n: '4', a: 'Alat ganti, ', b: 'termasuk', yr: 4, pill: 'TERMASUK', col: C.cold, sub: 'penapis & alat ganti' },
  { t: T.s5, n: '5', a: 'Urus dalam ', b: 'LG ThinQ', yr: 5, pill: 'LG ThinQ', col: C.cold, sub: 'semua dalam app' },
  { t: T.end, n: '', a: 'Tamat kontrak, ', b: 'milik korang', yr: 7, pill: 'MILIK ANDA', col: '#2E9E62', sub: 'mesin jadi milik anda' },
  { t: T.wrap, n: '', a: 'Bukan beli. ', b: 'Langgan.', yr: 7, pill: 'MILIK ANDA', col: '#2E9E62', sub: 'mesin jadi milik anda' },
];
const stepAt = (t) => { let i = 0; STEPS.forEach((s, j) => { if (t >= s.t) i = j; }); return i; };

const HITS = [
  [0.0, 'open', 'impact'],
  [at(2), 'LG', 'pop', { pitch: 'C6' }],
  [at(10), 'penuh?!', 'boing', { pitch: 'G5', to: 'C6' }],
  [at(14), 'boleh?', 'tok', { pitch: 'E5' }],
  [T.bedah, 'glass shell', 'whoosh', { len: 0.6, from: 400, to: 5000 }],
  [T.s1, '1', 'impact'],
  [at(22), 'beli', 'click'],
  [at(25), 'RM0!', 'bell', { pitch: 'E6' }],
  ...Array.from({ length: 12 }, (_, k) => [at(30) + 0.12 + k * 0.1, `month ${k + 1}`, 'tick']),
  [T.s2, '2', 'whoosh', { len: 0.45 }],
  [at(38) + 0.1, '7 tahun', 'bell', { pitch: 'G5' }],
  [at(40), 'motor', 'pop', { pitch: 'C6' }],
  [at(41), 'papan', 'pop', { pitch: 'E6' }],
  [at(44), 'dilindungi', 'thud', { pitch: 90 }],
  [T.s3, '3', 'whoosh', { len: 0.45 }],
  [at(50) + 0.05, 'tok', 'tok', { pitch: 'G5' }],
  [at(50) + 0.24, 'tok', 'tok', { pitch: 'G5' }],
  [at(54), 'jadual', 'blip', { pitch: 'A5' }],
  [T.s4, '4', 'whoosh', { len: 0.45 }],
  [at(58), 'filter out', 'thud', { pitch: 120 }],
  [at(60), 'termasuk', 'pop', { pitch: 'D6' }],
  [at(62) + 0.1, 'filter in', 'click'],
  [T.s5, '5', 'whoosh', { len: 0.45 }],
  [at(68), 'wifi', 'blip', { pitch: 'C6' }],
  [at(68) + 0.18, 'wifi', 'blip', { pitch: 'E6' }],
  [at(68) + 0.36, 'wifi', 'blip', { pitch: 'G6' }],
  [at(72), 'ThinQ', 'bell', { pitch: 'A5' }],
  [T.end + 0.6, 'shell back', 'swell'],
  [at(80), 'milik korang', 'coins'],
  [at(80) + 0.05, 'milik', 'impact'],
  [T.wrap, 'bukan beli', 'whoosh', { len: 0.4 }],
  [at(85), 'langgan', 'thud', { pitch: 70 }],
  [T.cta, 'cta', 'impact'],
  [48.68, 'tekan link', 'pop', { pitch: 'C6' }],
  [49.44, 'bio', 'bell', { pitch: 'A5' }],
].map(([s, ...r]) => [B(s), ...r]);

// ------------------------------------------------------------------ the washer's state over time
const ease = E.inOutCubic;
const xray = (t) => clamp(E.outCubic(prog(t, T.bedah, T.bedah + 0.8)) - E.inOutCubic(prog(t, T.end + 0.6, T.end + 1.4)));
const drumSpeed = (t) => (t < T.bedah ? 0.7 : t >= T.s3 && t < T.s4 ? 1.4 : t >= T.end ? 0.5 : 0.25);
const SPIN = (() => {
  const step = 1 / 480, n = Math.ceil(56 / step) + 2, P = new Float64Array(n);
  for (let i = 1; i < n; i++) P[i] = P[i - 1] + drumSpeed((i - 0.5) * step) * step;
  return (t) => { const x = clamp(t, 0, 56) / step, i = Math.floor(x); return lerp(P[i], P[i + 1], x - i); };
})();
const win = (t, a, b, r = 0.3) => clamp(prog(t, a, a + r) - prog(t, b, b + r));
const hot = (t) => ({
  motor: win(t, at(40), T.s3 - 0.2), board: win(t, at(41), T.s3 - 0.2) + win(t, at(67), T.end),
  drum: win(t, at(47), T.s4 - 0.2), filter: win(t, at(56), T.s5 - 0.2),
});
const filterOut = (t) => E.outBack(prog(t, at(58), at(58) + 0.35)) - E.inOutCubic(prog(t, at(62) + 0.1, at(62) + 0.4));
const hop = (t) => 0.08 * Math.max(0, M.ring(t - at(80), 2.4, 4.5));
function display(t) {
  if (t >= T.s5 && t < T.end) return { top: 'ThinQ', big: 'ON', col: '#ff6b8f' };
  if (t >= T.end) return { top: 'MILIK ANDA', big: '✓', col: '#7fe0a8' };
  return { top: 'COTTON', big: '1:15', col: '#7fd4ff' };
}

// ------------------------------------------------------------------ cameras: arrive fast, then drift
const V = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const CAM = [
  // [t, cam, at, fov]  each step: a 0.9 s move, then a slow drift to the next key
  [0, [2.1, 1.7, 5.4], [0, 0.95, 0]],
  [T.bedah, [1.5, 1.6, 4.8], [0, 0.95, 0]],
  [T.bedah + 0.9, [2.4, 2.0, 4.0], [0, 0.9, 0]],
  [T.s2, [1.2, 2.1, 4.4], [0, 0.9, 0]],
  [T.s2 + 0.9, [-3.4, 1.8, 2.4], [0, 0.95, -0.25]],
  [T.s3, [-3.6, 2.2, 1.2], [0, 1.0, -0.25]],
  [T.s3 + 0.9, [1.0, 2.5, 3.7], [0, 0.85, 0]],
  [T.s4, [0.4, 2.3, 3.9], [0, 0.85, 0]],
  [T.s4 + 0.9, [2.3, 1.0, 3.0], [0.25, 0.55, 0.3]],
  [T.s5, [1.8, 0.9, 3.3], [0.2, 0.6, 0.3]],
  [T.s5 + 0.9, [1.1, 2.4, 3.1], [0.05, 1.45, 0.2]],
  [T.end, [0.5, 2.2, 3.3], [0.05, 1.4, 0.2]],
  [T.end + 1.2, [2.0, 1.5, 5.2], [0, 1.0, 0]],
  [T.cta, [1.2, 1.5, 5.6], [0, 1.0, 0]],
];
function camAt(t) {
  let i = 0;
  for (let j = 0; j < CAM.length; j++) if (t >= CAM[j][0]) i = j;
  const nx = CAM[i + 1];
  if (!nx) return pull(CAM[i][1], CAM[i][2]);
  const span = nx[0] - CAM[i][0], k = span < 1.5 ? ease(prog(t, CAM[i][0], nx[0])) : E.inOutSine(prog(t, CAM[i][0], nx[0]));
  return pull(V(CAM[i][1], nx[1], k), V(CAM[i][2], nx[2], k));
}
// keys were blocked close; pull every camera back along its view so the whole machine sits between header and captions
const pull = (c, a) => [a.map((x, i) => x + (c[i] - x) * 1.5), a];

// ------------------------------------------------------------------ 2-D layers
function backdrop(ctx) {
  // the studio fades to paper at the top so the header block reads (the reference's top band)
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, 'rgba(244,239,230,1)'); g.addColorStop(0.55, 'rgba(244,239,230,0.92)'); g.addColorStop(1, 'rgba(244,239,230,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 640);
}

function header(ctx, t) {
  const i = stepAt(t), s = STEPS[i], nx = STEPS[i + 1], t1 = nx ? nx.t - 0.3 : 99;
  const y = 300, size = 64;
  let x = S.x;
  if (s.n) x += kinetic(ctx, `${s.n} · `, x, y, size, C.ink, s.t, t1, t, { stagger: 0.02 });
  x += kinetic(ctx, s.a, x, y, size, C.ink, s.t + 0.04, t1, t, { stagger: 0.018 });
  kinetic(ctx, s.b, x, y, size, C.accent, s.t + 0.12, t1, t, { stagger: 0.018 });
}

function counter(ctx, t) {
  if (t >= T.cta) return;
  const i = stepAt(t), s = STEPS[i], prev = STEPS[Math.max(0, i - 1)];
  const v = lerp(prev.yr, s.yr, E.outCubic(prog(t, s.t, s.t + 0.9)));
  const pop = 1 + 0.08 * Math.max(0, M.ring(t - s.t - 0.9, 2, 5)) * (s.yr !== prev.yr);
  const yb = 455;
  ctx.save(); ctx.translate(S.x, yb); ctx.scale(pop, pop);
  const num = String(Math.round(v));
  text(ctx, num, 0, 0, font(150, 900, DISPLAY), C.ink, 'left', -4);
  ctx.font = font(150, 900, DISPLAY); const nw = ctx.measureText(num).width;
  text(ctx, 'tahun', nw + 16, -8, font(40, 700, UI), C.grey);
  text(ctx, 'contoh pelan 7 tahun', nw + 16, -58, font(26, 700, UI), '#9a9ca1');
  ctx.restore();
  // status pill on the right with the reference's progress line
  const f = font(34, 700, UI);
  ctx.font = f; ctx.letterSpacing = '3px';
  const pw = ctx.measureText(s.pill).width + 44, ph = 60, px = W - S.x - pw, py = yb - 112;
  const k = sp(t, s.t + 0.15, SPRING.bouncy);
  const lx0 = S.x + 420, prog7 = v / 7;
  ctx.save();
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.strokeStyle = '#d9d2c6'; ctx.beginPath(); ctx.moveTo(lx0, py + ph / 2); ctx.lineTo(px - 16, py + ph / 2); ctx.stroke();
  ctx.strokeStyle = s.col; ctx.beginPath(); ctx.moveTo(lx0, py + ph / 2); ctx.lineTo(lerp(lx0, px - 16, Math.max(0.04, prog7)), py + ph / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(lerp(lx0, px - 16, Math.max(0.04, prog7)), py + ph / 2, 10, 0, TAU); ctx.fillStyle = s.col; ctx.fill();
  ctx.translate(px + pw / 2, py + ph / 2); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k))); ctx.translate(-pw / 2, -ph / 2);
  rrect(ctx, 0, 0, pw, ph, ph / 2); ctx.fillStyle = s.col; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(s.pill, 22, ph / 2 + 2);
  ctx.restore();
  ctx.letterSpacing = '0px';
  text(ctx, s.sub, W - S.x, py + ph + 42, font(28, 700, UI), C.grey, 'right');
}

// comic stamp: heavy italic word that slams in tilted, holds, and drops out
function stamp(ctx, str, x, y, t0, t, { rot = -0.12, size = 104, col = C.accent, hold = 1.1 } = {}) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t0 + hold, t0 + hold + 0.25));
  if (k <= 0 || out >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(1.4, 1, clamp(k)) * (1 - 0.3 * out), lerp(1.4, 1, clamp(k)) * (1 - 0.3 * out));
  ctx.globalAlpha = clamp(k * 2) * (1 - out);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  const f = font(size, 900, DISPLAY);
  ctx.font = f; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.15; ctx.strokeStyle = col; ctx.strokeText(str, 0, 0);
  ctx.lineWidth = size * 0.05; ctx.strokeStyle = '#fff'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillText(str, 0, 0);
  ctx.restore();
}

// white info card (the reference's "AIR TERSISA" card)
function card(ctx, x, y, w, h, t0, t1, t, body) {
  const k = sp(t, t0, SPRING.snappy), out = E.inCubic(prog(t, t1, t1 + 0.3));
  if (k <= 0 || out >= 1) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
  ctx.translate(x, y + (1 - clamp(k)) * 60);
  ctx.shadowColor = 'rgba(40,30,20,0.18)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  rrect(ctx, 0, 0, w, h, 26); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  body(ctx, w, h);
  ctx.restore();
}

function overlays(ctx, t) {
  const P = (n) => LAUNDRY.project(n, W, H);
  // hook
  stamp(ctx, 'TAK BAYAR PENUH?!', W / 2, 1290, at(10), t, { size: 84, hold: 1.4 });
  stamp(ctx, 'JOM BEDAH!', W / 2 + 40, 800, at(17) - 0.1, t, { size: 96, rot: 0.08, col: C.cold, hold: 0.9 });
  // 1: no deposit, a fixed monthly payment
  card(ctx, S.x, 1080, 470, 300, at(23), T.s2 - 0.3, t, (c, w) => {
    text(c, 'BAYARAN', 34, 58, font(28, 700, UI), C.grey, 'left', 3);
    text(c, 'Pendahuluan', 34, 120, font(36, 700, UI), C.ink);
    const z = sp(t, at(25), SPRING.bouncy);
    c.save(); c.translate(w - 40, 124); c.scale(clamp(z), clamp(z)); text(c, 'RM0', 0, 0, font(58, 900, DISPLAY), C.accent, 'right'); c.restore();
    text(c, 'Bulanan', 34, 190, font(36, 700, UI), C.ink);
    for (let m = 0; m < 12; m++) {
      const b = sp(t, at(30) + 0.12 + m * 0.1, SPRING.bouncy);
      if (b <= 0) continue;
      const bh = 52 * clamp(b, 0, 1.2);
      rrect(c, 34 + m * 34, 262 - bh, 24, bh, 6); c.fillStyle = m % 2 ? '#e7a0b6' : C.accent; c.fill();
    }
    if (t > at(31)) text(c, 'TETAP', w - 40, 190, font(36, 900, DISPLAY), C.accent, 'right');
  });
  stamp(ctx, 'RM0!', W / 2 + 170, 820, at(25), t, { size: 150, hold: 1.2 });
  // 2: warranty up to 7 years on the parts that matter
  stamp(ctx, '7 TAHUN!', W / 2, 800, at(38) + 0.1, t, { size: 130, col: C.cold, hold: 1.0 });
  callout(ctx, 'MOTOR', P('motor'), -40, -170, at(40), T.s3 - 0.3, t, { bg: C.accent });
  callout(ctx, 'PAPAN KAWALAN', P('board'), -60, -230, at(41), T.s3 - 0.3, t, { bg: C.accent });
  stamp(ctx, 'DILINDUNGI', W / 2, 1330, at(44), t, { size: 92, rot: -0.06, col: C.cold, hold: 0.9 });
  // 3: scheduled maintenance
  callout(ctx, 'DRUM', P('drum'), -50, -210, at(47), T.s4 - 0.3, t, { bg: C.accent });
  stamp(ctx, 'TOK TOK!', W / 2 + 150, 820, at(50), t, { size: 110, col: C.cold, hold: 1.0 });
  card(ctx, S.x, 1110, W - 2 * S.x, 220, at(53), T.s4 - 0.3, t, (c, w) => {
    text(c, 'SERVIS BERKALA', 34, 58, font(28, 700, UI), C.grey, 'left', 3);
    const n = 6, x0 = 60, x1 = w - 60;
    c.lineWidth = 6; c.strokeStyle = '#e6e0d6'; c.beginPath(); c.moveTo(x0, 140); c.lineTo(x1, 140); c.stroke();
    for (let i = 0; i < n; i++) {
      const d = sp(t, at(54) + i * 0.09, SPRING.bouncy), x = lerp(x0, x1, i / (n - 1));
      if (d <= 0) continue;
      c.beginPath(); c.arc(x, 140, 20 * clamp(d, 0, 1.3), 0, TAU); c.fillStyle = C.cold; c.fill();
      text(c, '✓', x, 152, font(28, 900, DISPLAY), '#fff', 'center');
    }
    text(c, 'ikut jadual', w - 34, 58, font(28, 700, UI), C.cold, 'right');
  });
  // 4: filters and spare parts
  callout(ctx, 'PENAPIS', P('filter'), -220, -60, at(56), T.s5 - 0.3, t, { bg: C.accent });
  stamp(ctx, 'TUKAR!', W / 2 - 120, 800, at(58), t, { size: 140, hold: 1.0 });
  stamp(ctx, 'TERMASUK', W / 2 + 60, 1320, at(60), t, { size: 100, rot: 0.06, col: C.cold, hold: 1.4 });
  // 5: LG ThinQ, waves off the panel
  if (t > at(67) && t < T.end) {
    const [px, py] = P('panel');
    for (let i = 0; i < 3; i++) {
      const k = sp(t, at(68) + i * 0.18, SPRING.bouncy), out = prog(t, T.end - 0.3, T.end);
      if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha = clamp(k) * (1 - out); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = C.accent;
      ctx.beginPath(); ctx.arc(px, py - 70, 60 + i * 55, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); ctx.restore();
    }
  }
  stamp(ctx, 'LG ThinQ', W / 2, 1330, at(72), t, { size: 110, hold: 1.0 });
  // end: it is yours
  stamp(ctx, 'MILIK KORANG!', W / 2, 820, at(80), t, { size: 112, col: '#2E9E62', hold: 1.3 });
}

// word captions: up to 3 words a line, the spoken word lit (the reference's caption block)
const LINES = (() => {
  const out = []; let cur = [];
  WORDS.forEach((w, i) => { cur.push(i); if (/[.,?!]$/.test(w[0]) || cur.length === 3) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  return out;
})();
function captions(ctx, t) {
  if (t < WORDS[0][1] - 0.05 || t >= T.cta) return;
  let li = 0; LINES.forEach((l, j) => { if (t >= WORDS[l[0]][1] - 0.05) li = j; });
  const line = LINES[li], t0 = WORDS[line[0]][1] - 0.05;
  const size = 50, f = font(size, 900, DISPLAY);
  ctx.font = f;
  const pad = 14, gap = 12, ws = line.map((i) => ctx.measureText(WORDS[i][0]).width);
  const tw = ws.reduce((a, b) => a + b, 0) + gap * (line.length - 1) + pad * 2 * line.length;
  const y = 1500, k = sp(t, t0, SPRING.bouncy);
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(lerp(0.85, 1, clamp(k)), lerp(0.85, 1, clamp(k))); ctx.globalAlpha = clamp(k * 2);
  rrect(ctx, -tw / 2 - 12, -size * 0.95, tw + 24, size * 1.5, 18); ctx.fillStyle = 'rgba(20,20,22,0.9)'; ctx.fill();
  let x = -tw / 2;
  line.forEach((i, j) => {
    const lit = t >= WORDS[i][1] - 0.05 && (j === line.length - 1 || t < WORDS[line[j + 1]][1] - 0.05);
    const w = ws[j] + pad * 2;
    if (lit) { rrect(ctx, x, -size * 0.85, w, size * 1.3, 12); ctx.fillStyle = YEL; ctx.fill(); }
    text(ctx, WORDS[i][0], x + pad, size * 0.35, f, lit ? C.ink : '#fff');
    x += w + gap;
  });
  ctx.restore();
}

function wrap(ctx, t) {
  // "Bukan beli. Langgan." big under the header, on the hero shot
  if (t < T.wrap || t > T.cta + 0.4) return;
  kinetic(ctx, 'BUKAN BELI.', S.x, 1180, 130, C.ink, at(83), T.cta, t);
  kinetic(ctx, 'LANGGAN.', S.x, 1330, 170, C.accent, at(85), T.cta, t);
}

function cta(ctx, t) {
  const k = sp(t, T.cta, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * H); ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.translate(0, 230);
  kinetic(ctx, 'Nak tahu pelan', S.x, 470, 70, '#fff', 47.04, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'untuk rumah korang?', S.x, 560, 70, '#fff', 47.6, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'LG', S.x, 760, 190, '#fff', 47.9, 99, t);
  kinetic(ctx, 'SUBSCRIBE', S.x, 930, 150, '#fff', 48.1, 99, t);
  const bk = sp(t, 48.68, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 1020 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 230, 34); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, 'tekan link', 50, 82, font(44, 700, UI), C.grey);
    text(ctx, 'DI BIO', 50, 190, font(110, 900, DISPLAY), C.accent, 'left', -3);
    const ay = 150 - 14 * Math.abs(Math.sin(Math.max(0, t - 49.44) * 5)) * clamp(t - 49.44);
    ctx.translate(S.w - 120, ay);
    ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(54, -30); ctx.lineTo(20, -30); ctx.lineTo(20, 40); ctx.lineTo(-20, 40); ctx.lineTo(-20, -30); ctx.lineTo(-54, -30); ctx.closePath();
    ctx.fillStyle = C.accent; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  text(ctx, 'Langganan tertakluk pada terma & pelan LG Subscribe.', W / 2, 1640, font(26, 700, UI), 'rgba(255,255,255,0.75)', 'center');
}

let LAUNDRY = null;
M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 2,
  async init() {
    await G.initGL({ exposure: 0.78 });
    LAUNDRY = washerSet();
  },
  draw(ctx, u, t) {
    if (t < T.cta + 0.6) {
      const [cam, aim] = camAt(t);
      G.renderSet(ctx, LAUNDRY, t, u, { cam, at: aim, spin: SPIN(t), xray: xray(t), hot: hot(t), filterOut: filterOut(t), hop: hop(t), display: display(t) });
      backdrop(ctx);
      counter(ctx, t);
      header(ctx, t);
      overlays(ctx, t);
      wrap(ctx, t);
      captions(ctx, t);
    }
    if (t >= T.cta) cta(ctx, t);
  },
});
