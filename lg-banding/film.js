// LG Top Load 20kg vs LG Front Load: 49 s 9:16 explainer, drawn entirely in code (no footage).
// Pure function of time: window.seek(t) paints frame t. Plan: docs/shotlist.md. VO: audio/vo.wav
// (ElevenLabs take placed at +0.5 s), so every time below is the VO word time + 0.5.
import * as M from './lib/motion.js';

const { W, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect, TAU } = M;
const H = M.H;

const C = {
  ink: '#121214', paper: '#F2EEE7', card: '#FFFFFF', accent: '#A50034', grey: '#5B5D63',
  steel: '#DADFE5', steelDk: '#B9C0C8', water: '#5AB0E3', waterDk: '#2F86C4', line: '#121214',
  tee: ['#F4B942', '#4FA37A', '#7A6FD0', '#EF7A5A'],
};
const DISPLAY = 'Display', UI = 'UI';
const B = (t) => t / 0.5;                  // seconds -> beats (120 bpm grid)
const S = FORMAT.safe;                     // 72..1008 x 250..1490
const sp = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

// scene boundaries (seconds)
const T = { top: 3.5, front: 11.2, num: 19.9, time: 27.5, kg: 32.3, pick: 36.0, cta: 41.6, end: 49 };

// [seconds, label, sfx, opts]
const HITS = [
  [0.0, 'open', 'impact'],
  [0.1, 'top load lands', 'thud', { pitch: 80 }],
  [0.78, 'front load lands', 'thud', { pitch: 70 }],
  [1.0, 'vs', 'pop', { pitch: 'D6' }],
  [1.94, 'mana', 'tick'],
  [2.66, 'jimat air', 'pop', { pitch: 'A5' }],
  [3.1, 'drop falls', 'boing', { pitch: 'A5', to: 'A4' }],
  [T.top, 'push to top load', 'whoosh', { len: 0.35 }],
  [5.5, 'water rises', 'riser', { len: 1.2 }],
  [7.54, 'tenggelam', 'blip', { pitch: 'E5' }],
  [8.26, 'pulsator label', 'click'],
  [9.94, 'swirl', 'whoosh', { len: 0.6, from: 500, to: 2200 }],
  [T.front, 'push to front load', 'whoosh', { len: 0.35, from: 2400, to: 700 }],
  [12.66, 'baring', 'thud', { pitch: 65 }],
  [13.42, 'air sikit', 'blip', { pitch: 'C5' }],
  [16.94, 'drop 1', 'thud', { pitch: 90 }],
  [17.94, 'drop 2', 'thud', { pitch: 90 }],
  [18.94, 'drop 3', 'thud', { pitch: 90 }],
  [T.num, 'numbers', 'impact'],
  [20.5, 'choice', 'click'],
  [22.02, '119', 'bell', { pitch: 'G5' }],
  [24.98, '56', 'bell', { pitch: 'D6' }],
  [26.46, 'kurang separuh', 'impact'],
  [T.time, 'clocks', 'whoosh', { len: 0.35 }],
  [29.7, 'dua jam', 'tok', { pitch: 'C5' }],
  [31.42, 'sejam', 'tok', { pitch: 'G5' }],
  [T.kg, 'to 20kg', 'whoosh', { len: 0.35, from: 2400, to: 700 }],
  [33.0, '20kg', 'thud', { pitch: 60 }],
  [34.9, 'keluarga', 'pop', { pitch: 'A5' }],
  [T.pick, 'pick', 'impact'],
  [36.06, 'card front', 'pop', { pitch: 'C6' }],
  [37.99, 'card top', 'pop', { pitch: 'E6' }],
  [40.4, 'top load 20kg', 'bell', { pitch: 'A5' }],
  [T.cta, 'cta', 'impact'],
  [42.82, '019', 'type', { len: 0.5 }],
  [43.98, '899', 'type', { len: 0.5 }],
  [45.26, '7187', 'type', { len: 0.7 }],
  [46.6, 'price', 'coins'],
].map(([s, ...r]) => [B(s), ...r]);

