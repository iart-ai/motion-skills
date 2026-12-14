// LG Dual Inverter: kenapa jimat? 62.5 s 9:16 explainer. Pure function of time: window.seek(t) paints
// frame t. 3-D sets (sets/) composited under 2-D type. Plan: docs/shotlist.md. VO: audio/vo.wav is the
// ElevenLabs take placed at +0.5 s, so every time below is the VO word time + 0.5.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { wallSet, roomSet, POS } from './sets/sets.js';
import { phaseTable } from './sets/unit.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, rrect, TAU } = M;
const C = {
  ink: '#16171A', paper: '#F4EFE6', card: '#FFFFFF', accent: '#A50034', grey: '#5B5D63', cold: '#3E9BD6', hot: '#F08A3C',
};
const DISPLAY = 'Display', UI = 'UI';
const B = (t) => t / 0.5;                  // seconds -> beats (120 bpm grid)
const S = FORMAT.safe;                     // 72..1008 x 250..1490
const sp = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

// scene starts (seconds)
const T = { room: 6.2, cut: 12.3, biasa: 21.1, inv: 31.9, fakta: 42.2, tip: 49.0, cta: 55.0, end: 62.5 };

// ------------------------------------------------------------------ the machines' behaviour
// target load 0..1 for each compressor over the film; the actual load lags it (spin-up / spin-down)
function biasaTarget(t) {
  if (t < 23.58) return 1;
  if (t < 27.3) return 0;                        // "mati" ... "hidup balik"
  if (t < 29.38) return 1;
  const ph = (t - 29.38) / 0.62;                 // "sepanjang malam, berulang-ulang": on/off cycles
  return ph % 1 < 0.5 ? 1 : 0;
}
function invTarget(t) {
  if (t < 36.5) return 0.55;
  if (t < 39.86) return 1;                       // "mula-mula laju"
  if (t < 52.3) return 0.35;                     // "perlahan, tapi tak mati"
  if (t < 55.0) {                                // "buka tutup selalu ... kena pecut"
    const ph = (t - 52.3) % 0.9;
    return ph < 0.35 ? 0 : 1;
  }
  return 0.35;
}
// first-order lag, integrated once at build time -> pure lookup
function lagTable(target, tau, dur = 64, step = 1 / 480) {
  const n = Math.ceil(dur / step) + 2, A = new Float32Array(n);
  A[0] = target(0);
  for (let i = 1; i < n; i++) A[i] = A[i - 1] + (target(i * step) - A[i - 1]) * (1 - Math.exp(-step / tau));
  return (t) => { const x = clamp(t, 0, dur) / step, i = Math.floor(x); return lerp(A[i], A[i + 1], x - i); };
}
const LOAD = { biasa: lagTable(biasaTarget, 0.12), inv: lagTable(invTarget, 0.35) };
const HEAT = { biasa: lagTable((t) => LOAD.biasa(t), 0.5), inv: lagTable((t) => LOAD.inv(t), 0.6) };
const FAN = { biasa: phaseTable((t) => 4.5 * LOAD.biasa(t), 64), inv: phaseTable((t) => 4.5 * LOAD.inv(t), 64) };
const GAS = { biasa: phaseTable((t) => 0.9 * LOAD.biasa(t), 64), inv: phaseTable((t) => 0.9 * LOAD.inv(t), 64) };
// illustrative watts (labelled "ilustrasi" on screen)
const WATT = { biasa: (t) => 900 * LOAD.biasa(t), inv: (t) => (LOAD.inv(t) < 0.02 ? 0 : 19 + 1031 * LOAD.inv(t)) };

