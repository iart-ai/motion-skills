// Paper-collage, stop-motion style ad. seek(t) draws the frame at t seconds on a 1080x1920 canvas.
// Facts, timings and caption words come from film.json.
const W = 1080, H = 1920;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const RED = '#c00c2c', DARK = '#7d0019', INK = '#17141a', CREAM = '#f3e9d6', PAPER = '#fffdf8', YELLOW = '#ffc933',
  MUSTARD = '#eeac2c', TEAL = '#117a78', NAVY = '#1c2a4e', GREEN = '#2c7d4f', CORAL = '#ee6a52', SKY = '#bfe3ee';
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const spring = x => x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(12 * x);
const step = (x, fps = 15) => Math.floor(x * fps + 1e-6) / fps;           // stop-motion cadence
const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = (seed) => rand(seed)();
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const IMG = {};

// ------------------------------------------------------------------ paper
let grain;
function makeGrain() {
  grain = canvas(512, 512);
  const c = grain.getContext('2d'), d = c.createImageData(512, 512), r = rand(5);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 26; }
  c.putImageData(d, 0, 0);
}
const grainOn = (c, w, h) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w, h); c.restore(); };

// polygon with torn (jagged) sides; sides = any of 't','r','b','l'
function tornPath(c, x, y, w, h, seed, sides = 'tb', amp = 9) {
  const r = rand(seed), pts = [];
  const edge = (x0, y0, x1, y1, torn) => {
    const len = Math.hypot(x1 - x0, y1 - y0), n = torn ? Math.max(2, Math.round(len / 16)) : 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i < n; i++) { const k = i / n, j = torn && i ? (r() - .5) * 2 * amp : 0; pts.push([x0 + (x1 - x0) * k + nx * j, y0 + (y1 - y0) * k + ny * j]); }
  };
  edge(x, y, x + w, y, sides.includes('t')); edge(x + w, y, x + w, y + h, sides.includes('r'));
  edge(x + w, y + h, x, y + h, sides.includes('b')); edge(x, y + h, x, y, sides.includes('l'));
  c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath();
}

// a torn paper scrap with white fibre edge and drop shadow; returns a sprite centred on itself
const PAD = 40;
function paper(w, h, color, seed = 1, sides = 'tb') {
  const c = canvas(w + PAD * 2, h + PAD * 2), x = c.getContext('2d');
  x.save(); x.shadowColor = 'rgba(20,8,4,.32)'; x.shadowBlur = 16; x.shadowOffsetX = 7; x.shadowOffsetY = 12;
  tornPath(x, PAD - 5, PAD - 5, w + 10, h + 10, seed + 9, sides, 10); x.fillStyle = PAPER; x.fill(); x.restore();
  tornPath(x, PAD, PAD, w, h, seed, sides, 8); x.fillStyle = color; x.fill();
  grainOn(x, c.width, c.height);
  return c;
}

// cut-out sticker: white border following the alpha + drop shadow
function sticker(img, height, border = 11) {
  const s = height / img.height, w = img.width * s, h = height, P = border + 34;
  const art = canvas(w + P * 2, h + P * 2), a = art.getContext('2d');
  a.imageSmoothingQuality = 'high';
  for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2; a.drawImage(img, P + Math.cos(t) * border, P + Math.sin(t) * border, w, h); }
  a.globalCompositeOperation = 'source-in'; a.fillStyle = PAPER; a.fillRect(0, 0, art.width, art.height);
  a.globalCompositeOperation = 'source-over'; a.drawImage(img, P, P, w, h);
  const c = canvas(art.width, art.height), x = c.getContext('2d');
  x.shadowColor = 'rgba(20,8,4,.38)'; x.shadowBlur = 18; x.shadowOffsetX = 9; x.shadowOffsetY = 14; x.drawImage(art, 0, 0);
  return c;
}

function tape(w, seed = 3) {
  const c = canvas(w + 20, 80), x = c.getContext('2d');
  tornPath(x, 10, 16, w, 46, seed, 'lr', 7); x.fillStyle = 'rgba(232,214,160,.78)'; x.fill();
  grainOn(x, c.width, c.height);
  return c;
}

// flat colour field + halftone dots fading from two corners + paper creases
const BG = {};
function background(color, dot = 'rgba(0,0,0,.13)') {
  const key = color + dot;
  if (BG[key]) return BG[key];
  const c = canvas(W, H), x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  x.fillStyle = dot;
  for (const [cx, cy, rad] of [[W + 60, 120, 820], [-80, H - 150, 880]])
    for (let y = 0; y < H; y += 26) for (let px = (y / 26 % 2) * 13; px < W; px += 26) {
      const k = 1 - Math.hypot(px - cx, y - cy) / rad;
      if (k > .03) { x.beginPath(); x.arc(px, y, 12 * k, 0, 7); x.fill(); }
    }
  const r = rand(color.length * 7 + color.charCodeAt(1));
  for (let i = 0; i < 9; i++) {
    const y = r() * H, gr = x.createLinearGradient(0, y - 30, 60, y + 30);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.save(); x.translate(0, y); x.rotate((r() - .5) * .5); x.fillRect(-200, -30, W + 400, 60); x.restore();
  }
  grainOn(x, W, H);
  return BG[key] = c;
}