const SUBS = [
  [0.58, 'Top load ke front load,'], [1.94, 'mana satu lebih jimat air?'],
  [3.54, 'Top load, tong dia berdiri.'], [5.5, 'Air kena isi tinggi,'], [6.94, 'sampai baju tenggelam.'],
  [8.26, 'Pulsator kat bawah berpusing,'], [9.94, 'buat pusaran air.'],
  [11.26, 'Front load pula, drum dia baring.'], [13.42, 'Air sikit je kat bawah.'],
  [14.98, 'Sirip angkat baju ke atas,'], [16.5, 'lepas tu jatuh.'], [17.66, 'Hentakan tu yang tanggalkan kotoran.'],
  [19.9, 'Dalam ujian CHOICE,'], [21.18, 'top load purata 119 liter'], [23.3, 'sekali basuh.'],
  [24.3, 'Front load, 56 liter je.'], [26.46, 'Kurang separuh!'],
  [27.54, 'Tapi, front load'], [28.9, 'ambil masa lebih dua jam.'], [30.78, 'Top load, sejam je.'],
  [32.5, 'LG Top Load 20kg pula,'], [34.34, 'muat baju satu keluarga.'],
  [36.06, 'Nak jimat air, pilih front load.'], [37.99, 'Nak cepat dan muat banyak,'], [39.62, 'LG Top Load 20kg!'],
  [T.cta, null],
];

// ------------------------------------------------------------------ type + UI pieces
// Per-glyph rise from a mask line; exits by dropping away.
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
  const px = align === 'center' ? x - w / 2 : x;
  ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
  ctx.translate(px + w / 2, y + h / 2); ctx.scale(lerp(0.6, 1, clamp(k)), lerp(0.6, 1, clamp(k))); ctx.translate(-w / 2, -h / 2);
  rrect(ctx, 0, 0, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, size * 0.55, h / 2 + 2);
  ctx.restore();
}

// Red disc badge with up to three lines, swinging in.
function badge(ctx, x, y, r, lines, t0, t1, t) {
  if (t < t0 - 0.05 || t > t1 + 0.4) return;
  const k = sp(t, t0, SPRING.wobbly), out = E.inCubic(prog(t, t1, t1 + 0.3));
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.translate(x, y); ctx.rotate(-0.12 + 0.2 * wobble(B(t - t0), 2, 4)); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = C.accent; ctx.fill();
  lines.forEach(([s, size, dy]) => text(ctx, s, 0, dy, font(size, 900, DISPLAY), '#fff', 'center'));
  ctx.restore();
}

function subtitle(ctx, t) {
  let cur = null, t0 = 0;
  for (const [s, str] of SUBS) if (t >= s) { cur = str; t0 = s; }
  if (!cur) return;
  const size = 50, f = font(size, 700, UI);
  ctx.font = f;
  const w = ctx.measureText(cur).width;
  const k = sp(t, t0 - 0.04);
  const y = 1430 + (1 - k) * 24;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, W / 2 - w / 2 - 26, y - size - 6, w + 52, size + 34, 18); ctx.fillStyle = 'rgba(18,18,20,0.86)'; ctx.fill();
  text(ctx, cur, W / 2, y, f, '#fff', 'center');
  ctx.restore();
}

// ------------------------------------------------------------------ drawing kit
const LW = 6;
function outline(ctx, w = LW) { ctx.lineWidth = w; ctx.strokeStyle = C.line; ctx.lineJoin = 'round'; ctx.stroke(); }

// A T-shirt silhouette centred on (x, y), size = width.
function tee(ctx, x, y, size, rot, color) {
  const s = size / 100;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-20, -40); ctx.quadraticCurveTo(0, -28, 20, -40);
  ctx.lineTo(50, -24); ctx.lineTo(38, 0); ctx.lineTo(28, -6); ctx.lineTo(28, 42);
  ctx.lineTo(-28, 42); ctx.lineTo(-28, -6); ctx.lineTo(-38, 0); ctx.lineTo(-50, -24); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); outline(ctx, 5);
  ctx.restore();
}

function shadow(ctx, cx, y, w) {
  const g = ctx.createRadialGradient(cx, y, 0, cx, y, w * 0.6);
  g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.translate(cx, y); ctx.scale(1, 0.14); ctx.translate(-cx, -y);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, y, w * 0.6, 0, TAU); ctx.fill(); ctx.restore();
}