// ------------------------------------------------------------------ hits (sound on every accent)
const HITS = [
  [0.0, 'open', 'impact'],
  [0.15, 'biasa lands', 'thud', { pitch: 75 }],
  [0.6, 'inverter lands', 'thud', { pitch: 65 }],
  [0.82, 'biasa tag', 'pop', { pitch: 'A5' }],
  [2.02, 'inverter tag', 'pop', { pitch: 'D6' }],
  [2.98, 'sama sejuk', 'blip', { pitch: 'E5' }],
  [4.98, 'bil lain', 'impact'],
  [T.room, 'cut to room', 'whoosh', { len: 0.35 }],
  [8.42, '24 C', 'bell', { pitch: 'E6' }],
  [9.94, 'turn to window', 'whoosh', { len: 0.5, from: 600, to: 2200 }],
  [11.3, 'push through', 'riser', { len: 1.0 }],
  [T.cut, 'outside', 'sub', { len: 0.6 }],
  [13.0, 'panel opens', 'whoosh', { len: 0.3, from: 2400, to: 800 }],
  [13.86, 'kompresor', 'click'],
  [15.54, 'gas panas', 'click'],
  [17.02, 'kipas', 'click'],
  [17.78, 'haba keluar', 'whoosh', { len: 0.5, from: 500, to: 1800 }],
  [19.7, 'paling makan elektrik', 'impact'],
  [T.biasa, 'biasa', 'whoosh', { len: 0.3 }],
  [22.7, 'hidup', 'tok', { pitch: 'G5' }],
  [23.58, 'mati', 'tok', { pitch: 'C5' }],
  [27.3, 'hidup balik', 'tok', { pitch: 'G5' }],
  [28.46, 'laju penuh', 'thud', { pitch: 70 }],
  [29.38, 'sepanjang malam', 'type', { len: 2.4 }],
  [T.inv, 'whip to inverter', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [32.4, 'panel opens', 'whoosh', { len: 0.3, from: 2400, to: 800 }],
  [33.62, 'pcb', 'blip', { pitch: 'A5' }],
  [36.5, 'laju', 'riser', { len: 0.5 }],
  [39.86, 'perlahan', 'boing', { pitch: 'A5', to: 'D5' }],
  [41.38, 'tak mati', 'bell', { pitch: 'D6' }],
  [T.fakta, 'fakta', 'impact'],
  [44.74, '40 peratus', 'pop', { pitch: 'C6' }],
  [47.7, '10 tahun', 'pop', { pitch: 'E6' }],
  [T.tip, 'tip', 'click'],
  [50.9, 'pasang lama', 'bell', { pitch: 'A5' }],
  [52.65, 'pecut 1', 'tick'], [53.55, 'pecut 2', 'tick'], [54.45, 'pecut 3', 'tick'],
  [T.cta, 'cta', 'impact'],
  [55.78, 'lg dual inverter', 'pop', { pitch: 'C6' }],
  [57.78, 'lg kipmall', 'pop', { pitch: 'C6' }],
  [58.42, 'bangi', 'thud', { pitch: 70 }],
  [59.06, 'link card', 'pop', { pitch: 'E6' }],
  [59.94, 'bio', 'bell', { pitch: 'A5' }],
].map(([s, ...r]) => [B(s), ...r]);

// subtitles: phrase onsets (VO + 0.5)
const SUBS = [
  [0.5, 'Aircond biasa, aircond inverter.'], [2.98, 'Dua-dua sejuk.'], [4.34, 'Tapi kenapa bil lain?'],
  [6.34, 'Dalam bilik, dua-dua boleh capai 24°C.'], [9.94, 'Rahsianya... kat luar rumah.'],
  [12.5, 'Dalam outdoor unit ada kompresor.'], [14.9, 'Dia mampat gas sampai panas,'], [17.02, 'kipas buang haba keluar.'],
  [18.74, 'Bahagian ni paling makan elektrik.'],
  [21.3, 'Aircond biasa cuma tahu hidup, atau mati.'], [24.26, 'Bilik sejuk, kompresor mati.'],
  [26.34, 'Panas sikit, hidup balik,'], [28.14, 'terus laju penuh.'], [29.38, 'Sepanjang malam, berulang-ulang.'],
  [32.1, 'Inverter lain.'], [33.62, 'Papan elektronik ni kawal laju kompresor.'], [36.5, 'Mula-mula laju, bagi cepat sejuk.'],
  [38.98, 'Lepas tu dia perlahan, tapi tak mati.'],
  [42.34, 'LG Dual Inverter,'], [43.94, 'sejuk sampai 40% lebih cepat.'], [46.69, 'Waranti kompresor 10 tahun.'],
  [49.14, 'Tip: inverter paling jimat bila pasang lama.'], [52.3, 'Buka tutup selalu, dia asyik kena pecut.'],
  [T.cta, null],
];

// ------------------------------------------------------------------ 2-D kit (from lg-banding)
function kinetic(ctx, str, x, base, size, color, t0, t1, t, { align = 'left', weight = 900, fam = DISPLAY, track = -0.035, stagger = 0.022 } = {}) {
  if (t < t0 - 0.05 || t > t1 + 0.5) return 0;
  const f = font(size, weight, fam), L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  const out = E.inBack(prog(t, t1, t1 + 0.35), 1.3);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, base - L.asc - size * 0.35, W, L.asc + size * 0.35 + L.desc + size * 0.12); ctx.clip();
  L.glyphs.forEach((gl, j) => {
    const k = sp(t, t0 + j * stagger, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, gl.ch, x0 + gl.cx, base + (1 - k) * size * 1.1 + out * size * 1.3, f, color);
  });
  ctx.restore();
  return L.width;
}