// ------------------------------------------------------------------ type: Anton for titles, Inter for everything else
const F3 = (size, font = 'Anton') => `${size}px ${font}`;
const meas = canvas(10, 10).getContext('2d');
const width = (s, size, font = 'Anton') => { meas.font = F3(size, font); return meas.measureText(s).width; };
const fit = (s, size, font, max) => Math.min(size, size * max / width(s, size, font));
// a sprite that carries words: it sits straight and still once it has landed, and its box is collected in BOXES
const words = (c, w, h, name) => Object.assign(c, { box: [w, h], name });
let BOXES = [];

// one extruded letter (3D), no rim: headlines sit on their own paper plate
const LETTERS = {};
function letter3d(ch, size, face, side) {
  const key = [ch, size, face, side].join();
  if (LETTERS[key]) return LETTERS[key];
  const depth = Math.round(size * .07), c = canvas(width(ch, size) + size * .5, size * 1.6), x = c.getContext('2d');
  x.font = F3(size); x.textAlign = 'center'; x.textBaseline = 'middle';
  const cx = c.width / 2, cy = c.height / 2;
  x.fillStyle = side;
  for (let d = depth; d > 0; d--) x.fillText(ch, cx + d * .5, cy + d);
  x.fillStyle = face; x.fillText(ch, cx, cy);
  return LETTERS[key] = c;
}

// ------------------------------------------------------------------ timeline
let F, T, S, DUR, SCENES, cues;
const cue = (kind, t) => cues[kind].push(+t.toFixed(3));
let cur; // scene being built
const layer = (fn, z = 0) => cur.items.push({ fn, z, i: cur.items.length });
const boil = (seed, t) => { const k = Math.floor(t * 8) * 131 + seed * 977; return { r: (R(k) - .5) * .014, x: (R(k + 1) - .5) * 3, y: (R(k + 2) - .5) * 3 }; };

// place a sprite; it enters at t0 (from an edge, a pop or a slap). Pictures "boil" like stop motion, words stay still.
function put(sprite, cx, cy, t0, o = {}) {
  const { from = 'pop', rot = 0, t1 = 1e9, z = 0, sfx = 'pops', float = 0, scale = 1, seed = Math.round(cx * 3 + cy) } = o;
  if (sfx && t0 > cur.a - .01) cue(sfx, t0 + .08);
  layer(t => {
    if (t < t0 || t >= t1) return;
    const p = step(t - t0), k = spring(p), still = !!sprite.box, b = still ? { r: 0, x: 0, y: 0 } : boil(seed, t);
    let x = cx + b.x, y = cy + b.y, s = scale, r = rot + b.r;
    if (from === 'left') x -= (cx + sprite.width) * (1 - k);
    else if (from === 'right') x += (W - cx + sprite.width) * (1 - k);
    else if (from === 'bottom') y += (H - cy + sprite.height) * (1 - k);
    else if (from === 'top') y -= (cy + sprite.height) * (1 - k);
    else if (from === 'slap') { s *= 1 + .5 * Math.max(0, 1 - p / .14); }
    else s *= Math.max(.01, k);
    if (!still) y += Math.sin(t * 2.4 + seed) * float;
    if (still && p > .6) BOXES.push({ name: sprite.name, x0: cx - sprite.box[0] / 2, y0: cy - sprite.box[1] / 2, x1: cx + sprite.box[0] / 2, y1: cy + sprite.box[1] / 2 });
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(sprite, -sprite.width / 2, -sprite.height / 2); g.restore();
  }, z);
}

// 3D headline on a torn paper plate: letters drop in one by one, bounce, then hold still
function headline(str, cy, size, t0, o = {}) {
  const { face = RED, side = '#4a0010', bg = PAPER, z = 5, t1 = 1e9, cx = 540, max = 900, sfx = true, gap = .03 } = o;
  const track = () => size * .035, total = () => width(str, size) + track() * (str.length - 1);
  while (total() > max) size -= 2;
  if (sfx) cue('bounces', t0 + .12);
  let x = -total() / 2;
  const L = [...str].map((ch, i) => { const w = width(ch, size), l = { ch, x: x + w / 2, i }; x += w + track(); return l; });
  const pw = total() + 72, ph = size * 1.34, plate = paper(pw, ph, bg, str.length + 3, 'lr');
  layer(t => {
    if (t < t0 || t >= t1) return;
    const k = spring(step(t - t0, 30) * 1.4);
    g.save(); g.translate(cx, cy);
    g.save(); g.scale(k, 1); g.drawImage(plate, -plate.width / 2, -plate.height / 2); g.restore();
    for (const l of L) {
      const p = t - t0 - l.i * gap;
      if (l.ch === ' ' || p <= 0) continue;
      const spr = letter3d(l.ch, size, face, side), squash = Math.exp(-p * 8) * Math.sin(p * 24) * .16;
      g.save(); g.globalAlpha = clamp(p * 9); g.translate(l.x, -(1 - spring(p)) * 60); g.scale(1 + squash, 1 - squash);
      g.drawImage(spr, -spr.width / 2, -spr.height / 2);
      g.restore();
    }
    g.restore();
    if (t - t0 > .9) BOXES.push({ name: str, x0: cx - pw / 2, y0: cy - ph / 2, x1: cx + pw / 2, y1: cy + ph / 2 });
  }, z);
}

