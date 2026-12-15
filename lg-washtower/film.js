// LG WashTower: RM110 sebulan. 59 s 9:16 cutaway explainer + price/value, same family as lg-subscribe-mech.
// Facts: lg.com/my WT1410NHEG LG Subscribe page (15 Dec 2026): 14 kg washer + 10 kg dryer one body, AI Direct Drive,
// TurboWash 360, centre control, ThinQ; 5-year plan RM220/month, 50% off (RM110) for the first 9 months, regular
// technician visit once / 6 months. VO: ElevenLabs take at 1.1x tempo, placed at +0.4 s.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { towerSet } from './sets/sets.js';
import { C, DISPLAY, UI, B, sp, kinetic, callout } from './kit.js';

const { W, H, FORMAT, E, prog, lerp, clamp, SPRING, font, text, rrect, TAU } = M;
const S = FORMAT.safe;
const YEL = '#F6C443', GREEN = '#2E9E62';
const RAW = [['Basuh,', 0], ['keringkan,', 0.8], ['dalam', 1.64], ['satu', 2.08], ['menara.', 2.4], ['Ni', 3.2], ['LG', 3.76], ['WashTower.', 4.16], ['Dan', 5.12], ['korang', 5.36], ['boleh', 5.6], ['langgan,', 5.76], ['dengan', 6.4], ['RM110', 6.72], ['sebulan', 7.12], ['je.', 8.24], ['Jom,', 8.88], ['kita', 9.36], ['bedah.', 9.52], ['Satu.', 10.4], ['Bawah,', 11.2], ['mesin', 11.92], ['basuh', 12.24], ['empat', 12.72], ['belas', 12.96], ['kilo.', 13.2], ['Atas,', 13.92], ['pengering', 14.56], ['sepuluh', 15.12], ['kilo.', 15.6], ['Satu', 16.44], ['badan,', 16.64], ['jimat', 17.28], ['ruang.', 17.68], ['Dua.', 18.56], ['AI', 19.28], ['Direct', 19.76], ['Drive.', 20.16], ['AI', 20.88], ['kesan', 21.2], ['jenis', 21.6], ['kain,', 21.88], ['dan', 22.48], ['pilih', 22.64], ['gerakan', 23.04], ['basuh', 23.48], ['yang', 23.76], ['sesuai.', 23.92], ['Tiga.', 24.88], ['TurboWash', 25.52], ['tiga', 26.24], ['ratus', 26.48], ['enam', 26.88], ['puluh.', 27.12], ['Air', 27.76], ['disembur', 28.12], ['dari', 28.52], ['pelbagai', 28.8], ['arah,', 29.52], ['cuci', 29.96], ['lebih', 30.4], ['cepat.', 30.8], ['Empat.', 31.6], ['Panel', 32.4], ['kawalan,', 32.64], ['terus', 33.44], ['kat', 33.76], ['tengah.', 33.893], ['Tak', 34.4], ['payah', 34.64], ['membongkok.', 34.853], ['Boleh', 35.68], ['kawal', 36], ['guna', 36.4], ['app', 36.72], ['LG', 37.04], ['ThinQ.', 37.52], ['Sekarang,', 38.4], ['harga.', 39.12], ['Pelan', 39.84], ['lima', 40.16], ['tahun,', 40.4], ['RM220', 40.96], ['sebulan.', 41.52], ['Tapi,', 43], ['sembilan', 43.68], ['bulan', 44.08], ['pertama,', 44.32], ['diskaun', 44.96], ['lima', 45.44], ['puluh', 45.72], ['peratus.', 45.92], ['RM110', 46.8], ['je.', 47.12], ['Tu', 48.36], ['lebih', 48.48], ['kurang,', 48.72], ['tiga', 49.32], ['ringgit', 49.52], ['enam', 50], ['puluh', 50.16], ['tujuh', 50.4], ['sen', 50.64], ['sehari.', 50.88], ['Dan', 51.72], ['termasuk', 52], ['servis', 52.48], ['juruteknik', 52.88], ['LG,', 53.52], ['setiap', 54.12], ['enam', 54.48], ['bulan,', 54.72], ['sepanjang', 55.32], ['lima', 55.92], ['tahun.', 56.08], ['Basuh', 57], ['dan', 57.36], ['kering,', 57.52], ['satu', 58.12], ['menara.', 58.4], ['Tekan', 59.2], ['link', 59.44], ['kat', 59.6], ['bio,', 59.84], ['check', 60.4], ['pelan', 60.56], ['korang!', 60.8]];
const at = (i) => RAW[i][1] / 1.1 + 0.4;
// captions show numbers as numerals: [first word, last word, text]
const MERGE = [[13, 13, 'RM110'], [23, 25, '14kg.'], [28, 29, '10kg.'], [50, 53, '360.'], [80, 80, '5'], [85, 85, '9'], [89, 91, '50%.'], [97, 102, 'RM3.67'], [110, 110, '6'], [113, 113, '5']];
const WORDS = (() => {
  const out = [];
  for (let i = 0; i < RAW.length; i++) {
    const m = MERGE.find(([a]) => a === i);
    out.push([m ? m[2] : RAW[i][0], at(i)]);
    if (m) i = m[1];
  }
  return out;
})();
const T = { bedah: at(16), s1: at(19), s2: at(34), s3: at(48), s4: at(62), harga: at(77), promo: at(84), hari: at(94), servis: at(104), wrap: at(115), cta: at(120), out: 59 };

