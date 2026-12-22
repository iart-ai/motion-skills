// 7 Tips Jimat Elektrik Aircond LG 4 Bintang. 60 s, 9:16. Content follows the user's poster (assets/poster.jpg).
import * as M from './lib/motion.js';
const { W, H, E, TAU, clamp, lerp, prog, font, layout, fitSize, text, glyph, rrect, spring, SPRING, hash01, noise1 } = M;

const RED = '#B80F3A', BLUE = '#0B5CC4', NAVY = '#0A2A5E', YEL = '#FFD21F', INK = '#14161C', SKY = '#DDF1FF';
const D = 'Display', U = 'UI';

// Scene start times (s), from the VO's word timestamps (audio/vo/take.mp3, ElevenLabs Ashraf, placed at +0.2 s).
const CUE = [0, 7.2, 13.6, 19, 26.7, 33.05, 38.1, 43.2, 48.2, 54.45, 60];
const SAID = [0.9, 2.35, 3.2, 4.15];   // when each benefit lands, local to that scene

const TIPS = [
  { title: ['TETAPKAN SUHU', '24–26°C'], note: ['Selesa, dan', 'lebih jimat.'] },
  { title: ['GUNAKAN KIPAS', 'BERSAMA AIRCOND'], note: ['Udara sejuk cepat sampai', 'ke seluruh bilik.'] },
  { title: ['AKTIFKAN ACTIVE', 'ENERGY CONTROL'], note: ['Jika model disokong,', 'pilih ikut keperluan.'] },
  { title: ['BERSIHKAN FILTER', 'SETIAP 2 MINGGU'], note: ['Aliran udara lancar', 'dan lebih efisien.'] },
  { title: ['TUTUP PINTU', '& TINGKAP'], note: ['Haba tak masuk,', 'sejuk tak keluar.'] },
  { title: ['GUNAKAN TIMER', '/ SLEEP MODE'], note: ['Sesuai waktu malam,', 'elak membazir.'] },
  { title: ['OUTDOOR UNIT', 'PERLU UDARA BAIK'], note: ['Jangan halang aliran', 'udara di sekitarnya.'] },
];
const BENEFITS = ['Bil lebih terkawal', 'Bilik cepat selesa', 'Prestasi lebih stabil', 'Aircond lebih tahan lama'];

const sp = (t, t0, cfg = SPRING.bouncy) => (t < t0 ? 0 : spring(t - t0, cfg));