// Machine body 380 x 560 in local units, top-left at (0,0). kind: 'top' | 'front'.
function body(ctx, kind) {
  shadow(ctx, 190, 566, 420);
  rrect(ctx, 0, 0, 380, 560, 30); ctx.fillStyle = C.card; ctx.fill(); outline(ctx);
  // control band
  ctx.beginPath(); ctx.moveTo(0, 86); ctx.lineTo(380, 86); outline(ctx, 4);
  rrect(ctx, 150, 28, 110, 32, 8); ctx.fillStyle = '#20242A'; ctx.fill();
  ctx.beginPath(); ctx.arc(318, 44, 22, 0, TAU); ctx.fillStyle = '#EDEFF2'; ctx.fill(); outline(ctx, 4);
  ctx.beginPath(); ctx.arc(52, 44, 18, 0, TAU); ctx.fillStyle = C.accent; ctx.fill();
  text(ctx, 'LG', 52, 52, font(20, 900, DISPLAY), '#fff', 'center');
  if (kind === 'front') {
    rrect(ctx, 40, 516, 300, 14, 7); ctx.fillStyle = '#E6E8EC'; ctx.fill();
  } else {
    // lid seam
    ctx.beginPath(); ctx.moveTo(24, 110); ctx.lineTo(356, 110); outline(ctx, 3);
  }
}