function pill(ctx, str, x, y, t0, t1, t, { bg = C.accent, fg = '#fff', size = 34, align = 'left' } = {}) {
  const k = sp(t, t0), out = E.inCubic(prog(t, t1, t1 + 0.3));
  if (k <= 0 || out >= 1) return;
  const f = font(size, 700, UI);
  ctx.save();
  ctx.font = f; ctx.letterSpacing = `${size * 0.12}px`;
  const w = ctx.measureText(str).width + size * 1.1, h = size * 1.75;
  const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
  ctx.translate(px + w / 2, y + h / 2); ctx.scale(lerp(0.6, 1, clamp(k)), lerp(0.6, 1, clamp(k))); ctx.translate(-w / 2, -h / 2);
  rrect(ctx, 0, 0, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, size * 0.55, h / 2 + 2);
  ctx.restore();
}

function subtitle(ctx, t) {
  let cur = null, t0 = 0;
  for (const [s, str] of SUBS) if (t >= s) { cur = str; t0 = s; }
  if (!cur) return;
  const size = 46, f = font(size, 700, UI);
  ctx.font = f;
  const w = ctx.measureText(cur).width;
  const k = sp(t, t0 - 0.04);
  const y = 1440 + (1 - k) * 24;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, W / 2 - w / 2 - 26, y - size - 6, w + 52, size + 34, 18); ctx.fillStyle = 'rgba(18,18,20,0.86)'; ctx.fill();
  text(ctx, cur, W / 2, y, f, '#fff', 'center');
  ctx.restore();
}

// callout: dark tag at (x,y) with a leader to the 3-D anchor point p
function callout(ctx, str, p, dx, dy, t0, t1, t, { bg = C.ink, size = 38 } = {}) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t1, t1 + 0.25));
  if (k <= 0 || out >= 1) return;
  const [ax, ay] = p, x = ax + dx, y = ay + dy;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.4) * (1 - out);
  // leader draws from the anchor out to the tag
  const lk = clamp(k);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, x, lk), lerp(ay, y, lk));
  ctx.lineWidth = 5; ctx.strokeStyle = bg; ctx.stroke();
  ctx.beginPath(); ctx.arc(ax, ay, 11, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  const f = font(size, 700, UI);
  ctx.font = f; ctx.letterSpacing = `${size * 0.1}px`;
  const w = ctx.measureText(str).width + size * 1.1, h = size * 1.8;
  const left = dx < 0;
  ctx.translate(x, y); ctx.scale(lk, lk);
  rrect(ctx, left ? -w : 0, -h / 2, w, h, 16); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(str, (left ? -w : 0) + size * 0.55, 3);
  ctx.restore();
}

// watt meter card (illustrative numbers)
function wattCard(ctx, x, y, w, title, watts, max, col, k, { state = null, note = true } = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y + (1 - k) * -60); ctx.globalAlpha = clamp(k * 1.5);
  rrect(ctx, 0, 0, w, 220, 28); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
  text(ctx, title, 36, 62, font(34, 700, UI), C.grey, 'left', 2);
  text(ctx, `${Math.round(watts / 10) * 10}`, 36, 160, font(104, 900, DISPLAY), col, 'left', -3);
  ctx.font = font(104, 900, DISPLAY); const nw = ctx.measureText(`${Math.round(watts / 10) * 10}`).width - 3 * 4;
  text(ctx, 'W', 36 + nw + 16, 160, font(56, 900, DISPLAY), col);
  // bar
  rrect(ctx, 36, 184, w - 72, 14, 7); ctx.fillStyle = '#E6E2DA'; ctx.fill();
  rrect(ctx, 36, 184, Math.max(14, (w - 72) * clamp(watts / max)), 14, 7); ctx.fillStyle = col; ctx.fill();
  if (note) text(ctx, 'ilustrasi', w - 36, 62, font(26, 700, UI), '#9A9CA1', 'right');
  if (state) {
    const on = state === 'HIDUP';
    rrect(ctx, w - 210, 92, 174, 66, 33); ctx.fillStyle = on ? C.hot : C.ink; ctx.fill();
    text(ctx, state, w - 123, 137, font(34, 700, UI), '#fff', 'center', 3);
  }
  ctx.restore();
}