// one line on a torn strip
function label(str, size, { bg = PAPER, fg = INK, font = 'Anton', seed = 2, pad = 34, max = 960 } = {}) {
  size = fit(str, size, font, max - pad * 2);
  const w = width(str, size, font) + pad * 2, h = size * 1.45, c = paper(w, h, bg, seed + str.length, 'lr'), x = c.getContext('2d');
  x.font = F3(size, font); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg;
  x.fillText(str, c.width / 2, c.height / 2 + size * .03);
  return words(c, w, h, str);
}
// lines of text: [text, size, colour, font]
function textLines(x, lines, left, top, w, align) {
  x.textAlign = align; x.textBaseline = 'middle';
  let y = top;
  for (const [s, size, fg = INK, font = 'Anton'] of lines) {
    x.font = F3(fit(s, size, font, w), font); x.fillStyle = fg;
    x.fillText(s, align === 'left' ? left : left + w / 2, y + size * .62); y += size * 1.24;
  }
}
const heightOf = lines => lines.reduce((n, [, size]) => n + size * 1.24, 0);
// torn card with several centred lines
function card(lines, { bg = PAPER, w = 0, seed = 4, pad = 24 } = {}) {
  w = w || Math.max(...lines.map(([s, size, , font]) => width(s, size, font))) + pad * 2;
  const h = heightOf(lines) + pad * 1.4, c = paper(w, h, bg, seed, 'tb');
  textLines(c.getContext('2d'), lines, PAD + 14, PAD + pad * .7, w - 28, 'center');
  return words(c, w, h, lines[0][0]);
}
// left-aligned text with no paper of its own, for use on a panel
function block(lines, w) {
  const h = heightOf(lines), c = canvas(w, h);
  textLines(c.getContext('2d'), lines, 0, 0, w, 'left');
  return words(c, w, h, lines[0][0]);
}
// checklist strip
function strip(str, i) {
  const c = paper(920, 104, i % 2 ? '#ffefbe' : PAPER, i + 30, 'lr'), x = c.getContext('2d');
  textLines(x, [[str, 62, INK]], PAD + 140, PAD + 14, 750, 'left');
  return words(c, 920, 104, str);
}

// hand-drawn marker stroke that draws itself
function doodle(points, t0, { color = INK, width: lw = 10, dur = .35, z = 6, arrow = false } = {}) {
  layer(t => {
    const k = step(t - t0, 20) / dur;
    if (k <= 0) return;
    const lens = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let left = lens.reduce((a, b) => a + b, 0) * Math.min(1, k), end = points[0], dir = [1, 0];
    g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(...points[0]);
    for (let i = 0; i < lens.length && left > 0; i++) {
      const q = Math.min(1, left / lens[i]), [x0, y0] = points[i], [x1, y1] = points[i + 1];
      end = [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]; dir = [(x1 - x0) / lens[i], (y1 - y0) / lens[i]];
      g.lineTo(...end); left -= lens[i];
    }
    g.stroke();
    if (arrow && k >= 1) {
      const a = Math.atan2(dir[1], dir[0]);
      g.beginPath(); g.moveTo(end[0] + Math.cos(a + 2.6) * 30, end[1] + Math.sin(a + 2.6) * 30); g.lineTo(...end); g.lineTo(end[0] + Math.cos(a - 2.6) * 30, end[1] + Math.sin(a - 2.6) * 30); g.stroke();
    }
  }, z);
}
const ellipse = (cx, cy, rx, ry, n = 30) => [...Array(n + 3)].map((_, i) => { const a = i / n * Math.PI * 2 - 2.6, j = 1 + .04 * Math.sin(i * 2.7); return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; });

// ------------------------------------------------------------------ cut-paper shapes
function shape(w, h, draw, border = 9) {
  const art = canvas(w, h); draw(art.getContext('2d'));
  return sticker(art, h, border);
}
const poly = (c, color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const disc = (c, color, x, y, r, ry = r) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
const snowflake = () => shape(120, 120, c => { c.translate(60, 60); c.strokeStyle = '#dff4ff'; c.lineWidth = 11; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -50); c.moveTo(0, -30); c.lineTo(13, -43); c.moveTo(0, -30); c.lineTo(-13, -43); c.stroke(); } }, 5);
const spark = (color = YELLOW) => shape(110, 110, c => poly(c, color, [[55, 0], [68, 42], [110, 55], [68, 68], [55, 110], [42, 68], [0, 55], [42, 42]]), 6);
const tomato = () => shape(150, 140, c => { disc(c, '#e2352c', 75, 80, 66, 56); poly(c, '#3f8f3a', [[75, 40], [45, 22], [68, 26], [75, 4], [84, 26], [108, 20]]); });
const lettuce = () => shape(190, 150, c => { for (const [x, y, r, col] of [[55, 80, 50, '#4f9636'], [130, 78, 54, '#4f9636'], [95, 55, 50, '#7cbc43'], [70, 100, 44, '#7cbc43'], [125, 100, 40, '#7cbc43']]) disc(c, col, x, y, r); });
const note = () => shape(250, 130, c => { poly(c, '#3aa06a', [[0, 0], [250, 0], [250, 130], [0, 130]]); c.strokeStyle = '#d9f2e2'; c.lineWidth = 5; c.strokeRect(12, 12, 226, 106); disc(c, '#d9f2e2', 125, 65, 40); c.fillStyle = '#1d6b43'; c.font = '46px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RM', 125, 68); }, 7);
const person = color => shape(100, 170, c => { disc(c, '#f0b98a', 50, 36, 30); poly(c, INK, [[20, 34], [26, 8], [54, 2], [78, 14], [80, 34], [60, 20], [38, 24]]); poly(c, color, [[16, 170], [20, 92], [34, 72], [66, 72], [80, 92], [84, 170]]); }, 7);
const pin = () => shape(150, 200, c => { poly(c, RED, [[75, 200], [18, 105], [132, 105]]); disc(c, RED, 75, 75, 72); disc(c, PAPER, 75, 72, 28); }, 10);
const tick = () => shape(90, 90, c => { disc(c, GREEN, 45, 45, 45); c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(22, 47); c.lineTo(39, 63); c.lineTo(68, 30); c.stroke(); }, 6);