// Top-load cutaway: tub, water (0..1), pulsator angle a, shirts orbiting with phase ph.
function topLoad(ctx, x, y, s, { water = 0.25, a = 0, ph = 0, swirl = 0, cut = 1, shirts = 4 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  body(ctx, 'top');
  if (cut > 0) {
    const tx = 44, ty = 128, tw = 292, th = 392;
    ctx.save();
    ctx.globalAlpha = cut;
    rrect(ctx, tx, ty, tw, th, 22); ctx.fillStyle = C.steel; ctx.fill();
    ctx.save(); rrect(ctx, tx, ty, tw, th, 22); ctx.clip();
    // perforation columns
    ctx.fillStyle = C.steelDk;
    for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) {
      ctx.beginPath(); ctx.arc(tx + 22 + c * 31 + (r % 2) * 15, ty + 20 + r * 31, 3.2, 0, TAU); ctx.fill();
    }
    // water body with a wave on top that leans with the swirl
    const wy = ty + th - water * (th - 20);
    ctx.beginPath(); ctx.moveTo(tx, ty + th);
    for (let i = 0; i <= 24; i++) {
      const xx = tx + (tw * i) / 24, q = i / 24;
      ctx.lineTo(xx, wy + 6 * Math.sin(q * 9 + ph * 3) + swirl * 22 * (Math.abs(q - 0.5) * -2 + 0.6));
    }
    ctx.lineTo(tx + tw, ty + th); ctx.closePath();
    const g = ctx.createLinearGradient(0, wy, 0, ty + th);
    g.addColorStop(0, C.water); g.addColorStop(1, C.waterDk);
    ctx.fillStyle = g; ctx.globalAlpha = 0.9 * cut; ctx.fill(); ctx.globalAlpha = cut;
    // shirts on an ellipse around the tub axis, back half first
    const cx = tx + tw / 2, cy = Math.max(wy + 90, ty + th - 150);
    const pts = [];
    for (let i = 0; i < shirts; i++) {
      const ang = ph + (i * TAU) / shirts;
      pts.push({ ang, z: Math.sin(ang), x: cx + 100 * Math.cos(ang), y: cy - 34 * Math.sin(ang) + 18 * Math.sin(ph * 2 + i), i });
    }
    pts.sort((p, q) => p.z - q.z);
    for (const p of pts) tee(ctx, p.x, p.y, 78 + 14 * (1 - p.z) / 2, Math.sin(p.ang * 2) * 0.5, C.tee[p.i % 4]);
    // pulsator: a disc seen at an angle, fins rotating
    const px = cx, py = ty + th - 26;
    ctx.beginPath(); ctx.ellipse(px, py, 112, 24, 0, 0, TAU); ctx.fillStyle = '#E9ECF0'; ctx.fill(); outline(ctx, 4);
    for (let k = 0; k < 6; k++) {
      const fa = a + (k * TAU) / 6, c = Math.cos(fa), sn = Math.sin(fa);
      if (sn < -0.2) continue;
      ctx.beginPath(); ctx.moveTo(px + c * 18, py + sn * 4); ctx.lineTo(px + c * 100, py + sn * 21);
      ctx.lineWidth = 9; ctx.strokeStyle = C.accent; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(px, py, 20, 6, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
    rrect(ctx, tx, ty, tw, th, 22); outline(ctx, 5);
    ctx.restore();
  }
  ctx.restore();
}

// Front-load cutaway: drum circle, drum angle a, low water, shirts ride paddles then drop.
const DRUM = { cx: 190, cy: 300, r: 140 };
function frontLoad(ctx, x, y, s, { a = 0, water = 0.18, cut = 1, tumble = 1, period = 1.0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  body(ctx, 'front');
  const { cx, cy, r } = DRUM;
  ctx.beginPath(); ctx.arc(cx, cy, r + 22, 0, TAU); ctx.fillStyle = '#EDEFF2'; ctx.fill(); outline(ctx);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  ctx.fillStyle = cut > 0 ? C.steel : '#2A3038'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  if (cut > 0) {
    ctx.globalAlpha = cut;
    ctx.fillStyle = C.steelDk;
    for (let i = 0; i < 40; i++) {
      const ra = r * (0.35 + 0.6 * ((i * 7) % 10) / 10), aa = a + i * 2.399;
      ctx.beginPath(); ctx.arc(cx + ra * Math.cos(aa), cy + ra * Math.sin(aa), 3.2, 0, TAU); ctx.fill();
    }
    const wy = cy + r - water * 2 * r;
    const g = ctx.createLinearGradient(0, wy, 0, cy + r);
    g.addColorStop(0, C.water); g.addColorStop(1, C.waterDk);
    ctx.beginPath(); ctx.moveTo(cx - r, cy + r);
    for (let i = 0; i <= 20; i++) ctx.lineTo(cx - r + (2 * r * i) / 20, wy + 5 * Math.sin(i * 0.9 + t * 6));
    ctx.lineTo(cx + r, cy + r); ctx.closePath(); ctx.fillStyle = g; ctx.globalAlpha = 0.9 * cut; ctx.fill(); ctx.globalAlpha = cut;
    // paddles on the rim
    for (let k = 0; k < 3; k++) {
      const pa = a + (k * TAU) / 3;
      ctx.save(); ctx.translate(cx + (r - 4) * Math.cos(pa), cy + (r - 4) * Math.sin(pa)); ctx.rotate(pa + Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(0, 34); ctx.lineTo(20, 0); ctx.closePath();
      ctx.fillStyle = C.accent; ctx.fill(); outline(ctx, 3); ctx.restore();
    }
    // shirts: carried from the bottom up the left wall, then a free fall back into the water
    for (let i = 0; i < 3; i++) {
      const tl = t / period + i / 3, c = tl - Math.floor(tl);
      let sx, sy, rot;
      const a0 = Math.PI / 2, a1 = Math.PI * 1.28, carry = 0.62;
      if (tumble <= 0) {
        // resting in the water before the drum starts lifting
        sx = cx + (i - 1) * 70; sy = cy + r - 60 + 6 * Math.sin(t * 4 + i); rot = (i - 1) * 0.4;
      } else if (c < carry) {
        const ang = lerp(a0, a1, c / carry);
        sx = cx + (r - 46) * Math.cos(ang); sy = cy + (r - 46) * Math.sin(ang); rot = ang;
      } else {
        const q = (c - carry) / (1 - carry);
        const x0 = cx + (r - 46) * Math.cos(a1), y0 = cy + (r - 46) * Math.sin(a1);
        sx = lerp(x0, cx - 10, q); sy = lerp(y0, cy + r - 58, q * q); rot = a1 + q * 2.2;
      }
      tee(ctx, sx, sy, 76, rot, C.tee[i]);
    }
  }
  ctx.restore();
  // glass ring highlight
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); outline(ctx, 5);
  ctx.beginPath(); ctx.arc(cx, cy, r - 16, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ scenes (t in seconds)
function bg(ctx) {
  fill(ctx, C.paper);
  // floor band
  ctx.fillStyle = '#E4DED3'; ctx.fillRect(0, 1330, W, H - 1330);
  ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(0, 1330, W, 4);
}

function hook(ctx, t) {
  kinetic(ctx, 'Mana lebih', S.x, 470, 120, C.ink, 1.44, 99, t);
  kinetic(ctx, 'jimat air?', S.x, 610, 140, C.accent, 2.16, 99, t);
  const k1 = sp(t, 0.1, SPRING.bouncy), k2 = sp(t, 0.78, SPRING.bouncy);
  const ms = 0.98, my = 760;
  if (k1 > 0) topLoad(ctx, 74, my + (1 - k1) * 900, ms, { water: 0.32, a: t * 3, ph: t * 2, cut: 0.0 });
  if (k2 > 0) frontLoad(ctx, 634 - 8, my + (1 - k2) * 900, ms, { a: t * 2.4, cut: 0.0, t });
  pill(ctx, 'TOP LOAD', 74 + 186, 680, 0.2, 99, t, { align: 'center', bg: C.ink, size: 30 });
  pill(ctx, 'FRONT LOAD', 626 + 186, 680, 0.9, 99, t, { align: 'center', bg: C.ink, size: 30 });
  const kv = sp(t, 1.0, SPRING.wobbly);
  if (kv > 0) {
    ctx.save(); ctx.translate(W / 2, 1030); ctx.rotate(-0.12 * (1 - kv)); ctx.scale(kv, kv);
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, TAU); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, 'VS', 0, 22, font(66, 900, DISPLAY), '#fff', 'center');
    ctx.restore();
  }
  // water drop falls from the headline into the top load
  if (t > 2.66) {
    const q = prog(t, 2.9, 3.5);
    const dk = sp(t, 2.66, SPRING.bouncy);
    const dx = lerp(860, 260, E.inOutSine(q)), dy = lerp(560, 900, E.inQuad(q));
    ctx.save(); ctx.translate(dx, dy); ctx.scale(dk, dk);
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(30, -10, 32, 12, 0, 30); ctx.bezierCurveTo(-32, 12, -30, -10, 0, -46);
    ctx.fillStyle = C.water; ctx.fill(); outline(ctx, 5); ctx.restore();
  }
}

function topScene(ctx, t) {
  pill(ctx, 'TOP LOAD', S.x, 270, T.top + 0.05, 99, t);
  kinetic(ctx, 'Tong berdiri', S.x, 430, 96, C.ink, 4.66, 99, t);
  const water = lerp(0.12, 0.82, E.inOutCubic(prog(t, 5.5, 7.6)));
  const spin = 0.6 + 2.6 * E.inOutSine(prog(t, 8.0, 9.6));
  const a = t * 1.5 + (t > 8 ? (t - 8) * 3.2 : 0);
  const ph = 0.4 * t + (t > 8 ? 0.9 * (t - 8) * spin / 3 : 0);
  const swirl = prog(t, 9.6, 10.4);
  const s = 1.38, x = W / 2 - 190 * s, y = 520;
  topLoad(ctx, x, y, s, { water, a, ph, swirl });
  // water-level ruler on the right
  const rk = sp(t, 5.5);
  if (rk > 0) {
    const rx = x + 380 * s + 26, top = y + 128 * s, bot = y + 520 * s;
    ctx.save(); ctx.globalAlpha = clamp(rk);
    ctx.fillStyle = C.ink; ctx.fillRect(rx, top, 6, bot - top);
    for (let i = 0; i <= 8; i++) ctx.fillRect(rx, lerp(bot, top, i / 8), i % 2 ? 16 : 28, 4);
    const ly = bot - water * (bot - top - 20 * s);
    ctx.beginPath(); ctx.moveTo(rx - 6, ly); ctx.lineTo(rx - 30, ly - 14); ctx.lineTo(rx - 30, ly + 14); ctx.closePath();
    ctx.fillStyle = C.accent; ctx.fill();
    ctx.restore();
  }
  pill(ctx, 'PARAS AIR TINGGI', S.x, 452, 6.0, 99, t, { bg: C.waterDk, size: 28 });
  if (t > 8.26) {
    // label with a leader line to the pulsator
    const k = clamp(sp(t, 8.26)), px = W / 2, py = y + (520 - 26) * s;
    ctx.save(); ctx.globalAlpha = k;
    ctx.beginPath(); ctx.moveTo(px + 60, py); ctx.lineTo(px + 230, py + 120 * k); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    pill(ctx, 'PULSATOR', px + 210, py + 110, 8.3, 99, t, { bg: C.ink, size: 30 });
  }
  // swirl arrows around the tub on 'pusaran'
  if (t > 9.9) {
    const k = clamp(sp(t, 9.94)), cx = W / 2, cy = y + 330 * s;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.32); ctx.rotate(t * 3);
    for (let j = 0; j < 2; j++) {
      ctx.beginPath(); ctx.arc(0, 0, 230, j * Math.PI, j * Math.PI + 2.2 * k);
      ctx.lineWidth = 14; ctx.strokeStyle = C.accent; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  }
}

function frontScene(ctx, t) {
  pill(ctx, 'FRONT LOAD', S.x, 270, T.front + 0.05, 99, t);
  kinetic(ctx, 'Drum baring', S.x, 430, 96, C.ink, 12.66, 99, t);
  const s = 1.38, x = W / 2 - 190 * s, y = 520;
  const tumble = t > 14.98 ? 1 : 0;
  frontLoad(ctx, x, y, s, { a: t * 2.2, water: 0.2, tumble, period: 1.0, t: Math.max(0, t - 14.98) });
  pill(ctx, 'AIR SIKIT JE', S.x, 452, 13.42, 17.3, t, { bg: C.waterDk, size: 28 });
  // lift / drop arrows beside the drum
  const cx = x + DRUM.cx * s, cy = y + DRUM.cy * s, r = DRUM.r * s;
  if (t > 14.98) {
    const k = clamp(sp(t, 14.98));
    ctx.save(); ctx.globalAlpha = k; ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r + 70, Math.PI * 0.75, Math.PI * (0.75 + 0.5 * k)); ctx.stroke();
    const ea = Math.PI * (0.75 + 0.5 * k), ex = cx + (r + 70) * Math.cos(ea), ey = cy + (r + 70) * Math.sin(ea);
    ctx.translate(ex, ey); ctx.rotate(ea + Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(22, 6); ctx.lineTo(-22, 6); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
    pill(ctx, 'ANGKAT', S.x, 640, 15.0, 99, t, { bg: C.ink, size: 30 });
  }
  if (t > 16.44) {
    const k = clamp(sp(t, 16.44, SPRING.bouncy));
    ctx.save(); ctx.globalAlpha = clamp(k);
    const ax = cx + r + 80, a0 = cy - r * 0.6;
    ctx.fillStyle = C.accent; ctx.fillRect(ax - 8, a0, 16, r * 1.1 * k);
    ctx.beginPath(); ctx.moveTo(ax - 30, a0 + r * 1.1 * k); ctx.lineTo(ax + 30, a0 + r * 1.1 * k); ctx.lineTo(ax, a0 + r * 1.1 * k + 40); ctx.closePath(); ctx.fill();
    ctx.restore();
    pill(ctx, 'JATUH!', W - S.x - 180, 640, 16.5, 99, t, { size: 30 });
  }
  pill(ctx, 'HENTAKAN = KOTORAN TANGGAL', S.x, 452, 17.7, 99, t, { size: 28 });
}

function tank(ctx, x, base, w, hMax, level, label, val, col) {
  rrect(ctx, x, base - hMax, w, hMax, 24); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  ctx.save(); rrect(ctx, x, base - hMax, w, hMax, 24); ctx.clip();
  const h = hMax * level, g = ctx.createLinearGradient(0, base - h, 0, base);
  g.addColorStop(0, C.water); g.addColorStop(1, C.waterDk);
  ctx.fillStyle = g; ctx.fillRect(x, base - h, w, h);
  ctx.restore();
  rrect(ctx, x, base - hMax, w, hMax, 24); outline(ctx);
  text(ctx, label, x + w / 2, base + 64, font(40, 900, DISPLAY), C.ink, 'center');
  if (val !== null) text(ctx, val, x + w / 2, base - hMax * level - 24, font(96, 900, DISPLAY), col, 'center', -3);
}

function numScene(ctx, t) {
  pill(ctx, 'UJIAN CHOICE · PURATA SEKALI BASUH', S.x, 270, 20.5, 99, t, { bg: C.ink, size: 28 });
  const base = 1190, hMax = 640;
  const k1 = E.outCubic(prog(t, 21.2, 22.1)), k2 = E.outCubic(prog(t, 24.3, 25.0));
  const n1 = Math.round(119 * k1), n2 = Math.round(56 * k2);
  tank(ctx, 120, base, 360, hMax, k1, 'TOP LOAD', k1 > 0 ? `${n1}L` : null, C.ink);
  tank(ctx, 600, base, 360, hMax, (56 / 119) * k2, 'FRONT LOAD', k2 > 0 ? `${n2}L` : null, C.accent);
  badge(ctx, 780, 520, 150, [['KURANG', 46, -30], ['SEPARUH', 52, 30], ['!', 60, 92]], 26.46, 99, t);
  if (t > 20.6) {
    ctx.save(); ctx.globalAlpha = clamp((t - 20.6) / 0.4);
    text(ctx, 'Sumber: CHOICE Australia, purata mesin 8 kg', W / 2, 1310, font(28, 700, UI), C.grey, 'center');
    ctx.restore();
  }
}

function clock(ctx, cx, cy, r, turns, label, sub, col) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = C.card; ctx.fill(); outline(ctx, 8);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  // filled sweep for elapsed time within the current turn
  const frac = turns - Math.floor(turns);
  if (turns > 0) {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r * 0.76, -Math.PI / 2, -Math.PI / 2 + (turns >= 1 && frac < 1e-6 ? TAU : frac * TAU));
    ctx.closePath(); ctx.fillStyle = col === C.accent ? 'rgba(165,0,52,0.22)' : 'rgba(47,134,196,0.25)'; ctx.fill();
  }
  const ha = -Math.PI / 2 + turns * TAU;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * r * 0.7, cy + Math.sin(ha) * r * 0.7); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 12, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  text(ctx, label, cx, cy + r + 90, font(76, 900, DISPLAY), col, 'center', -2);
  text(ctx, sub, cx, cy + r + 140, font(36, 700, UI), C.grey, 'center');
}