// load-over-time graph: plots fn over [ta, t] scaled to a fixed window width
function graph(ctx, x, y, w, h, title, k, lines) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y + (1 - k) * 80); ctx.globalAlpha = clamp(k * 1.5);
  rrect(ctx, 0, 0, w, h, 28); ctx.fillStyle = 'rgba(22,23,26,0.92)'; ctx.fill();
  text(ctx, title, 36, 58, font(30, 700, UI), 'rgba(255,255,255,0.7)', 'left', 3);
  const gx = 36, gy = 84, gw = w - 72, gh = h - 120;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + (gh * i) / 2); ctx.lineTo(gx + gw, gy + (gh * i) / 2); ctx.stroke(); }
  lines.forEach(({ fn, ta, tb, span, col, width = 6, label }) => {
    if (tb <= ta) return;
    ctx.beginPath();
    const n = 260;
    for (let i = 0; i <= n; i++) {
      const tt = ta + ((tb - ta) * i) / n;
      const px = gx + (gw * (tt - ta)) / span, py = gy + gh - gh * fn(tt);
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.stroke();
    if (label) {
      const px = gx + (gw * (tb - ta)) / span, py = gy + gh - gh * fn(tb);
      ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fillStyle = col; ctx.fill();
    }
  });
  ctx.restore();
}

// speed dial (semicircle gauge)
function dial(ctx, cx, cy, r, v, k, label) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.globalAlpha = clamp(k * 1.5);
  rrect(ctx, -r - 40, -r - 40, 2 * r + 80, r + 150, 30); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, TAU); ctx.lineWidth = 26; ctx.strokeStyle = '#E6E2DA'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, Math.PI + Math.PI * clamp(v)); ctx.strokeStyle = C.accent; ctx.stroke();
  const a = Math.PI + Math.PI * clamp(v);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  text(ctx, `${Math.round(v * 100)}%`, 0, 78, font(64, 900, DISPLAY), C.ink, 'center', -2);
  text(ctx, label, 0, 118, font(26, 700, UI), C.grey, 'center', 3);
  ctx.restore();
}

// rising heat squiggles from a screen point
function heatWaves(ctx, x, y, t, k) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.strokeStyle = C.hot; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 0.9 + i / 3) % 1);
    ctx.globalAlpha = clamp(k) * Math.sin(Math.PI * ph);
    ctx.beginPath();
    for (let j = 0; j <= 20; j++) {
      const q = j / 20, xx = x - 90 + i * 90 + 18 * Math.sin(q * 9 - t * 7), yy = y + 60 - q * 220 - ph * 140;
      j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function clockIcon(ctx, cx, cy, r, turns, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  const ha = -Math.PI / 2 + turns * TAU, ma = -Math.PI / 2 + turns * TAU * 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ma) * r * 0.78, Math.sin(ma) * r * 0.78); ctx.lineWidth = 8; ctx.strokeStyle = C.accent; ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ cameras