// a few bits drifting in the side margins, always behind the words
function confetti(seed, sprites, n = 8, fall = 50) {
  const r = rand(seed), P = [...Array(n)].map((_, i) => ({ x: i % 2 ? 10 + r() * 55 : W - 10 - r() * 55, y: r() * H, s: .28 + r() * .22, v: (.5 + r()) * fall, spin: (r() - .5) * 2, spr: sprites[i % sprites.length], ph: r() * 6 }));
  const a = cur.a;
  layer(t => {
    const q = step(t - a, 15);
    for (const p of P) {
      g.save(); g.translate(p.x + Math.sin(q * 1.6 + p.ph) * 14, (p.y + q * p.v) % H); g.rotate(p.ph + q * p.spin); g.scale(p.s, p.s); g.drawImage(p.spr, -p.spr.width / 2, -p.spr.height / 2); g.restore();
    }
  }, .5);
}

let MASCOT = {};
function mascot(pose, cx, bottom, height, t0, o = {}) {
  const key = pose + height, spr = MASCOT[key] || (MASCOT[key] = sticker(IMG[pose], height, 12));
  put(spr, cx, bottom - height / 2, t0, { from: 'bottom', z: 7, sfx: null, float: 6, seed: cx + height, ...o });
}
let FR = {};
function fridge(model, height, border = 9) { const k = model + height; return FR[k] || (FR[k] = sticker(IMG[model], height, border)); }
const logo = h => words(sticker(IMG.logo, h, 12), h * IMG.logo.width / IMG.logo.height, h, 'LG Subscribe');

// ------------------------------------------------------------------ scenes
function scene(id, bg, dot, build) {
  const a = S[id].a, b = S[id].b;
  cur = { id, a, b, bg: background(bg, dot), items: [] };
  SCENES.push(cur);
  build(a, b);
}
function tipHead(n, title, a) {
  put(label(`TIPS ${n} / 5`, 54, { bg: INK, fg: YELLOW }), 540, 165, a + .05, { from: 'slap', sfx: 'stamps', z: 6 });
  headline(title, 315, 112, a + .12, { face: RED });
}