// ---------------------------------------------------------------- primitives
function box(ctx, x, y, w, h, r, fillStyle, shadow = 0) {
  ctx.save();
  if (shadow) { ctx.shadowColor = 'rgba(8,30,70,.28)'; ctx.shadowBlur = shadow; ctx.shadowOffsetY = shadow / 3; }
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = fillStyle; ctx.fill();
  ctx.restore();
}
// Scale k about (x, y), then draw.
function pop(ctx, k, x, y, fn) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); fn(); ctx.restore();
}
// Centred line, glyphs springing up one by one, with a thick outline.
function kinetic(ctx, str, cx, y, size, color, t, t0, { outline = '#fff', max = 880 } = {}) {
  size = fitSize(ctx, str, 900, D, max, size);
  const f = font(size, 900, D), L = layout(ctx, str, f);
  L.glyphs.forEach((g, i) => {
    const k = sp(t, t0 + i * 0.022);
    if (k <= 0) return;
    const gx = cx - L.width / 2 + g.cx, gy = y + (1 - k) * size * 0.8;
    ctx.save();
    ctx.globalAlpha = clamp(k * 2); ctx.font = f; ctx.textAlign = 'center';
    ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = outline;
    ctx.strokeText(g.ch, gx, gy);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(k * 2); glyph(ctx, g.ch, gx, gy, f, color); ctx.restore();
  });
}
function background(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#BFE3FF'); g.addColorStop(0.55, '#F4FAFF'); g.addColorStop(1, '#CDE8FF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {           // cool-air flecks drifting down
    const y = ((hash01(i, 2) * H + t * (50 + hash01(i, 3) * 90)) % (H + 60)) - 30;
    const x = hash01(i, 1) * W + noise1(t * 0.4 + i, 5) * 40;
    ctx.globalAlpha = 0.5; ctx.fillStyle = i % 3 ? '#fff' : '#8CCBFF';
    ctx.beginPath(); ctx.arc(x, y, 3 + hash01(i, 4) * 7, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// Flowing air ribbon from (x,y) heading `ang`.
function air(ctx, x, y, len, ang, t, phase, a = 1, color = '#3FA9F5') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.lineWidth = 14;
  ctx.setLineDash([len * 0.45, len * 0.25]); ctx.lineDashOffset = -t * 260 - phase * 97;
  ctx.globalAlpha = a * 0.8;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.3, -26, len * 0.65, 26, len, 0); ctx.stroke();
  ctx.restore();
}
function lgMark(ctx, x, y, s, color = RED) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
  text(ctx, 'LG', x, y + s * 0.36, font(s, 900, D), '#fff', 'center');
  text(ctx, 'LG', x + s * 1.35, y + s * 0.55, font(s * 1.55, 900, D), '#5B5D63');
}
function indoorUnit(ctx, x, y, w, open = 0) {
  const h = w * 0.3;
  box(ctx, x, y, w, h, 34, '#fff', 34);
  box(ctx, x + 24, y + h - 42, w - 48, 26 + open * 8, 13, '#2A303A');
  lgMark(ctx, x + w * 0.44, y + h * 0.38, 20);
}
function check(ctx, x, y, r, k) {
  pop(ctx, k, x, y, () => {
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.35); ctx.lineTo(x + r * 0.48, y - r * 0.32); ctx.stroke();
  });
}