const V = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
// camera path for the wall set: [t, camPos, target], eased between keys
const WALL_KEYS = [
  [0.0, [0.8, 0.0, 12.5], [0, -0.35, 0]],
  [6.2, [-1.4, -0.1, 11.6], [0, -0.35, 0]],
  // outside the window, then down to the "biasa" unit
  [12.3, [2.75, 2.7, 1.5], [2.75, 2.6, -0.4]],
  [13.3, [1.5, 1.7, 4.0], [0.1, 0.95, 0]],
  [14.6, [1.25, 0.95, 2.5], [0.45, 0.8, 0]],
  [17.0, [-0.5, 1.25, 2.6], [-0.3, 0.95, 0]],
  [18.9, [0.5, 1.3, 4.2], [0.05, 0.85, 0]],
  [21.1, [1.3, 0.75, 7.3], [0.1, 0.43, 0]],
  [31.9, [1.3, 0.75, 7.3], [0.1, 0.43, 0]],
  [32.35, [1.3, -1.3, 7.3], [0.1, -1.62, 0]],
  [33.4, [1.2, -0.45, 2.6], [0.6, -0.72, 0]],
  [35.9, [1.2, -0.45, 2.6], [0.6, -0.72, 0]],
  [36.6, [1.3, -1.3, 7.3], [0.1, -1.62, 0]],
  [42.2, [1.3, -1.3, 7.3], [0.1, -1.62, 0]],
  [43.0, [-2.2, -1.25, 8.4], [0.05, -1.62, 0]],
  [49.0, [-2.2, -1.25, 8.4], [0.05, -1.62, 0]],
  [49.7, [1.6, -1.2, 5.6], [0.2, -1.95, 0]],
  [62.5, [1.9, -1.1, 5.9], [0.2, -1.95, 0]],
];
// moves that should cut hard rather than glide (key index whose arrival is instant)
const HARD = new Set([2]);
function camAt(keys, t, dur = 0.9) {
  let i = 0;
  for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j;
  const [t0, c0, a0] = keys[i];
  const nx = keys[i + 1];
  if (!nx) return [c0, a0];
  const [t1, c1, a1] = nx;
  if (HARD.has(i + 1) && keys === WALL_KEYS) return [c0, a0];
  // hold until the move window before the next key, then ease into it
  const len = Math.min(dur, t1 - t0);
  const k = E.inOutCubic(prog(t, t1 - len, t1));
  // drift slowly while holding so the frame never freezes
  return [V(c0, c1, k), V(a0, a1, k)];
}
// before the window cut, the first two keys glide the whole way (hook orbit)
function wallCam(t) {
  if (t < 6.2) {
    const k = E.inOutSine(prog(t, 0, 6.2));
    return [V(WALL_KEYS[0][1], WALL_KEYS[1][1], k), WALL_KEYS[0][2]];
  }
  const [c, a] = camAt(WALL_KEYS, t, t < 21 ? 1.1 : 0.7);
  // gentle breathing drift
  const d = 0.06 * Math.sin(t * 0.7);
  return [[c[0] + d, c[1] + d * 0.5, c[2]], a];
}

const ROOM_KEYS = [
  [6.2, [1.6, 1.5, 3.2], [-0.6, 2.3, -2.8]],
  [9.6, [1.2, 1.55, 2.6], [-0.6, 2.4, -2.8]],
  [10.9, [1.2, 1.65, 0.6], [3.0, 1.7, 0.2]],
  [12.3, [2.85, 1.7, 0.2], [3.2, 1.7, 0.2]],
];
function roomCam(t) {
  const keys = ROOM_KEYS;
  let i = 0;
  for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j;
  const nx = keys[Math.min(i + 1, keys.length - 1)];
  const k = i + 1 < keys.length ? (i === 2 ? E.inCubic(prog(t, keys[i][0], nx[0])) : E.inOutCubic(prog(t, keys[i][0], nx[0]))) : 1;
  return [V(keys[i][1], nx[1], k), V(keys[i][2], nx[2], k)];
}

// ------------------------------------------------------------------ state per frame for the wall set
function unitStates(t) {
  const st = (w) => ({ speed: LOAD[w](t), fanPhase: FAN[w](t), gasPhase: GAS[w](t), heat: HEAT[w](t) });
  const openB = E.inOutCubic(prog(t, 12.95, 13.75)) * (1 - E.inOutCubic(prog(t, 31.9, 32.4)));
  const openI = E.inOutCubic(prog(t, 32.3, 33.1)) * (1 - E.inOutCubic(prog(t, 42.2, 42.9))) + E.inOutCubic(prog(t, 49.3, 50.0));
  return {
    biasa: { ...st('biasa'), open: openB, led: 0, sw: biasaTarget(t) > 0.5 ? 1 : 0 },
    inv: { ...st('inv'), open: clamp(openI), led: t < 33.4 ? 0.25 : lerp(0.25, 1, E.outCubic(prog(t, 33.4, 34.0))) },
  };
}