function timeScene(ctx, t) {
  pill(ctx, 'TAPI... MASA BASUH', S.x, 270, T.time + 0.05, 99, t, { bg: C.ink });
  const kf = sp(t, 27.84, SPRING.bouncy), kt = sp(t, 30.28, SPRING.bouncy);
  if (kf > 0) {
    ctx.save(); ctx.translate(780, 720); ctx.scale(kf, kf); ctx.translate(-780, -720);
    clock(ctx, 780, 720, 190, 2.15 * E.outCubic(prog(t, 28.0, 30.0)), '2 jam+', 'Front Load', C.accent);
    ctx.restore();
  }
  if (kt > 0) {
    ctx.save(); ctx.translate(300, 720); ctx.scale(kt, kt); ctx.translate(-300, -720);
    clock(ctx, 300, 720, 190, 1.0 * E.outCubic(prog(t, 30.4, 31.6)), '~1 jam', 'Top Load', C.waterDk);
    ctx.restore();
  }
  if (t > 30.6) {
    ctx.save(); ctx.globalAlpha = clamp((t - 30.6) / 0.4);
    text(ctx, 'Purata ujian CHOICE: 62 min vs 131 min', W / 2, 1230, font(28, 700, UI), C.grey, 'center');
    ctx.restore();
  }
}