// ---------------------------------------------------------------- tip illustrations (panel 72..1008 x 600..1190)
const ART = [
  // 1 remote: temperature climbs 18 -> 25 into the green band
  (ctx, t) => {
    box(ctx, 250, 625, 420, 540, 60, '#fff', 34);
    box(ctx, 290, 665, 340, 250, 28, '#1B222C');
    const v = Math.round(lerp(18, 25, E.inOutCubic(prog(t, 0.5, 2.4))));
    text(ctx, `${v}°C`, 460, 845, font(132, 900, D), v >= 24 ? '#7CF29A' : '#fff', 'center');
    for (const [i, c] of [BLUE, RED, BLUE].entries()) box(ctx, 300 + i * 115, 955, 90, 62, 31, c);
    lgMark(ctx, 418, 1095, 28);
    box(ctx, 800, 650, 56, 480, 28, '#fff', 20);
    const lv = prog(v, 16, 30);
    box(ctx, 812, 1118 - lv * 456, 32, lv * 456, 16, v >= 24 ? '#2FBF5B' : BLUE);
    pop(ctx, sp(t, 2.5), 828, 720, () => { box(ctx, 700, 690, 250, 74, 37, '#2FBF5B', 16); text(ctx, 'JIMAT ✓', 825, 741, font(40, 900, D), '#fff', 'center'); });
  },
  // 2 standing fan pushing cool air across the room
  (ctx, t) => {
    indoorUnit(ctx, 520, 630, 440, 1);
    for (let i = 0; i < 3; i++) air(ctx, 600 + i * 110, 790, 240, 2.1, t, i);
    box(ctx, 290, 930, 26, 230, 13, '#39404B'); box(ctx, 200, 1140, 210, 34, 17, '#39404B');
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(303, 850, 180, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(303, 850); ctx.rotate(t * 11);
    ctx.fillStyle = '#7FB9EE';
    for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.ellipse(72, 34, 92, 48, 0.55, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#39404B'; ctx.lineWidth = 6;
    for (const r of [180, 130, 80]) { ctx.beginPath(); ctx.arc(303, 850, r, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; ctx.beginPath(); ctx.moveTo(303, 850); ctx.lineTo(303 + 180 * Math.cos(a), 850 + 180 * Math.sin(a)); ctx.stroke(); }
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.arc(303, 850, 40, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) air(ctx, 505, 790 + i * 80, 440, (i - 1) * 0.12, t, i + 3, prog(t, 0.5, 1.2));
  },
  // 3 remote with a finger pressing Active Energy Control
  (ctx, t) => {
    box(ctx, 290, 625, 500, 550, 60, '#fff', 34);
    const press = prog(t, 1.3, 1.45) - prog(t, 1.55, 1.75), on = t > 1.45;
    box(ctx, 335, 670, 410, 320, 28, on ? '#DDF7E4' : '#C9D2DA');
    ['Active', 'Energy', 'Control'].forEach((s, i) => text(ctx, s, 540, 750 + i * 78, font(68, 900, D), on ? '#14763A' : '#56606B', 'center'));
    pop(ctx, sp(t, 1.45), 720, 690, () => { ctx.fillStyle = '#2FBF5B'; ctx.beginPath(); ctx.ellipse(720, 690, 52, 30, -0.7, 0, TAU); ctx.fill(); });
    box(ctx, 440, 1025, 200, 90 - press * 12, 45, on ? '#2FBF5B' : BLUE, 12);
    text(ctx, 'ON', 540, 1085 - press * 6, font(46, 900, D), '#fff', 'center');
    const fx = lerp(900, 590, E.outCubic(prog(t, 0.6, 1.3))), fy = 1095 + (1 - press) * 26;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.6); box(ctx, -42, -20, 84, 300, 42, '#F0B48E', 20); box(ctx, -26, -8, 52, 54, 26, '#F8D0B4'); ctx.restore();
  },
  // 4 filter pulled out of the unit, wiped clean
  (ctx, t) => {
    indoorUnit(ctx, 190, 630, 700, 1);
    const out = E.outCubic(prog(t, 0.4, 1.4)), y = lerp(720, 860, out), clean = E.inOutCubic(prog(t, 1.8, 3.6));
    box(ctx, 270, y, 540, 300, 18, '#E8EEF3', 28);
    ctx.save(); rrect(ctx, 270, y, 540, 300, 18); ctx.clip();
    ctx.strokeStyle = '#8D9AA8'; ctx.lineWidth = 4;
    for (let x = 270; x < 830; x += 30) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 300); ctx.stroke(); }
    for (let j = 0; j < 300; j += 30) { ctx.beginPath(); ctx.moveTo(270, y + j); ctx.lineTo(810, y + j); ctx.stroke(); }
    for (let i = 0; i < 260; i++) {
      const dx = 270 + hash01(i, 7) * 540;
      if (dx < 270 + clean * 560) continue;
      ctx.fillStyle = 'rgba(124,104,80,.75)'; ctx.beginPath(); ctx.arc(dx, y + hash01(i, 8) * 300, 5 + hash01(i, 9) * 12, 0, TAU); ctx.fill();
    }
    ctx.restore();
    if (clean > 0 && clean < 1) box(ctx, 250 + clean * 560, y - 20, 44, 340, 22, BLUE, 16);
    for (let i = 0; i < 5; i++) pop(ctx, sp(t, 3.6 + i * 0.12), 320 + i * 110, y + 60 + (i % 2) * 170, () => text(ctx, '✦', 320 + i * 110, y + 80 + (i % 2) * 170, font(70, 900, D), BLUE, 'center'));
  },
  // 5 door and window swing shut; heat bounces off
  (ctx, t) => {
    const shut = E.outBounce(prog(t, 0.6, 1.9));
    box(ctx, 130, 640, 340, 520, 10, '#6B4A2E');
    box(ctx, 145, 655, 310, 505, 6, '#FFB35A');
    const dw = lerp(90, 310, shut);
    box(ctx, 145, 655, dw, 505, 6, '#B9824F'); box(ctx, 145 + dw - 55, 900, 36, 16, 8, '#D9DEE3');
    box(ctx, 580, 680, 380, 370, 14, '#39404B');
    box(ctx, 598, 698, 344, 334, 6, '#FFB35A');
    const ww = lerp(40, 172, shut);
    for (const x of [598, 942 - ww]) { box(ctx, x, 698, ww, 334, 4, '#CDEBFF'); ctx.strokeStyle = '#39404B'; ctx.lineWidth = 10; ctx.strokeRect(x, 698, ww, 334); }
    const k = prog(t, 1.9, 2.4);
    if (k > 0) {
      ctx.globalAlpha = k;
      for (let i = 0; i < 3; i++) air(ctx, 690 + i * 90, 1190, 120, -Math.PI / 2, t, i, k, '#F5762A');
      ctx.globalAlpha = 1;
      for (let i = 0; i < 2; i++) air(ctx, 490, 800 + i * 160, 80, 0, t, i, k);
    }
    pop(ctx, sp(t, 2.3), 525, 660, () => check(ctx, 525, 660, 56, 1));
  },
  // 6 timer dial sweeping, then moon for sleep mode
  (ctx, t) => {
    const night = prog(t, 1.6, 2.4);
    box(ctx, 120, 620, 840, 560, 48, M.mix('#FFFFFF', NAVY, night), 34);
    ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.strokeStyle = night > 0.5 ? '#29467C' : '#E3ECF5'; ctx.beginPath(); ctx.arc(350, 830, 150, 0, TAU); ctx.stroke();
    const k = E.inOutCubic(prog(t, 0.3, 2.2));
    ctx.strokeStyle = YEL; ctx.beginPath(); ctx.arc(350, 830, 150, -Math.PI / 2, -Math.PI / 2 + TAU * 0.75 * k); ctx.stroke();
    ctx.strokeStyle = night > 0.5 ? '#fff' : INK; ctx.lineWidth = 16;
    const a = -Math.PI / 2 + TAU * 0.75 * k;
    ctx.beginPath(); ctx.moveTo(350, 830); ctx.lineTo(350 + 105 * Math.cos(a), 830 + 105 * Math.sin(a)); ctx.stroke();
    pop(ctx, sp(t, 1.7), 700, 820, () => {
      ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(690, 820, 120, 0, TAU); ctx.fill();
      ctx.fillStyle = M.mix('#FFFFFF', NAVY, night); ctx.beginPath(); ctx.arc(745, 780, 108, 0, TAU); ctx.fill();
    });
    for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = night * (1 - p); text(ctx, 'z', 760 + p * 110, 800 - p * 130, font(50 + p * 50, 900, D), '#fff'); }
    ctx.globalAlpha = 1;
    [['TIMER', 170, 0.6], ['SLEEP MODE', 550, 1.8]].forEach(([s, x, at]) => pop(ctx, sp(t, at), x + 180, 1080, () => {
      box(ctx, x, 1030, 360, 100, 26, '#2A303A', 14); text(ctx, s, x + 180, 1097, font(46, 900, D), '#fff', 'center');
    }));
  },
  // 7 outdoor unit: the obstruction is swept away and air flows freely
  (ctx, t) => {
    box(ctx, 190, 720, 560, 420, 34, '#fff', 34);
    ctx.fillStyle = '#2A303A'; ctx.beginPath(); ctx.arc(400, 930, 165, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(400, 930); ctx.rotate(t * lerp(3, 12, prog(t, 1.4, 2.4)));
    ctx.fillStyle = '#6E7885';
    for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.ellipse(70, 30, 85, 46, 0.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 5;
    for (let r = 50; r <= 165; r += 38) { ctx.beginPath(); ctx.arc(400, 930, r, 0, TAU); ctx.stroke(); }
    lgMark(ctx, 625, 800, 24);
    box(ctx, 230, 1140, 90, 34, 8, '#39404B'); box(ctx, 620, 1140, 90, 34, 8, '#39404B');
    for (let i = 0; i < 4; i++) air(ctx, 760, 830 + i * 72, 230, 0, t, i, prog(t, 1.4, 2.2));
    const away = E.inBack(prog(t, 1.0, 1.7));
    ctx.save(); ctx.translate(820 + away * 600, 990 - away * 200); ctx.rotate(away * 1.4);
    box(ctx, -110, -130, 220, 280, 16, '#C69256', 20); box(ctx, -110, -20, 220, 40, 0, '#A8743D');
    ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-70, -90); ctx.lineTo(70, 90); ctx.moveTo(70, -90); ctx.lineTo(-70, 90); ctx.stroke();
    ctx.restore();
    pop(ctx, sp(t, 2.3), 860, 660, () => check(ctx, 860, 680, 56, 1));
  },
];