// counter (big value + unit + note) and status pill per section
const STEPS = [
  { t: 0, n: '', a: 'Basuh + kering, ', b: 'satu menara', big: 'RM110', unit: '/bulan', note: '9 bulan pertama', pill: 'LG SUBSCRIBE', col: C.accent, sub: 'WT1410NHEG' },
  { t: T.s1, n: '1', a: '14kg + 10kg, ', b: 'satu badan', big: '14', unit: 'kg basuh', note: 'mesin basuh, bawah', pill: 'SATU BADAN', col: C.cold, sub: 'jimat ruang lantai' },
  { t: at(26), n: '1', a: '14kg + 10kg, ', b: 'satu badan', big: '10', unit: 'kg kering', note: 'pengering, atas', pill: 'SATU BADAN', col: C.cold, sub: 'jimat ruang lantai', keepHead: true },
  { t: T.s2, n: '2', a: 'AI ', b: 'Direct Drive', big: '', pill: 'AI DD', col: C.cold, sub: 'kesan jenis kain' },
  { t: T.s3, n: '3', a: 'TurboWash™ ', b: '360', big: '', pill: 'TurboWash 360', col: C.cold, sub: 'semburan pelbagai arah' },
  { t: T.s4, n: '4', a: 'Kawalan ', b: 'di tengah', big: '', pill: 'LG ThinQ', col: C.cold, sub: 'kawal guna app' },
  { t: T.harga, n: '', a: 'Sekarang, ', b: 'harga', big: 'RM220', unit: '/bulan', note: 'pelan 5 tahun', pill: 'PELAN 5 TAHUN', col: C.ink, sub: 'harga biasa' },
  { t: T.promo, n: '', a: 'Diskaun 50%, ', b: '9 bulan', big: 'RM110', unit: '/bulan', note: 'bulan 1 hingga 9', pill: 'DISKAUN 50%', col: C.accent, sub: 'harga promosi lg.com/my' },
  { t: T.hari, n: '', a: 'Kira ', b: 'sehari', big: 'RM3.67', unit: '/hari', note: 'RM110 ÷ 30 hari', pill: 'DISKAUN 50%', col: C.accent, sub: '9 bulan pertama' },
  { t: T.servis, n: '', a: 'Servis ', b: 'termasuk', big: '10×', unit: 'servis', note: 'setiap 6 bulan, 5 tahun', pill: 'TERMASUK', col: GREEN, sub: 'juruteknik LG' },
  { t: T.wrap, n: '', a: 'Basuh + kering, ', b: 'satu menara', big: 'RM110', unit: '/bulan', note: '9 bulan pertama', pill: 'LG SUBSCRIBE', col: C.accent, sub: 'WT1410NHEG' },
];
const stepAt = (t) => { let i = 0; STEPS.forEach((s, j) => { if (t >= s.t) i = j; }); return i; };