function buildScenes() {
  SCENES = [];
  const flake = snowflake(), star = spark(), white = spark('#ffffff');

  // ---- masalah ----
  scene('hook', '#a90a28', 'rgba(0,0,0,.2)', (a) => {
    put(label('MASALAH!', 70, { bg: INK, fg: YELLOW }), 540, 165, -.5, { sfx: null, z: 6 });
    headline('PETI SEJUK', 320, 150, a - .25, { sfx: false });
    headline('ASYIK PENUH?', 530, 140, a + .1, { face: INK, side: '#8a7f70' });
    put(fridge('GXJB18JBQRC_open', 720), 310, 1055, -.6, { sfx: null, z: 1 });
    cue('stamps', .05);
    put(tomato(), 100, 740, T(.5), { rot: -.4, z: 3, float: 9 });
    put(lettuce(), 100, 1380, T(.64), { rot: .2, z: 3, float: 9 });
    put(card([['SAYUR CEPAT', 62], ['LAYU?', 112, RED]], { w: 440 }), 800, 830, T(1.52), { from: 'right', z: 4, t1: T(2.85) });
    put(card([['SALAH SAIZ?', 62], ['DUIT', 112, RED], ['MELAYANG!', 82, RED]], { w: 440 }), 800, 830, T(2.88), { from: 'slap', sfx: 'stamps', z: 4 });
    const rm = note();
    for (let i = 0; i < 7; i++) {
      const t0 = T(3.7) + i * .09, x0 = 700 + R(i) * 200, dx = (R(i + 20) - .5) * 600;
      layer(t => {
        const p = step(t - t0); if (p <= 0) return;
        g.translate(x0 + dx * p, 1120 - 1300 * p + 500 * p * p); g.rotate(Math.sin(p * 9 + i) * .7); g.scale(.6, .6); g.drawImage(rm, -rm.width / 2, -rm.height / 2);
      }, 3.5);
    }
    cue('coins', T(3.9));
    mascot('wow', 810, 1475, 440, a - .4);
    confetti(11, [star, flake]);
  });

  // ---- solusi: 5 cara ----
  scene('cara', CREAM, 'rgba(192,12,44,.16)', (a) => {
    put(label('SOLUSI!', 70, { bg: GREEN, fg: '#fff' }), 540, 165, a + .08, { from: 'slap', sfx: 'stamps' });
    headline('5 CARA', 400, 240, T(5.6));
    headline('PILIH PETI SEJUK', 655, 112, T(6.2), { face: NAVY, side: '#0c1330' });
    put(label('ikut family anda', 54, { bg: YELLOW, font: 'Black' }), 540, 805, T(7.0), { from: 'left' });
    ['Ahli keluarga', 'Ruang dapur', 'Jenis pintu', 'Inverter', 'Ciri'].forEach((s, i) => {
      const y = 950 + i * 108;
      put(paper(500, 90, PAPER, i + 60, 'lr'), 320, y, a + .5 + i * .14, { from: 'left', sfx: 'snaps' });
      put(block([[`${i + 1}.  ${s}`, 46, INK, 'Black']], 420), 330, y, a + .6 + i * .14, { from: 'left', z: 1, sfx: null });
    });
    mascot('tips', 825, 1475, 540, a + .15);
    confetti(12, [star, flake]);
  });

  // ---- 1: ahli keluarga ----
  scene('keluarga', MUSTARD, 'rgba(140,40,0,.18)', (a) => {
    tipHead(1, 'KIRA AHLI KELUARGA', a);
    const colors = [RED, NAVY, TEAL, CORAL, GREEN];
    const row = (y, t0, name, bg, n, gapx, t1, big) => {
      put(paper(980, 320, PAPER, n + 20, 'trbl'), 540, y, a + .2 + n * .04, { from: n % 2 ? 'right' : 'left', sfx: 'snaps' });
      put(label(name, 58, { bg, fg: '#fff' }), 335, y - 95, a + .4 + n * .04, { z: 3 });
      for (let i = 0; i < n; i++) put(person(colors[(i + n) % 5]), 135 + i * gapx, y + 50, t0 + .1 + i * .1, { z: 2 });
      put(card([[big, 118, RED], ['LITER', 52]], { bg: YELLOW, w: 300 }), 835, y, t1, { from: 'slap', sfx: 'dings', z: 3 });
      doodle([[585, y + 50], [660, y + 30]], t1 - .15, { arrow: true, color: INK, width: 14 });
    };
    row(625, T(10.56), '3 – 4 ORANG', NAVY, 4, 120, T(12.0), '±500');
    row(975, T(13.16), '5 ORANG KE ATAS', TEAL, 5, 100, T(14.32), '600+');
    put(card([['Anggaran panduan sahaja', 36, INK, 'Black']]), 370, 1300, a + .8, { sfx: null });
    mascot('think', 875, 1485, 300, a + .2);
    confetti(13, [white]);
  });

  // ---- 2: ukur ruang ----
  scene('ruang', TEAL, 'rgba(0,30,40,.25)', (a) => {
    tipHead(2, 'UKUR RUANG DAPUR', a);
    put(paper(940, 800, CREAM, 31, 'trbl'), 540, 850, a + .1, { from: 'bottom', sfx: 'whooshes' });
    put(fridge('GC-B24FFCPB', 560), 540, 895, a + .3, { z: 2, from: 'top' });
    const dim = (p0, p1, t0, color) => { doodle([p0, p1], t0, { color, width: 13, arrow: true }); doodle([p1, p0], t0, { color, width: 13, arrow: true }); };
    dim([392, 575], [688, 575], T(17.76), RED);
    put(label('LEBAR', 60, { bg: RED, fg: '#fff' }), 540, 510, T(17.86), { from: 'slap', sfx: 'dings', z: 7 });
    dim([345, 620], [345, 1170], T(18.48), NAVY);
    put(label('TINGGI', 60, { bg: NAVY, fg: '#fff' }), 210, 895, T(18.56), { from: 'slap', sfx: 'dings', z: 7 });
    dim([705, 1170], [790, 1085], T(19.28), GREEN);
    put(label('DALAM', 60, { bg: GREEN, fg: '#fff' }), 850, 1030, T(19.36), { from: 'slap', sfx: 'dings', z: 7 });
    put(card([['Tinggalkan ruang angin', 40, INK, 'Black'], ['ikut buku manual', 40, INK, 'Black']], { bg: YELLOW }), 390, 1350, a + 1.2, { sfx: null, z: 4 });
    mascot('yakin', 885, 1485, 280, a + .2);
    confetti(14, [white, star]);
  });

  // ---- 3: jenis pintu ----
  scene('pintu', NAVY, 'rgba(120,150,255,.14)', (a) => {
    tipHead(3, 'PILIH JENIS PINTU', a);
    [['GN-F452PQAK', 'TOP FREEZER', 'Jimat ruang', 200, RED],
     ['GC-B24FFCPB', 'FRENCH DOOR', 'Rak luas', 540, NAVY],
     ['GC-J257SQNW', 'SIDE BY SIDE', 'Freezer besar', 880, TEAL]].forEach(([m, name, desc, x, ink], i) => {
      const t0 = a + .2 + i * .28;
      put(paper(316, 720, PAPER, 40 + i, 'trbl'), x, 820, t0, { from: i === 1 ? 'bottom' : i ? 'right' : 'left', sfx: 'whooshes' });
      put(fridge(m, 440, 7), x, 730, t0 + .18, { z: 2 });
      put(block([[name, 54, ink]], width(name, 54)), x, 1020, t0 + .35, { z: 3, sfx: null });
      put(block([[desc, 36, INK, 'Black']], width(desc, 36, 'Black')), x, 1100, t0 + .45, { z: 3, sfx: null });
    });
    mascot('dengar', 540, 1495, 290, a + .35);
    confetti(15, [star, flake]);
  });

  // ---- 4: inverter ----
  scene('inverter', GREEN, 'rgba(0,30,10,.22)', (a) => {
    tipHead(4, 'PILIH INVERTER', a);
    put(paper(940, 510, CREAM, 61, 'trbl'), 540, 700, a + .15, { from: 'left', sfx: 'whooshes' });
    put(label('BIL ELEKTRIK', 56, { bg: INK, fg: '#fff' }), 540, 510, a + .4, { z: 2 });
    layer(t => {
      const p = step(t - a - .3); if (p <= 0) return;
      const k = spring(p);
      g.translate(540, 900); g.scale(k, k);
      ['#3aa35a', YELLOW, '#e2352c'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 80; g.beginPath(); g.arc(0, 0, 265, Math.PI * (1 + i / 3) + .01, Math.PI * (1 + (i + 1) / 3) - .01); g.stroke(); });
      g.rotate(Math.PI * (1 + clamp(.86 - .7 * spring((t - T(23.52)) * .8))));
      g.fillStyle = INK; g.beginPath(); g.moveTo(0, -20); g.lineTo(270, 0); g.lineTo(0, 20); g.fill();
      g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill();
    }, 3);
    put(label('RENDAH', 40, { fg: GREEN }), 200, 910, a + .6, { z: 4, sfx: null });
    put(label('TINGGI', 40, { fg: RED }), 880, 910, a + .65, { z: 4, sfx: null });
    headline('INVERTER', 1100, 150, T(23.52), { face: GREEN, side: '#0d3a20' });
    put(card([['Laju ikut keperluan', 48, INK, 'Black'], ['= jimat elektrik', 48, GREEN, 'Black']], { bg: YELLOW, w: 620 }), 390, 1345, T(24.6), { from: 'left' });
    cue('coins', T(24.7));
    mascot('semangat', 885, 1490, 290, T(23.9));
    confetti(16, [white, star]);
  });

  // ---- 5: ciri ----
  scene('ciri', CORAL, 'rgba(120,10,0,.2)', (a) => {
    tipHead(5, 'PILIH CIRI BERGUNA', a);
    put(paper(470, 770, CREAM, 71, 'trbl'), 290, 825, a + .1, { from: 'left', sfx: 'whooshes' });
    put(fridge('GC-G22FFQAB', 700), 290, 825, a + .25, { z: 2 });
    const feature = (title, sub, y, t0, ink, bg) => put(card([[title, 60, ink], [sub, 32, INK, 'Black']], { bg, w: 450, seed: y }), 795, y, t0, { from: 'right', z: 3 });
    feature('DISPENSER', 'Air & ais dari pintu', 560, T(28.16), NAVY, SKY);
    doodle([[560, 560], [510, 560], [262, 745]], T(28.4), { arrow: true, color: NAVY });
    feature('InstaView', 'Ketuk 2x, nampak dalam', 830, T(29.5), RED, PAPER);
    doodle(ellipse(372, 650, 75, 175), T(29.6), { color: YELLOW, width: 13 });
    feature('LG ThinQ', 'Kawal guna telefon', 1100, a + 1.0, DARK, '#ffefbe');
    put(card([['*Ciri berbeza ikut model', 34, INK, 'Black']]), 340, 1300, a + 1.2, { sfx: null });
    mascot('ok', 860, 1490, 290, a + .3);
    confetti(17, [star, flake]);
  });

  // ---- semua model ----
  const M = F.models, ids = Object.keys(M);
  scene('semua', '#b30a2a', 'rgba(0,0,0,.2)', (a) => {
    put(logo(165), 540, 200, a + .08, { from: 'slap', sfx: 'stamps', z: 4 });
    headline('8 MODEL', 440, 200, T(31.7));
    headline('PETI SEJUK', 670, 118, T(32.0), { face: INK, side: '#8a7f70' });
    ids.forEach((m, i) => put(fridge(m, 320, 7), 165 + (i % 4) * 250, 975 + Math.floor(i / 4) * 350, a + .15 + i * .1,
      { from: ['left', 'top', 'top', 'right', 'left', 'bottom', 'bottom', 'right'][i], sfx: 'snaps', z: 2 }));
    confetti(18, [star, white]);
  });

  // ---- harga: the same tidy row for every model ----
  const tag = p => p
    ? card([[`RM${p[0]}`, 108, DARK], ['sebulan', 38, INK, 'Black'], [p[1] ? `${p[1]} bulan pertama` : 'sepanjang kontrak', 28, INK, 'Black']], { bg: YELLOW, w: 270, seed: p[0] })
    : card([['TANYA', 76, '#fff'], ['HARGA', 76, YELLOW], ['di showroom', 30, '#fff', 'Black']], { bg: NAVY, w: 270, seed: 5 });
  const after = p => !p ? ['Semak harga terkini', ''] : p[1] ? [`Kemudian RM${p[2]}/bulan`, `Kontrak ${p[3]} tahun`] : [`Harga biasa RM${p[2]}/bulan`, `Kontrak ${p[3]} tahun`];
  const rows = (type, bg, dot, name) => scene(type, bg, dot, (a) => {
    const list = ids.filter(m => M[m].type === type);
    headline(name, 215, 128, a + .05);
    put(label(`${list.length} MODEL  ·  SAIZ: LEBAR × TINGGI × DALAM`, 38, { bg: INK, fg: '#fff' }), 540, 372, a + .2, { sfx: null });
    list.forEach((m, i) => {
      const y = (list.length === 2 ? 800 : 620) + i * 385, t0 = a + .1 + i * .3, d = M[m], [l1, l2] = after(d.price);
      put(paper(990, 350, PAPER, 110 + i, 'trbl'), 540, y, t0, { from: i % 2 ? 'right' : 'left', sfx: 'snaps' });
      put(fridge(m, 310, 5), 165, y, t0 + .1, { z: 2, sfx: null });
      put(block([[`${d.litre} LITER`, 96, RED], [`${d.cm} cm`, 36, INK, 'Black'], [m, 28, '#5d5660', 'UI'], [l1, 32, DARK, 'Black'], ...(l2 ? [[l2, 32, DARK, 'Black']] : [])], 425), 505, y, t0 + .16, { z: 3, sfx: null });
      put(tag(d.price), 875, y, t0 + .32, { from: 'slap', sfx: 'dings', z: 4 });
    });
    put(card([['Promo 17 Dis 2026 – 31 Mac 2027  ·  pelan servis 24 bulan', 29, INK, 'Black'], ['Tertakluk kelulusan & terma LG Subscribe', 29, INK, 'Black']], { w: 980, pad: 16 }), 540, 1668, a + .3, { sfx: null, from: 'bottom' });
    confetti(20, [star], 6);
  });
  rows('top', TEAL, 'rgba(0,30,40,.25)', 'TOP FREEZER');
  rows('french', '#8a0f2c', 'rgba(0,0,0,.22)', 'FRENCH DOOR');
  rows('sbs', NAVY, 'rgba(120,150,255,.14)', 'SIDE BY SIDE');

  // ---- LG Subscribe ----
  scene('subscribe', CREAM, 'rgba(192,12,44,.17)', (a) => {
    put(logo(160), 540, 195, a + .05, { from: 'slap', sfx: 'stamps' });
    headline('KELEBIHAN', 395, 140, a + .15);
    const tk = tick();
    [['TANPA DEPOSIT*', T(42.7)], ['PERCUMA HANTAR', T(43.5)], ['PERCUMA PASANG', T(44.2)], ['SERVIS TERMASUK*', T(45.0)], ['WARANTI 5 / 7 TAHUN*', T(45.5)], ['JADI MILIK ANDA*', T(45.85)]].forEach(([s, t0], i) => {
      const y = 585 + i * 120;
      put(strip(s, i), 540, y, t0, { from: 'left', sfx: 'snaps' });
      put(tk, 150, y, t0 + .12, { z: 2, sfx: 'dings', scale: .85 });
    });
    put(card([['BERBALOI!', 96, '#fff']], { bg: RED, w: 500 }), 340, 1375, T(45.0), { from: 'slap', sfx: 'stamps', z: 8 });
    put(card([['*Ikut pelan yang dipilih.', 32, INK, 'Black'], ['Produk milik anda selepas tamat kontrak.', 32, INK, 'Black'], ['Tertakluk kelulusan & terma LG Subscribe.', 32, INK, 'Black']], { w: 660 }), 380, 1570, a + .4, { from: 'bottom', sfx: null });
    mascot('thumb', 890, 1660, 330, a + .2);
    confetti(22, [star], 6);
  });

  // ---- CTA ----
  scene('cta', '#a90a28', 'rgba(0,0,0,.2)', (a) => {
    put(logo(145), 540, 160, a + .05, { from: 'slap', sfx: 'stamps' });
    headline('JOM WALK IN!', 370, 150, T(46.35));
    put(card([['LG SUBSCRIBE', 66], ['KIPMALL BANGI', 112, RED], ['Lot L2-33A, Level 2', 42, INK, 'Black']], { w: 940, seed: 121 }), 540, 660, T(46.9), { from: 'left', sfx: 'whooshes' });
    put(pin(), 150, 610, T(47.4), { from: 'top', z: 3, sfx: 'stamps', scale: .75 });
    put(label('ATAU LAYARI LAMAN WEB KAMI', 54, { bg: INK, fg: '#fff' }), 540, 915, T(48.3), { from: 'right' });
    put(words(paper(960, 150, PAPER, 122, 'trbl'), 960, 150, 'url'), 540, 1070, T(48.5), { from: 'bottom' });
    const t0 = T(48.9), url = 'https://lgsubscribe4u.my';
    for (let i = 0; i < url.length; i += 2) cue('typing', t0 + i * .03);
    layer(t => {
      if (t < t0) return;
      const s = url.slice(0, Math.floor((t - t0) / .03));
      g.font = F3(84); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = RED;
      g.fillText(s, 540 - width(url, 84) / 2, 1074);
    }, 4);
    doodle(ellipse(540, 1072, 505, 100), t0 + .9, { color: YELLOW, width: 14 });
    mascot('jemput', 715, 1740, 510, a + .25);
    put(sticker(IMG.pioneer, 160, 0), 235, 1340, a + .6, { from: 'left', sfx: null, z: 4 });
    put(card([['MUSLIMIN NADING', 52, RED], ['LG Subscribe Manager', 32, INK, 'Black']], { seed: 123 }), 255, 1520, a + .75, { from: 'left', z: 9 });
    confetti(23, [star, white]);
  });

  for (const s of SCENES) s.items.sort((p, q) => p.z - q.z || p.i - q.i);
}