// ---------------------------------------------------------------- scenes (t is local to the scene)
function hook(ctx, t, IMG) {
  background(ctx, t);
  // family + unit, cut from the poster, with a slow push-in
  const z = 1 + t * 0.018;
  pop(ctx, sp(t, 0, SPRING.snappy), W / 2, 1010, () => {
    ctx.save(); rrect(ctx, 40, 730, 1000, 607, 46); ctx.clip();
    ctx.translate(540, 1050); ctx.scale(z, z); ctx.translate(-540, -1050);
    M.crop(ctx, IMG.poster, [475, 0, 750, 455], 40, 730, 1000, 607);
    ctx.restore();
    for (let i = 0; i < 4; i++) air(ctx, 380 + i * 110, 850, 160, Math.PI / 2 + (i - 1.5) * 0.25, t, i, 0.55);
  });
  kinetic(ctx, '7 TIPS', 505, 420, 250, YEL, t, 0.1, { outline: RED });
  kinetic(ctx, 'JIMAT ELEKTRIK', 505, 535, 110, RED, t, 0.45);
  kinetic(ctx, 'AIRCOND LG ★★★★', 505, 650, 96, NAVY, t, 0.8);
  pop(ctx, sp(t, 2.6), 505, 1450, () => {
    box(ctx, 80, 1400, 850, 110, 55, YEL, 20);
    text(ctx, 'Guna dengan betul, tetap jimat!', 505, 1472, font(46, 900, D), INK, 'center');
  });
}