const HITS = [
  [0.0, 'open', 'impact'],
  [at(7), 'WashTower', 'bell', { pitch: 'E6' }],
  [at(13), 'RM110', 'coins'],
  [T.bedah, 'glass shell', 'whoosh', { len: 0.6, from: 400, to: 5000 }],
  [T.s1, '1', 'impact'],
  [at(20), 'split', 'riser', { len: 0.5 }],
  [at(23), '14kg', 'pop', { pitch: 'C6' }],
  [at(28), '10kg', 'pop', { pitch: 'E6' }],
  [at(30), 'join', 'thud', { pitch: 80 }],
  [T.s2, '2', 'whoosh', { len: 0.45 }],
  [at(35), 'AI DD', 'blip', { pitch: 'A5' }],
  [at(40), 'kain 1', 'tick'], [at(41), 'kain 2', 'tick'], [at(43), 'kain 3', 'tick'],
  [at(47), 'sesuai', 'bell', { pitch: 'G5' }],
  [T.s3, '3', 'whoosh', { len: 0.45 }],
  [at(55), 'sembur', 'whoosh', { len: 0.8, from: 3000, to: 9000 }],
  [at(61), 'cepat', 'pop', { pitch: 'D6' }],
  [T.s4, '4', 'whoosh', { len: 0.45 }],
  [at(70), 'tak bongkok', 'boing', { pitch: 'C5', to: 'G5' }],
  [at(76), 'ThinQ', 'blip', { pitch: 'C6' }],
  [T.harga, 'harga', 'impact'],
  [at(82), 'RM220', 'thud', { pitch: 90 }],
  [at(88), 'strike', 'whoosh', { len: 0.3, from: 2000, to: 6000 }],
  [at(92), 'RM110', 'coins'],
  [T.hari, 'sehari', 'tick'],
  [at(97), 'RM3.67', 'bell', { pitch: 'A5' }],
  [T.servis, 'servis', 'whoosh', { len: 0.4 }],
  [at(106), 'tok', 'tok', { pitch: 'G5' }], [at(106) + 0.19, 'tok', 'tok', { pitch: 'G5' }],
  ...Array.from({ length: 10 }, (_, k) => [at(109) + k * 0.09, `visit ${k + 1}`, 'tick']),
  [T.wrap, 'wrap', 'whoosh', { len: 0.4 }],
  [T.cta, 'cta', 'impact'],
  [at(121), 'link', 'pop', { pitch: 'C6' }],
  [at(123), 'bio', 'bell', { pitch: 'A5' }],
].map(([s, ...r]) => [B(s), ...r]);

// ------------------------------------------------------------------ machine state
const ease = E.inOutCubic;
const xray = (t) => clamp(E.outCubic(prog(t, T.bedah, T.bedah + 0.8)) - E.inOutCubic(prog(t, T.harga, T.harga + 0.8)));
const speed = (t) => (t < T.bedah ? 0.6 : t >= T.s3 && t < T.s4 ? 1.5 : t >= T.s2 && t < T.s3 ? 0.8 : 0.3);
const SPIN = (() => {
  const step = 1 / 480, n = Math.ceil(60 / step) + 2, P = new Float64Array(n);
  for (let i = 1; i < n; i++) P[i] = P[i - 1] + speed((i - 0.5) * step) * step;
  return (t) => { const x = clamp(t, 0, 60) / step, i = Math.floor(x); return lerp(P[i], P[i + 1], x - i); };
})();
const win = (t, a, b, r = 0.3) => clamp(prog(t, a, a + r) - prog(t, b, b + r));
const hot = (t) => ({ washdrum: win(t, at(21), at(26)), drydrum: win(t, at(27), at(30)), motor: win(t, at(35), T.s3 - 0.3), jets: win(t, at(49), T.s4 - 0.3) });
const split = (t) => E.outBack(prog(t, at(20), at(20) + 0.5)) - E.inCubic(prog(t, at(30) - 0.15, at(30)));
const jets = (t) => win(t, at(54), T.s4 - 0.4, 0.2);
const hop = (t) => 0.06 * Math.max(0, M.ring(t - at(30), 2.4, 4.5)) + 0.06 * Math.max(0, M.ring(t - at(92), 2.4, 4.5));
function display(t) {
  if (t >= at(71) && t < T.harga) return { top: 'LG ThinQ', big: 'ON', col: '#ff6b8f' };
  return { top: 'WASH + DRY', big: '14 | 10', col: '#7fd4ff' };
}