// ------------------------------------------------------------------ captions: one line, dark on paper, current word marked
let CAPS;
const CAP_Y = 1580;
const NO_CAPS = ['top', 'french', 'sbs', 'subscribe', 'cta'];    // those screens already spell everything out
function buildCaptions() {
  CAPS = F.captions.split('|').map(line => {
    const ws = line.trim().split(/\s+/).map(w => {
      const m = w.match(/^(.*)@([\d.]+)(?:-([\d.]+))?$/);
      return { text: m[1].replaceAll('~', ' '), a: T(+m[2]), b: m[3] ? T(+m[3]) : 0 };
    });
    let size = 56;
    const space = () => size * .3;
    const total = () => ws.reduce((n, w) => n + width(w.text, size, 'Black') + space(), -space());
    while (total() > 940) size -= 2;
    let x = -total() / 2;
    for (const w of ws) { w.w = width(w.text, size, 'Black'); w.x = x; x += w.w + space(); }
    const tw = total();
    return { ws, size, tw, strip: paper(tw + 64, size * 1.7, PAPER, ws.length + Math.round(tw), 'lr'), a: ws[0].a - .06, b: ws.at(-1).b + .35 };
  });
  CAPS.forEach((c, i) => { if (CAPS[i + 1]) c.b = Math.min(c.b, CAPS[i + 1].a); });
}
function captions(t, id) {
  const c = !NO_CAPS.includes(id) && CAPS.find(c => t >= c.a && t < c.b);
  if (!c) return;
  g.save(); g.translate(540, CAP_Y);
  g.drawImage(c.strip, -c.strip.width / 2, -c.strip.height / 2);
  g.font = F3(c.size, 'Black'); g.textBaseline = 'middle'; g.textAlign = 'left';
  c.ws.forEach((w, i) => {
    if (t >= w.a && t < (c.ws[i + 1]?.a ?? c.b)) { g.fillStyle = YELLOW; g.fillRect(w.x - 8, -c.size * .66, w.w + 16, c.size * 1.32); }
    g.fillStyle = INK; g.fillText(w.text, w.x, 3);
  });
  g.restore();
  BOXES.push({ name: 'caption', x0: 540 - c.tw / 2 - 32, y0: CAP_Y - c.size * .85, x1: 540 + c.tw / 2 + 32, y1: CAP_Y + c.size * .85 });
}