function kgScene(ctx, t) {
  pill(ctx, 'LG TOP LOAD', S.x, 270, T.kg + 0.05, 99, t);
  const s = 1.2, x = W / 2 - 190 * s, y = 640;
  // shirts drop into the open tub one after another
  topLoad(ctx, x, y, s, { water: 0.35, a: t * 2, ph: t, cut: 1, shirts: Math.min(8, 2 + Math.floor(Math.max(0, t - 33.6) * 4)) });
  for (let i = 0; i < 6; i++) {
    const t0 = 33.6 + i * 0.22, q = prog(t, t0, t0 + 0.45);
    if (q <= 0 || q >= 1) continue;
    tee(ctx, W / 2 - 60 + (i % 3 - 1) * 60, lerp(300, y + 260, E.inQuad(q)), 90, i * 0.7 + q * 2, C.tee[i % 4]);
  }
  const k = sp(t, 33.0, SPRING.bouncy);
  if (k > 0) {
    const q = 0.06 * wobble(B(t - 33.0), 2.6, 5);
    ctx.save(); ctx.translate(W - S.x - 200, 470); ctx.rotate(0.06); ctx.scale(k * (1 + q), k * (1 - q));
    rrect(ctx, -200, -110, 400, 200, 30); ctx.fillStyle = C.accent; ctx.fill();
    text(ctx, '20kg', 0, 52, font(150, 900, DISPLAY), '#fff', 'center', -4);
    ctx.restore();
  }
  pill(ctx, 'BAJU SATU KELUARGA', S.x, 420, 34.9, 99, t, { bg: C.ink, size: 30 });
}