// cameras: [t, cam, aim]; short spans ease in-out (moves), long spans drift
const V = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const CAM = [
  [0, [2.2, 1.5, 6.4], [0, 1.1, 0]],
  [T.bedah, [1.4, 1.4, 6.2], [0, 1.1, 0]],
  [T.bedah + 0.9, [2.7, 1.9, 5.4], [0, 1.1, 0]],
  [T.s2, [-2.0, 1.7, 5.6], [0, 1.15, 0]],
  [T.s2 + 0.9, [-3.0, 0.9, 2.4], [0, 0.6, -0.15]],
  [T.s3, [-3.2, 1.1, 1.4], [0, 0.6, -0.15]],
  [T.s3 + 0.9, [1.3, 1.0, 4.0], [0, 0.7, 0.1]],
  [T.s4, [0.7, 0.9, 4.1], [0, 0.7, 0.1]],
  [T.s4 + 0.9, [1.5, 1.6, 3.9], [0, 1.1, 0.1]],
  [T.harga, [0.9, 1.5, 4.1], [0, 1.1, 0.1]],
  [T.harga + 1.0, [1.2, 1.5, 6.6], [-0.55, 1.15, 0]],
  [T.wrap, [-1.6, 1.6, 6.4], [-0.55, 1.15, 0]],
  [T.wrap + 0.9, [2.0, 1.4, 6.4], [0, 1.15, 0]],
  [T.out, [1.4, 1.4, 6.8], [0, 1.15, 0]],
];
function camAt(t) {
  let i = 0;
  for (let j = 0; j < CAM.length; j++) if (t >= CAM[j][0]) i = j;
  const nx = CAM[i + 1];
  if (!nx) return [CAM[i][1], CAM[i][2]];
  const span = nx[0] - CAM[i][0], k = span < 1.5 ? ease(prog(t, CAM[i][0], nx[0])) : E.inOutSine(prog(t, CAM[i][0], nx[0]));
  return [V(CAM[i][1], nx[1], k), V(CAM[i][2], nx[2], k)];
}