// ------------------------------------------------------------------ frame
let WIPES;
function wipe(t) {
  for (const w of WIPES) {
    const p = (t - w.t + .2) / .4;
    if (p <= 0 || p >= 1) continue;
    const q = step(p * .4, 30) / .4, dir = w.i % 2 ? -1 : 1, x = dir * (1 - 2 * q) * (W + 420);
    g.save(); g.translate(540 + x, 960); g.rotate(dir * .04); g.drawImage(w.sheet, -w.sheet.width / 2, -w.sheet.height / 2);
    g.restore();
  }
}
function seek(t) {
  const s = SCENES.findLast(s => t >= s.a) || SCENES[0];
  BOXES = [];
  g.drawImage(s.bg, 0, 0);
  for (const it of s.items) { g.save(); it.fn(t); g.restore(); }
  captions(t, s.id);
  wipe(t);
  const k = Math.floor(t * 10);                                      // film grain, changing on threes
  g.save(); g.globalAlpha = .18; g.translate(-R(k) * 512, -R(k + 7) * 512); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W + 512, H + 512); g.restore();
}

async function build(film, files) {
  F = film; DUR = F.dur;
  const V = F.vo;
  // voice-over seconds -> film seconds
  T = v => { let gap = 0; V.pieces.forEach(([from], i) => { if (v >= from - 1e-6) gap += V.gaps[i]; }); return V.lead + v / V.tempo + gap; };
  const starts = Object.entries(F.scenes).map(([id, v]) => [id, id === 'hook' ? 0 : id === 'french' ? T(v - .001) + .25 : T(v)]);
  S = Object.fromEntries(starts.map(([id, a], i) => [id, { a, b: i + 1 < starts.length ? starts[i + 1][1] : DUR }]));
  cues = { pops: [], whooshes: [], bounces: [], dings: [], splashes: [], stamps: [], typing: [], coins: [], snaps: [] };
  const fonts = { Anton: 'anton.ttf', Black: 'display.otf', UI: 'ui.otf' };
  await Promise.all(Object.entries(fonts).map(async ([n, f]) => { const face = new FontFace(n, `url(assets/fonts/${f})`); document.fonts.add(await face.load()); }));
  await Promise.all(Object.entries(files).map(([k, src]) => { const i = new Image(); i.src = src; IMG[k] = i; return i.decode(); }));
  makeGrain();
  buildScenes();
  buildCaptions();
  WIPES = SCENES.slice(1).map((s, i) => {
    const sheet = canvas(W + 320, H + 260), x = sheet.getContext('2d');
    x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 24;
    tornPath(x, 40, 20, W + 240, H + 220, i + 200, 'lr', 26); x.fillStyle = PAPER; x.fill(); x.shadowColor = 'transparent';
    tornPath(x, 70, 30, W + 180, H + 200, i + 300, 'lr', 22); x.fillStyle = [YELLOW, CREAM, RED, CREAM][i % 4]; x.fill();
    grainOn(x, sheet.width, sheet.height);
    cue('whooshes', s.a);
    return { t: s.a, i, sheet };
  });
  // text that collides or leaves the frame, sampled every quarter second
  const problems = () => {
    const found = new Set();
    for (let t = 0; t < DUR; t += .25) {
      seek(t);
      BOXES.forEach((p, i) => {
        if (p.x0 < 20 || p.x1 > W - 20 || p.y0 < 60 || p.y1 > H - 100) found.add(`off-frame: "${p.name}" at ${t}s`);
        for (const q of BOXES.slice(i + 1)) if (p.name !== q.name && Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 6 && Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > 6)
          found.add(`overlap: "${p.name}" / "${q.name}"`);
      });
    }
    return [...found];
  };
  window.seek = seek;
  window.FILM = { DUR, S, cues };
  window.problems = problems;
}