function pickCard(ctx, y, t0, t, head, name, kind, hl) {
  const k = sp(t, t0, SPRING.bouncy);
  if (k <= 0) return;
  const x = S.x, w = S.w, h = 300;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.4);
  ctx.translate(x + w / 2, y + h); ctx.rotate((1 - k) * 0.08); ctx.translate(-(x + w / 2), -(y + h));
  ctx.translate(0, (1 - k) * 240);
  if (hl > 0) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(1 + 0.04 * hl, 1 + 0.04 * hl); ctx.translate(-(x + w / 2), -(y + h / 2)); }
  ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  rrect(ctx, x, y, w, h, 36); ctx.fillStyle = C.card; ctx.fill();
  ctx.shadowColor = 'transparent';
  if (hl > 0) { rrect(ctx, x, y, w, h, 36); ctx.lineWidth = 10 * hl; ctx.strokeStyle = C.accent; ctx.stroke(); }
  text(ctx, head, x + 330, y + 110, font(40, 700, UI), C.grey);
  text(ctx, name, x + 330, y + 200, font(76, 900, DISPLAY), kind === 'top' ? C.accent : C.ink, 'left', -2);
  ctx.save(); ctx.translate(x + 60, y + 30);
  if (kind === 'top') topLoad(ctx, 0, 0, 0.42, { water: 0.6, a: t * 3, ph: t * 2 });
  else frontLoad(ctx, 0, 0, 0.42, { a: t * 2.4, tumble: 1, t });
  ctx.restore();
  ctx.restore();
}