// ------------------------------------------------------------------ 2-D layers
function backdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, 'rgba(244,239,230,1)'); g.addColorStop(0.55, 'rgba(244,239,230,0.92)'); g.addColorStop(1, 'rgba(244,239,230,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 640);
}
function header(ctx, t) {
  let i = stepAt(t); while (STEPS[i].keepHead) i--;
  const s = STEPS[i]; let j = i + 1; while (STEPS[j]?.keepHead) j++;
  const t1 = STEPS[j] ? STEPS[j].t - 0.3 : 99, y = 300, size = 64;
  let x = S.x;
  if (s.n) x += kinetic(ctx, `${s.n} · `, x, y, size, C.ink, s.t, t1, t, { stagger: 0.02 });
  x += kinetic(ctx, s.a, x, y, size, C.ink, s.t + 0.04, t1, t, { stagger: 0.018 });
  kinetic(ctx, s.b, x, y, size, C.accent, s.t + 0.12, t1, t, { stagger: 0.018 });
}
function counter(ctx, t) {
  const i = stepAt(t), s = STEPS[i];
  const yb = 455;
  if (s.big) {
    const k = sp(t, s.t, SPRING.bouncy), out = E.inCubic(prog(t, (STEPS[i + 1]?.t ?? 99) - 0.2, (STEPS[i + 1]?.t ?? 99)));
    ctx.save(); ctx.translate(S.x, yb + (1 - clamp(k)) * 40); ctx.globalAlpha = clamp(k * 1.6) * (1 - out);
    const f = font(140, 900, DISPLAY);
    text(ctx, s.big, 0, 0, f, s.col === GREEN ? GREEN : s.big.startsWith('RM1') || s.big.startsWith('RM3') ? C.accent : C.ink, 'left', -4);
    ctx.font = f; ctx.letterSpacing = '-4px'; const nw = ctx.measureText(s.big).width; ctx.letterSpacing = '0px';
    text(ctx, s.unit, nw + 16, -6, font(40, 700, UI), C.grey);
    text(ctx, s.note, nw + 16, -56, font(26, 700, UI), '#9a9ca1');
    ctx.restore();
  }
  const f = font(32, 700, UI);
  ctx.font = f; ctx.letterSpacing = '3px';
  const pw = ctx.measureText(s.pill).width + 44, ph = 58, px = W - S.x - pw, py = yb - 112 + (s.big ? 0 : 0);
  const k = sp(t, s.t + 0.15, SPRING.bouncy);
  ctx.save();
  ctx.translate(px + pw / 2, py + ph / 2); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k))); ctx.translate(-pw / 2, -ph / 2);
  rrect(ctx, 0, 0, pw, ph, ph / 2); ctx.fillStyle = s.col; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(s.pill, 22, ph / 2 + 2);
  ctx.restore();
  ctx.letterSpacing = '0px';
  text(ctx, s.sub, W - S.x, py + ph + 40, font(26, 700, UI), C.grey, 'right');
}
function stamp(ctx, str, x, y, t0, t, { rot = -0.12, size = 104, col = C.accent, hold = 1.1 } = {}) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t0 + hold, t0 + hold + 0.25));
  if (k <= 0 || out >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const s = lerp(1.4, 1, clamp(k)) * (1 - 0.3 * out); ctx.scale(s, s);
  ctx.globalAlpha = clamp(k * 2) * (1 - out);
  ctx.transform(1, 0, -0.18, 1, 0, 0);
  ctx.font = font(size, 900, DISPLAY); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.15; ctx.strokeStyle = col; ctx.strokeText(str, 0, 0);
  ctx.lineWidth = size * 0.05; ctx.strokeStyle = '#fff'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillText(str, 0, 0);
  ctx.restore();
}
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
  const P = (n) => TOWER.project(n, W, H);
  stamp(ctx, 'RM110?!', W / 2 + 160, 1250, at(13), t, { size: 130, hold: 1.4 });
  stamp(ctx, 'JOM BEDAH!', W / 2, 1250, at(16), t, { size: 96, rot: 0.08, col: C.cold, hold: 0.9 });
  // 1: two machines, one body
  callout(ctx, 'MESIN BASUH 14KG', P('washer'), 80, 170, at(21), T.s2 - 0.3, t, { bg: C.accent });
  callout(ctx, 'PENGERING 10KG', P('dryer'), 80, 120, at(27), T.s2 - 0.3, t, { bg: C.accent });
  stamp(ctx, '2 DALAM 1!', W / 2, 1290, at(30), t, { size: 120, col: C.cold, hold: 1.1 });
  // 2: AI Direct Drive reads the fabric
  callout(ctx, 'AI DIRECT DRIVE', P('motor'), 40, -200, at(35), T.s3 - 0.3, t, { bg: C.accent });
  card(ctx, S.x, 1110, W - 2 * S.x, 210, at(38), T.s3 - 0.3, t, (c, w) => {
    text(c, 'AI KESAN JENIS KAIN', 34, 56, font(28, 700, UI), C.grey, 'left', 3);
    const kinds = ['KAPAS', 'SINTETIK', 'LEMBUT'], cw = (w - 68 - 40) / 3;
    kinds.forEach((s, i) => {
      const on = t >= at(40 + [0, 1, 3][i]) && t < (i < 2 ? at(40 + [1, 3][i]) : 99) || (i === 2 && t >= at(43));
      const lock = t >= at(47);
      const x = 34 + i * (cw + 20);
      rrect(c, x, 92, cw, 84, 18); c.fillStyle = on ? (lock ? C.accent : C.cold) : '#efe9df'; c.fill();
      text(c, lock && on ? `✓ ${s}` : s, x + cw / 2, 146, font(32, 900, DISPLAY), on ? '#fff' : C.grey, 'center');
    });
  });
  stamp(ctx, 'PINTAR!', W / 2 + 130, 820, at(47), t, { size: 120, hold: 0.9 });
  // 3: TurboWash 360
  callout(ctx, 'MUNCUNG TURBOWASH', P('jets'), 40, -220, at(50), T.s4 - 0.3, t, { bg: C.accent });
  stamp(ctx, 'SEMBUR!', W / 2 - 100, 1300, at(55), t, { size: 130, col: C.cold, hold: 1.2 });
  // 4: centre control, no bending
  callout(ctx, 'PANEL TENGAH', P('panel'), 60, -200, at(63), T.harga - 0.3, t, { bg: C.accent });
  stamp(ctx, 'TAK BONGKOK!', W / 2, 1300, at(70), t, { size: 104, col: C.cold, hold: 1.0 });
  if (t > at(74) && t < T.harga) {
    const [px, py] = P('panel');
    for (let i = 0; i < 3; i++) {
      const k = sp(t, at(74) + i * 0.15, SPRING.bouncy), out = prog(t, T.harga - 0.3, T.harga);
      if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha = clamp(k) * (1 - out); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = C.accent;
      ctx.beginPath(); ctx.arc(px, py - 60, 60 + i * 55, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); ctx.restore();
    }
  }
  // price: the plan card, then the per-day value, then what the plan includes
  card(ctx, S.x, 640, 500, lerp(320, 520, E.outCubic(prog(t, at(105), at(105) + 0.4))), at(81), T.wrap - 0.3, t, (c, w) => {
    text(c, 'PELAN 5 TAHUN', 34, 60, font(28, 700, UI), C.grey, 'left', 3);
    const row = (y, label, val, t0, col = C.ink, strike = 0) => {
      const k = sp(t, t0, SPRING.bouncy); if (k <= 0) return;
      c.save(); c.globalAlpha = clamp(k * 1.5); c.translate((1 - clamp(k)) * -40, 0);
      text(c, label, 34, y, font(30, 700, UI), C.grey);
      text(c, val, w - 34, y + 8, font(58, 900, DISPLAY), col, 'right');
      if (strike > 0) { c.fillStyle = C.accent; c.fillRect(w - 34 - 230 * strike, y - 10, 230 * strike, 8); }
      c.restore();
    };
    row(150, 'Bulan 1–9', t >= at(92) ? 'RM110' : 'RM220', at(82), t >= at(92) ? C.accent : C.ink, t >= at(88) && t < at(92) ? E.outCubic(prog(t, at(88), at(88) + 0.4)) : 0);
    row(250, 'Bulan 10–60', 'RM220', at(83));
    const v = sp(t, at(105), SPRING.bouncy);
    if (v > 0) {
      c.save(); c.globalAlpha = clamp(v * 1.5);
      c.fillStyle = '#efe9df'; c.fillRect(34, 300, w - 68, 3);
      text(c, 'Termasuk', 34, 370, font(30, 700, UI), C.grey);
      text(c, 'Servis juruteknik', 34, 420, font(36, 900, DISPLAY), C.ink);
      for (let k = 0; k < 10; k++) {
        const d = sp(t, at(109) + k * 0.09, SPRING.bouncy); if (d <= 0) continue;
        c.beginPath(); c.arc(50 + k * 44, 475, 15 * clamp(d, 0, 1.2), 0, TAU); c.fillStyle = GREEN; c.fill();
      }
      c.restore();
    }
  });
  stamp(ctx, '-50%!', W / 2 + 200, 1300, at(89), t, { size: 150, hold: 1.4 });
  stamp(ctx, 'RM3.67 SEHARI', W / 2, 1300, at(103), t, { size: 96, col: GREEN, hold: 1.4 });
  stamp(ctx, 'TOK TOK!', W / 2 + 200, 1300, at(106), t, { size: 110, col: C.cold, hold: 1.0 });
}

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