function tip(ctx, t, i) {
  const { title, note } = TIPS[i];
  background(ctx, t + i);
  const k = sp(t, 0.05, SPRING.snappy);
  ctx.save(); ctx.translate((1 - k) * -W, 0);
  box(ctx, 60, 300, 890, 250, 44, BLUE, 30);
  ctx.restore();
  pop(ctx, sp(t, 0.2), 130, 292, () => {
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(130, 292, 80, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.stroke();
    text(ctx, String(i + 1), 130, 328, font(100, 900, D), '#fff', 'center');
  });
  title.forEach((s, j) => kinetic(ctx, s, 505, 440 + j * 82, 78, j ? YEL : '#fff', t, 0.25 + j * 0.25, { outline: BLUE, max: 800 }));
  pop(ctx, sp(t, 0.35, SPRING.snappy), 540, 895, () => {
    box(ctx, 60, 590, 960, 620, 52, SKY, 30);
    ctx.save(); rrect(ctx, 60, 590, 960, 620, 52); ctx.clip(); ART[i](ctx, t); ctx.restore();
  });
  pop(ctx, sp(t, 1.5), 505, 1360, () => {
    box(ctx, 70, 1265, 870, 200, 40, '#fff', 24);
    note.forEach((s, j) => text(ctx, s, 505, 1345 + j * 78, font(56, 700, U), INK, 'center'));
  });
}

function benefits(ctx, t) {
  background(ctx, t);
  kinetic(ctx, 'GUNA DENGAN', 505, 390, 110, NAVY, t, 0.05);
  kinetic(ctx, 'CARA BETUL', 505, 515, 130, RED, t, 0.3);
  BENEFITS.forEach((s, i) => {
    const y = 610 + i * 195, k = sp(t, SAID[i], SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.translate((1 - k) * W, 0);
    box(ctx, 60, y, 950, 165, 40, '#fff', 24);
    check(ctx, 150, y + 82, 50, sp(t, SAID[i] + 0.25));
    text(ctx, s, 230, y + 103, font(fitSize(ctx, s, 900, D, 730, 62), 900, D), INK);
    ctx.restore();
  });
}

function cta(ctx, t) {
  background(ctx, t);
  for (let i = 0; i < 90; i++) {           // confetti
    const p = t - hash01(i, 11) * 0.4;
    if (p <= 0) continue;
    ctx.save();
    ctx.translate(540 + (hash01(i, 12) - 0.5) * 1300 * E.outCubic(clamp(p)), 800 - 600 * hash01(i, 13) * E.outCubic(clamp(p)) + 260 * p * p);
    ctx.rotate(p * 5 + i); ctx.fillStyle = [RED, YEL, BLUE][i % 3]; ctx.fillRect(-12, -7, 24, 14); ctx.restore();
  }
  pop(ctx, sp(t, 0.05), 505, 650, () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(505, 650, 450, 320, -0.06, 0, TAU); ctx.fill(); });
  kinetic(ctx, 'AMALKAN', 505, 560, 120, '#fff', t, 0.2, { outline: RED, max: 760 });
  kinetic(ctx, 'SECARA', 505, 680, 100, '#fff', t, 0.4, { outline: RED });
  kinetic(ctx, 'KONSISTEN!', 505, 830, 140, YEL, t, 0.6, { outline: RED, max: 800 });
  [['SIMPAN VIDEO INI', 1100, BLUE, 2], ['FOLLOW UNTUK TIPS LAGI', 1260, INK, 3.35]].forEach(([s, y, c, at]) => pop(ctx, sp(t, at), 505, y + 60, () => {
    box(ctx, 90, y, 830, 125, 62, c, 22);
    text(ctx, s, 505, y + 82, font(fitSize(ctx, s, 900, D, 750, 56), 900, D), '#fff', 'center');
  }));
  lgMark(ctx, 420, 1440, 40);
}

function scene(ctx, i, t, IMG) {
  if (i === 0) hook(ctx, t, IMG);
  else if (i <= 7) tip(ctx, t, i - 1);
  else if (i === 8) benefits(ctx, t);
  else cta(ctx, t);
}

function draw(ctx, u, t, IMG) {
  let i = 0;
  while (i < CUE.length - 2 && t >= CUE[i + 1]) i++;
  const local = t - CUE[i];
  scene(ctx, i, local, IMG);
  // progress through the seven tips
  if (i >= 1 && i <= 7) for (let k = 0; k < 7; k++) box(ctx, 92 + k * 122, 200, 108, 18, 9, k < i ? RED : 'rgba(11,92,196,.25)');
  // wipe over each cut: two slanted bands crossing the frame
  for (let c = 1; c < CUE.length - 1; c++) {
    const p = prog(t, CUE[c] - 0.22, CUE[c] + 0.22);
    if (p <= 0 || p >= 1) continue;
    [[RED, 0], [YEL, 0.09]].forEach(([col, lag]) => {
      const x = lerp(-1500, 1500, E.inOutCubic(clamp(p * 1.1 - lag * (p - 0.5))));
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(x - 150 - lag * 900, 0); ctx.lineTo(x + 1150 - lag * 900, 0); ctx.lineTo(x + 950 - lag * 900, H); ctx.lineTo(x - 350 - lag * 900, H); ctx.fill();
    });
  }
}

M.film({
  fonts: [`900 100px ${D}`, `700 100px ${U}`],
  images: { poster: 'assets/poster.jpg' },
  draw, samples: 4,
});