// ------------------------------------------------------------------ backgrounds
function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#A9CDE8'); g.addColorStop(1, '#E9F1F6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

let WALL = null, ROOM = null;

// ------------------------------------------------------------------ scenes (2-D over the 3-D)
function hook(ctx, t) {
  const pB = WALL.project('biasa', 'top', W, H), pI = WALL.project('inv', 'top', W, H);
  pill(ctx, 'AIRCOND BIASA', pB[0], pB[1] - 100, 0.82, 2.8, t, { bg: C.ink, size: 40, align: 'center' });
  pill(ctx, 'LG DUAL INVERTER', pI[0], pI[1] - 92, 2.02, 2.8, t, { size: 40, align: 'center' });
  const v = E.outCubic(prog(t, 2.8, 3.1));
  if (v > 0) { ctx.save(); ctx.globalAlpha = 0.62 * v; ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  kinetic(ctx, 'DUA-DUA', W / 2, 640, 110, C.ink, 2.98, T.room - 0.2, t, { align: 'center' });
  kinetic(ctx, 'SEJUK.', W / 2, 790, 150, C.cold, 3.4, T.room - 0.2, t, { align: 'center' });
  kinetic(ctx, 'TAPI BIL', W / 2, 1010, 150, C.ink, 4.34, T.room - 0.2, t, { align: 'center' });
  kinetic(ctx, 'LAIN?', W / 2, 1190, 190, C.accent, 5.2, T.room - 0.2, t, { align: 'center' });
}

function roomOverlay(ctx, t) {
  pill(ctx, 'DUA-DUA 24°C', W / 2, 330, 8.42, 9.8, t, { bg: C.cold, size: 44, align: 'center' });
  kinetic(ctx, 'RAHSIANYA...', W / 2, 360, 100, C.ink, 9.94, 12.1, t, { align: 'center' });
  kinetic(ctx, 'KAT LUAR', W / 2, 1300, 150, C.accent, 11.22, 12.2, t, { align: 'center' });
}

function cutawayOverlay(ctx, t) {
  const p = (n) => WALL.project('biasa', n, W, H);
  pill(ctx, 'OUTDOOR UNIT', W / 2, 300, 12.9, 13.7, t, { bg: C.ink, size: 40, align: 'center' });
  callout(ctx, 'KOMPRESOR', p('comp'), -260, 170, 13.86, 20.9, t, { bg: C.accent });
  callout(ctx, 'GAS PANAS', p('pipe'), -240, -230, 15.54, 20.9, t, { bg: C.hot });
  callout(ctx, 'KIPAS', p('fan'), 210, -260, 17.02, 20.9, t);
  const pf = p('front');
  heatWaves(ctx, pf[0] - 140, pf[1] - 160, t, prog(t, 17.6, 18.0) * (1 - prog(t, 20.6, 21.0)));
  // the big one: red badge, swings in
  const k = sp(t, 19.7, SPRING.wobbly), out = E.inCubic(prog(t, 20.8, 21.1));
  if (k > 0 && out < 1) {
    ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W / 2, 1230); ctx.rotate(-0.05 + 0.12 * wobble(B(t - 19.7), 2, 4)); ctx.scale(k, k);
    rrect(ctx, -420, -110, 840, 200, 36); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'PALING MAKAN', 0, -22, font(84, 900, DISPLAY), '#fff', 'center', -2);
    text(ctx, 'ELEKTRIK', 0, 66, font(84, 900, DISPLAY), '#fff', 'center', -2);
    ctx.restore();
  }
}

function biasaOverlay(ctx, t) {
  const k = sp(t, T.biasa + 0.1), out = E.inCubic(prog(t, T.inv, T.inv + 0.35));
  ctx.save(); ctx.translate(-W * out, 0);
  const on = biasaTarget(t) > 0.5 ? 'HIDUP' : 'MATI';
  wattCard(ctx, S.x, 280, S.w, 'AIRCOND BIASA', WATT.biasa(t), 1100, C.grey, k, { state: t > 22.6 ? on : null });
  const gk = sp(t, 24.26);
  graph(ctx, S.x, 1010, S.w, 330, t < 29.38 ? 'BEBAN KOMPRESOR' : 'SEPANJANG MALAM...', gk, [
    { fn: LOAD.biasa, ta: 21.1, tb: Math.min(t, 31.9), span: 10.8, col: C.hot, label: true },
  ]);
  ctx.restore();
  // a hard flash word on each switch
  kinetic(ctx, 'MATI', W - S.x, 700, 120, C.ink, 23.58, 24.2, t, { align: 'left', track: -0.03 });
  kinetic(ctx, 'LAJU PENUH!', S.x, 700, 110, C.hot, 28.3, 29.2, t);
}