function cta(ctx, t, IMG) {
  const k = sp(t, T.cta, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * H); ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, H); ctx.restore();
  // the real product photo (lg.com/my gallery), on a white card
  const pk = sp(t, T.cta + 0.1, SPRING.snappy);
  if (pk > 0 && IMG.front) {
    ctx.save(); ctx.globalAlpha = clamp(pk * 1.5); ctx.translate(0, (1 - clamp(pk)) * 120);
    rrect(ctx, S.x, 330, 380, 900, 34); ctx.fillStyle = '#fff'; ctx.fill();
    M.crop(ctx, IMG.front, [425, 15, 250, 700], S.x + 40, 380, 300, 840);
    ctx.restore();
  }
  const x = S.x + 420;
  kinetic(ctx, 'LG', x, 470, 120, '#fff', T.cta + 0.2, 99, t);
  kinetic(ctx, 'WashTower', x, 580, 92, '#fff', T.cta + 0.3, 99, t);
  kinetic(ctx, '14kg + 10kg', x, 660, 48, '#fff', T.cta + 0.4, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'dari', x, 790, 44, 'rgba(255,255,255,0.8)', T.cta + 0.55, 99, t, { fam: UI, weight: 700, track: 0 });
  kinetic(ctx, 'RM110', x, 920, 140, '#fff', T.cta + 0.6, 99, t);
  kinetic(ctx, '/bulan*', x, 990, 48, '#fff', T.cta + 0.7, 99, t, { fam: UI, weight: 700, track: 0 });
  const bk = sp(t, at(121), SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 1290 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 200, 34); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, 'tekan link', 50, 74, font(42, 700, UI), C.grey);
    text(ctx, 'DI BIO', 50, 172, font(100, 900, DISPLAY), C.accent, 'left', -3);
    const ay = 130 - 14 * Math.abs(Math.sin(Math.max(0, t - at(123)) * 5)) * clamp(t - at(123));
    ctx.translate(S.w - 120, ay);
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(50, -26); ctx.lineTo(18, -26); ctx.lineTo(18, 36); ctx.lineTo(-18, 36); ctx.lineTo(-18, -26); ctx.lineTo(-50, -26); ctx.closePath();
    ctx.fillStyle = C.accent; ctx.fill();
    ctx.restore();
  }
  const fk = clamp(prog(t, T.cta + 0.8, T.cta + 1.2));
  ctx.save(); ctx.globalAlpha = fk;
  text(ctx, '*Diskaun 50% untuk 9 bulan pertama, kemudian RM220/bulan. Pelan 5 tahun.', W / 2, 1560, font(25, 700, UI), 'rgba(255,255,255,0.85)', 'center');
  text(ctx, 'Harga dari lg.com/my, Dis 2026. Tertakluk terma LG Subscribe & kawasan pemasangan.', W / 2, 1600, font(25, 700, UI), 'rgba(255,255,255,0.85)', 'center');
  ctx.restore();
}

let TOWER = null;
M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  images: { front: 'assets/front.jpg' },
  hits: HITS,
  samples: 2,
  async init() {
    await G.initGL({ exposure: 0.78 });
    TOWER = towerSet();
  },
  draw(ctx, u, t, IMG) {
    if (t < T.cta + 0.6) {
      const [cam, aim] = camAt(t);
      G.renderSet(ctx, TOWER, t, u, { cam, at: aim, spin: SPIN(t), dspin: SPIN(t) * 0.5, xray: xray(t), hot: hot(t), split: split(t), jets: jets(t), hop: hop(t), display: display(t) });
      backdrop(ctx);
      counter(ctx, t);
      header(ctx, t);
      overlays(ctx, t);
      captions(ctx, t);
    }
    if (t >= T.cta) cta(ctx, t, IMG);
  },
});