function pickScene(ctx, t) {
  kinetic(ctx, 'Pilih mana?', S.x, 420, 110, C.ink, T.pick + 0.05, 99, t);
  pickCard(ctx, 520, 36.06, t, 'Nak jimat air', 'Front Load', 'front', 0);
  pickCard(ctx, 880, 37.99, t, 'Nak cepat + muat banyak', 'Top Load 20kg', 'top', clamp(sp(t, 40.4, SPRING.wobbly)));
}

function cta(ctx, t) {
  const k = sp(t, T.cta, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - k) * H);
  fill(ctx, C.accent);
  // faint machine pair, parked behind the copy
  ctx.globalAlpha = 0.14; topLoad(ctx, 70, 1240, 0.9, { cut: 0 }); frontLoad(ctx, 670, 1240, 0.9, { cut: 0 }); ctx.globalAlpha = 1;
  ctx.restore();
  kinetic(ctx, 'WHATSAPP', S.x, 560, 150, '#fff', 41.7, 99, t);
  kinetic(ctx, 'JANNAH!', S.x, 730, 150, '#fff', 41.95, 99, t);
  const bk = sp(t, 42.6, SPRING.bouncy);
  if (bk > 0) {
    ctx.save(); ctx.translate(S.x, 820 + (1 - bk) * 120); ctx.globalAlpha = clamp(bk * 1.5);
    rrect(ctx, 0, 0, S.w, 200, 34); ctx.fillStyle = '#fff'; ctx.fill();
    let str = '';
    for (const [g, g0, len] of [['019', 42.82, 0.5], [' 899', 43.98, 0.5], [' 7187', 45.26, 0.7]]) {
      const n = Math.ceil(clamp((t - g0) / len) * g.length);
      str += g.slice(0, n);
    }
    const f = font(128, 900, DISPLAY), full = layout(ctx, '019 899 7187', f, -2);
    text(ctx, str, (S.w - full.width) / 2, 145, f, C.accent, 'left', -2);
    ctx.restore();
  }
  const nk = sp(t, 44.2);
  if (nk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nk * 1.4); ctx.translate((1 - nk) * -80, 0);
    text(ctx, 'JANNAH LG', S.x, 1130, font(80, 900, DISPLAY), '#fff', 'left', -2);
    text(ctx, 'LG Subscribe Manager', S.x + 2, 1196, font(44, 700, UI), 'rgba(255,255,255,0.85)');
    ctx.restore();
  }
  const pk = sp(t, 46.6, SPRING.bouncy);
  if (pk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(pk * 1.4); ctx.translate(S.x, 1270 + (1 - pk) * 60);
    rrect(ctx, 0, 0, S.w, 150, 30); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, 'Top Load 20kg · RM50 sebulan', S.w / 2, 66, font(50, 900, DISPLAY), '#fff', 'center', -1);
    text(ctx, '9 bulan pertama dengan LG Subscribe', S.w / 2, 120, font(32, 700, UI), 'rgba(255,255,255,0.8)', 'center');
    ctx.restore();
  }
}

// Scene table + a push transition: the old scene slides out left while the new one slides in.
const SCENES = [[0, hook], [T.top, topScene], [T.front, frontScene], [T.num, numScene], [T.time, timeScene], [T.kg, kgScene], [T.pick, pickScene]];
const PUSH = 0.4;

function sceneAt(ctx, t) {
  let i = 0;
  for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j;
  const [t0, draw] = SCENES[i];
  const p = i > 0 ? prog(t, t0, t0 + PUSH) : 1;
  if (p < 1) {
    const e = E.inOutCubic(p);
    ctx.save(); ctx.translate(-W * e, 0); SCENES[i - 1][1](ctx, t); ctx.restore();
    ctx.save(); ctx.translate(W * (1 - e), 0); draw(ctx, t); ctx.restore();
  } else draw(ctx, t);
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  hits: HITS,
  samples: 6,
  draw(ctx, u, t) {
    bg(ctx);
    if (t < T.cta + 0.6) sceneAt(ctx, t);
    if (t >= T.cta) cta(ctx, t);
    subtitle(ctx, t);
  },
});