function invOverlay(ctx, t) {
  const kin = E.inOutCubic(prog(t, T.inv, T.inv + 0.35)), out = E.inCubic(prog(t, T.fakta, T.fakta + 0.35));
  ctx.save(); ctx.translate(W * (1 - kin) - W * out, 0);
  wattCard(ctx, S.x, 280, S.w, 'LG DUAL INVERTER', WATT.inv(t), 1100, C.accent, kin);
  const pp = WALL.project('inv', 'ctrl', W, H);
  ctx.restore();
  callout(ctx, 'PAPAN ELEKTRONIK', pp, -330, -150, 33.62, 36.1, t, { bg: C.accent });
  dial(ctx, W / 2 + 230, 820, 130, LOAD.inv(t), sp(t, 36.3) * (1 - out), 'LAJU KOMPRESOR');
  const gk = sp(t, 38.4) * (1 - out);
  graph(ctx, S.x, 1010, S.w, 330, 'BIASA vs INVERTER', gk, [
    { fn: LOAD.biasa, ta: 21.1, tb: 31.9, span: 10.8, col: 'rgba(255,255,255,0.28)', width: 4 },
    { fn: (tt) => LOAD.inv(tt + 15.3), ta: 21.1, tb: 21.1 + Math.min(10.8, (t - 36.4) * 1.9), span: 10.8, col: '#FF4D7A', label: true },
  ]);
  kinetic(ctx, 'TAK MATI.', S.x, 700, 120, C.accent, 41.22, 42.1, t);
}

function faktaOverlay(ctx, t) {
  kinetic(ctx, 'LG DUAL', S.x, 360, 110, C.accent, 42.34, 48.9, t);
  kinetic(ctx, 'INVERTER', S.x, 470, 110, C.accent, 42.74, 48.9, t);
  const chip = (y, t0, big, small) => {
    const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, 48.8, 49.1));
    if (k <= 0 || out >= 1) return;
    ctx.save(); ctx.translate(S.x, y + (1 - k) * 90); ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
    const sq = 0.06 * wobble(B(t - t0), 2.4, 5); ctx.scale(1 + sq, 1 - sq);
    rrect(ctx, 0, 0, S.w, 170, 30); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, big, 40, 128, font(110, 900, DISPLAY), C.accent, 'left', -3);
    ctx.font = font(110, 900, DISPLAY); const bw = ctx.measureText(big).width;
    small.forEach((s, i) => text(ctx, s, 40 + bw + 36, 78 + i * 50, font(38, 700, UI), C.ink, 'left', 2));
    ctx.restore();
  };
  chip(930, 44.74, '40%', ['LEBIH CEPAT', 'SEJUK*']);
  chip(1115, 47.7, '10', ['TAHUN WARANTI', 'KOMPRESOR']);
  const nk = prog(t, 45.2, 45.6) * (1 - prog(t, 48.8, 49.1));
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = nk;
    rrect(ctx, S.x, 1300, S.w, 74, 16); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    text(ctx, '*LG Inverter (US-Q242K) vs non-inverter (TS-H2465DA0).', S.x + 24, 1328, font(24, 700, UI), C.ink);
    text(ctx, 'Sumber: LG Malaysia', S.x + 24, 1360, font(24, 700, UI), C.ink);
    ctx.restore();
  }
}

function tipOverlay(ctx, t) {
  const v = E.outCubic(prog(t, 49.9, 50.2)) * (1 - prog(t, 52.0, 52.3));
  if (v > 0) { ctx.save(); ctx.globalAlpha = 0.6 * v; ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  pill(ctx, 'TIP', S.x, 300, 49.14, 54.9, t, { size: 44 });
  kinetic(ctx, 'PASANG LAMA', S.x, 500, 118, C.ink, 50.18, 52.1, t);
  kinetic(ctx, '= PALING JIMAT', S.x, 620, 96, C.accent, 50.46, 52.1, t);
  clockIcon(ctx, W - S.x - 110, 800, 95, E.inOutCubic(prog(t, 50.0, 52.0)) * 0.6, sp(t, 50.0, SPRING.bouncy) * (1 - prog(t, 52.0, 52.3)));
  // buka-tutup: dial jumps, PECUT! flashes on each sprint
  const k = sp(t, 52.2) * (1 - prog(t, 54.9, 55.1));
  dial(ctx, W / 2, 640, 150, LOAD.inv(t), k, 'LAJU KOMPRESOR');
  for (const s of [52.65, 53.55, 54.45]) kinetic(ctx, 'PECUT!', W / 2, 1010, 120, C.hot, s, s + 0.4, t, { align: 'center', stagger: 0.01 });
}

function cta(ctx, t) {
  const k = sp(t, T.cta, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * H);
  ctx.fillStyle = C.accent; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  kinetic(ctx, 'Nak tukar ke', S.x, 400, 60, '#fff', 55.1, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'LG DUAL', S.x, 520, 120, '#fff', 55.78, 99, t);
  kinetic(ctx, 'INVERTER?', S.x, 640, 120, '#fff', 56.1, 99, t);
  kinetic(ctx, 'Jom datang', S.x, 790, 60, '#fff', 57.14, 99, t, { fam: UI, weight: 700, track: 0, stagger: 0.012 });
  kinetic(ctx, 'LG KIPMALL', S.x, 930, 140, '#fff', 57.78, 99, t);
  kinetic(ctx, 'BANGI', S.x, 1090, 150, '#fff', 58.42, 99, t);
  const bk = sp(t, 59.06, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 1150 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 230, 34); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, 'atau tekan link', 50, 82, font(44, 700, UI), C.grey);
    text(ctx, 'DI BIO', 50, 190, font(110, 900, DISPLAY), C.accent, 'left', -3);
    const ay = 150 - 14 * Math.abs(Math.sin(Math.max(0, t - 59.94) * 5)) * clamp(t - 59.94);
    ctx.translate(S.w - 120, ay);
    ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(54, -30); ctx.lineTo(20, -30); ctx.lineTo(20, 40); ctx.lineTo(-20, 40); ctx.lineTo(-20, -30); ctx.lineTo(-54, -30); ctx.closePath();
    ctx.fillStyle = C.accent; ctx.fill();
    ctx.restore();
  }
}

// ------------------------------------------------------------------ frame
function drawWall(ctx, t, u) {
  const [cam, at] = wallCam(t);
  const drop = { biasa: sp(t, -0.2, SPRING.bouncy), inv: sp(t, 0.25, SPRING.bouncy) };
  G.renderSet(ctx, WALL, t, u, { cam, at, fov: 34, drop, states: unitStates(t) });
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  // 3-D is costly in software GL: fewer sub-frames, more only where the camera whips
  samples: 2,
  async init() {
    await G.initGL({ exposure: 0.78 });
    WALL = wallSet(); ROOM = roomSet();
  },
  draw(ctx, u, t) {
    if (t < T.cta + 0.6) {
      sky(ctx);
      if (t >= T.room && t < T.cut) {
        const [cam, at] = roomCam(t);
        const temp = Math.round(lerp(30, 24, E.outCubic(prog(t, 7.0, 8.9))));
        G.renderSet(ctx, ROOM, t, u, { cam, at, temp, air: 1 });
        roomOverlay(ctx, t);
      } else {
        drawWall(ctx, t, u);
        if (t < T.room) hook(ctx, t);
        else if (t < T.biasa + 0.4) cutawayOverlay(ctx, t);
        if (t >= T.biasa && t < T.inv + 0.4) biasaOverlay(ctx, t);
        if (t >= T.inv && t < T.fakta + 0.4) invOverlay(ctx, t);
        if (t >= T.fakta && t < T.tip) faktaOverlay(ctx, t);
        if (t >= T.tip && t < T.cta + 0.6) tipOverlay(ctx, t);
      }
    }
    if (t >= T.cta) cta(ctx, t);
    if (t < T.cta) subtitle(ctx, t);
  },
});
