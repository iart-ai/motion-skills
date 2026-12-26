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

// ------------------------------------------------------------------ type
const F3 = (size, font = 'Anton') => `${size}px ${font}`;
const meas = canvas(10, 10).getContext('2d');
const width = (s, size, font = 'Anton') => { meas.font = F3(size, font); return meas.measureText(s).width; };

// one extruded letter with white cut-paper rim
const LETTERS = {};
function letter3d(ch, size, face, side) {
  const key = [ch, size, face, side].join();
  if (LETTERS[key]) return LETTERS[key];
  const depth = Math.round(size * .11), rim = size * .085, w = width(ch, size), c = canvas(w + size * .7, size * 1.75), x = c.getContext('2d');
  x.font = F3(size); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const cx = c.width / 2, cy = c.height / 2;
  x.save(); x.shadowColor = 'rgba(15,5,2,.45)'; x.shadowBlur = 16; x.shadowOffsetX = 8; x.shadowOffsetY = 16;
  x.strokeStyle = PAPER; x.lineWidth = rim * 2; x.strokeText(ch, cx + depth * .55, cy + depth); x.restore();
  x.strokeStyle = PAPER; x.lineWidth = rim * 2;
  for (let d = depth; d >= 0; d -= 2) x.strokeText(ch, cx + d * .55, cy + d);
  x.fillStyle = side;
  for (let d = depth; d > 0; d--) x.fillText(ch, cx + d * .55, cy + d);
  const gr = x.createLinearGradient(0, cy - size * .55, 0, cy + size * .55);
  gr.addColorStop(0, lighten(face, .28)); gr.addColorStop(.55, face); gr.addColorStop(1, face);
  x.fillStyle = gr; x.fillText(ch, cx, cy);
  return LETTERS[key] = c;
}
function lighten(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => Math.round(v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }

// ------------------------------------------------------------------ timeline
let F, T, S, DUR, SCENES, cues;
const cue = (kind, t) => cues[kind].push(+t.toFixed(3));
let cur; // scene being built
const layer = (fn, z = 0) => cur.items.push({ fn, z, i: cur.items.length });

const boil = (seed, t) => { const k = Math.floor(t * 8) * 131 + seed * 977; return { r: (R(k) - .5) * .016, x: (R(k + 1) - .5) * 3.2, y: (R(k + 2) - .5) * 3.2 }; };

// place a sprite; it enters at t0 (from an edge, a pop or a slap), then "boils" like stop motion
function put(sprite, cx, cy, t0, o = {}) {
  const { from = 'pop', rot = 0, t1 = 1e9, z = 0, sfx = 'pops', float = 0, scale = 1, seed = Math.round(cx * 3 + cy) } = o;
  if (sfx && t0 > cur.a - .01) cue(sfx, t0 + .08);
  layer(t => {
    if (t < t0 || t >= t1) return;
    const p = step(t - t0), k = spring(p), b = boil(seed, t);
    let x = cx + b.x, y = cy + b.y, s = scale, r = rot + b.r;
    if (from === 'left') x -= (cx + sprite.width) * (1 - k);
    else if (from === 'right') x += (W - cx + sprite.width) * (1 - k);
    else if (from === 'bottom') y += (H - cy + sprite.height) * (1 - k);
    else if (from === 'top') y -= (cy + sprite.height) * (1 - k);
    else if (from === 'slap') { s *= 1 + .9 * Math.max(0, 1 - p / .14); r += .2 * Math.max(0, 1 - p / .14); }
    else { s *= Math.max(.01, k); r += (1 - k) * .5; }
    y += Math.sin(t * 2.4 + seed) * float;
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(sprite, -sprite.width / 2, -sprite.height / 2); g.restore();
  }, z);
}

// 3D headline: letters drop in one after another and bounce, then keep a small wave
function headline(str, cx, cy, size, t0, o = {}) {
  const { face = YELLOW, side = DARK, z = 5, t1 = 1e9, max = 990, sfx = true, gap = .035, rot = 0 } = o;
  if (width(str, size) > max) size = Math.floor(size * max / width(str, size));
  if (sfx) cue('bounces', t0 + .12);
  const chars = [...str], total = width(str, size);
  let x = -total / 2;
  const L = chars.map((ch, i) => { const w = width(ch, size), l = { ch, x: x + w / 2, i }; x += w; return l; });
  layer(t => {
    if (t < t0 || t >= t1) return;
    g.save(); g.translate(cx, cy); g.rotate(rot);
    for (const l of L) {
      if (l.ch === ' ') continue;
      const p = t - t0 - l.i * gap;
      if (p <= 0) continue;
      const k = spring(p * .95), spr = letter3d(l.ch, size, face, side);
      const squash = Math.exp(-p * 7) * Math.sin(p * 24) * .22;
      g.save();
      g.translate(l.x, -(1 - k) * 420 + Math.sin(t * 4.2 - l.i * .55) * size * .025);
      g.rotate((1 - k) * (l.i % 2 ? .5 : -.5) + Math.sin(t * 2.1 + l.i) * .012);
      g.scale(1 + squash, 1 - squash);
      g.drawImage(spr, -spr.width / 2, -spr.height / 2);
      g.restore();
    }
    g.restore();
  }, z);
}

// text on a torn strip
function label(str, size, { bg = PAPER, fg = INK, font = 'Anton', seed = 2, pad = 34, sides = 'lr', max = 980 } = {}) {
  if (width(str, size, font) > max - pad * 2) size = Math.floor(size * (max - pad * 2) / width(str, size, font));
  const w = width(str, size, font) + pad * 2, h = size * 1.42, c = paper(w, h, bg, seed + str.length, sides), x = c.getContext('2d');
  x.font = F3(size, font); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg;
  x.fillText(str, c.width / 2, c.height / 2 + size * .03);
  return c;
}
// torn card with several text lines: [text, size, colour, font]
function card(lines, { bg = PAPER, w = 0, seed = 4, sides = 'tb', pad = 28 } = {}) {
  w = w || Math.max(...lines.map(([s, size, , font]) => width(s, size, font))) + pad * 2;
  const hs = lines.map(([, size]) => size * 1.28), h = hs.reduce((a, b) => a + b, 0) + pad * 1.4;
  const c = paper(w, h, bg, seed, sides), x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  let y = PAD + pad * .7;
  lines.forEach(([s, size, fg = INK, font = 'Anton'], i) => {
    if (width(s, size, font) > w - 24) size = size * (w - 24) / width(s, size, font);
    x.font = F3(size, font); x.fillStyle = fg; x.fillText(s, c.width / 2, y + hs[i] / 2); y += hs[i];
  });
  return c;
}
// starburst price sticker
function burst(r, color, lines, seed = 7, spikes = 18) {
  const c = canvas(r * 2 + 80, r * 2 + 80), x = c.getContext('2d'), m = c.width / 2, rr = rand(seed);
  const star = (k) => { x.beginPath(); for (let i = 0; i < spikes * 2; i++) { const a = i / spikes * Math.PI, q = (i % 2 ? r * .86 : r) * k * (.97 + rr() * .06); x.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); } x.closePath(); };
  x.save(); x.shadowColor = 'rgba(20,8,4,.38)'; x.shadowBlur = 14; x.shadowOffsetX = 6; x.shadowOffsetY = 10; star(1.08); x.fillStyle = PAPER; x.fill(); x.restore();
  star(.98); x.fillStyle = color; x.fill(); grainOn(x, c.width, c.height);
  const hs = lines.map(([, s]) => s * 1.12), tot = hs.reduce((a, b) => a + b, 0);
  let y = m - tot / 2;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([s, size, fg = INK, font = 'Anton'], i) => {
    if (width(s, size, font) > r * 1.5) size = size * r * 1.5 / width(s, size, font);
    x.font = F3(size, font); x.fillStyle = fg; x.fillText(s, m, y + hs[i] / 2); y += hs[i];
  });
  return c;
}

// hand-drawn marker stroke that draws itself
function doodle(points, t0, { color = INK, width: lw = 10, dur = .35, z = 6, arrow = false, t1 = 1e9 } = {}) {
  layer(t => {
    const k = step(t - t0, 20) / dur;
    if (k <= 0 || t >= t1) return;
    const lens = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), total = lens.reduce((a, b) => a + b, 0);
    let left = total * Math.min(1, k), end = points[0], dir = [1, 0];
    const b = boil(points.length * 7 + Math.round(points[0][0]), t);
    g.save(); g.translate(b.x, b.y); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(...points[0]);
    for (let i = 0; i < lens.length && left > 0; i++) {
      const q = Math.min(1, left / lens[i]), [x0, y0] = points[i], [x1, y1] = points[i + 1];
      end = [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]; dir = [(x1 - x0) / lens[i], (y1 - y0) / lens[i]];
      g.lineTo(...end); left -= lens[i];
    }
    g.stroke();
    if (arrow && k >= 1) {
      const a = Math.atan2(dir[1], dir[0]);
      g.beginPath(); g.moveTo(end[0] + Math.cos(a + 2.6) * 34, end[1] + Math.sin(a + 2.6) * 34); g.lineTo(...end); g.lineTo(end[0] + Math.cos(a - 2.6) * 34, end[1] + Math.sin(a - 2.6) * 34); g.stroke();
    }
    g.restore();
  }, z);
}
const ellipse = (cx, cy, rx, ry, n = 30) => [...Array(n + 3)].map((_, i) => { const a = i / n * Math.PI * 2 - 2.6, j = 1 + .05 * Math.sin(i * 2.7); return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; });

// ------------------------------------------------------------------ cut-paper shapes
function shape(w, h, draw, border = 9) {
  const art = canvas(w, h); draw(art.getContext('2d'));
  return sticker(art, h, border);
}
const poly = (c, color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const disc = (c, color, x, y, r, ry = r) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
const snowflake = (color = '#dff4ff') => shape(120, 120, c => { c.translate(60, 60); c.strokeStyle = color; c.lineWidth = 11; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -50); c.moveTo(0, -30); c.lineTo(13, -43); c.moveTo(0, -30); c.lineTo(-13, -43); c.stroke(); } }, 5);
const spark = (color = YELLOW) => shape(110, 110, c => poly(c, color, [[55, 0], [68, 42], [110, 55], [68, 68], [55, 110], [42, 68], [0, 55], [42, 42]]), 6);
const tomato = () => shape(150, 140, c => { disc(c, '#e2352c', 75, 80, 66, 56); poly(c, '#3f8f3a', [[75, 40], [45, 22], [68, 26], [75, 4], [84, 26], [108, 20]]); });
const lettuce = (c1 = '#7cbc43', c2 = '#4f9636') => shape(190, 150, c => { for (const [x, y, r, col] of [[55, 80, 50, c2], [130, 78, 54, c2], [95, 55, 50, c1], [70, 100, 44, c1], [125, 100, 40, c1]]) disc(c, col, x, y, r); c.strokeStyle = '#d8eeb0'; c.lineWidth = 6; c.beginPath(); c.moveTo(95, 140); c.quadraticCurveTo(90, 90, 100, 30); c.moveTo(93, 95); c.lineTo(55, 70); c.moveTo(95, 80); c.lineTo(132, 62); c.stroke(); });
const carton = () => shape(110, 190, c => { poly(c, '#eef6ff', [[10, 50], [100, 50], [100, 190], [10, 190]]); poly(c, '#9cc6ee', [[10, 50], [32, 8], [80, 8], [100, 50]]); poly(c, '#2e6db4', [[10, 105], [100, 92], [100, 140], [10, 153]]); });
const fish = () => shape(220, 110, c => { disc(c, '#7fa7bf', 90, 55, 85, 44); poly(c, '#5f879f', [[165, 55], [218, 12], [208, 55], [218, 100]]); disc(c, '#fff', 45, 43, 11); disc(c, INK, 43, 43, 5); });
const note = () => shape(250, 130, c => { poly(c, '#3aa06a', [[0, 0], [250, 0], [250, 130], [0, 130]]); c.strokeStyle = '#d9f2e2'; c.lineWidth = 5; c.strokeRect(12, 12, 226, 106); disc(c, '#d9f2e2', 125, 65, 40); c.fillStyle = '#1d6b43'; c.font = '46px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RM', 125, 68); }, 7);
const coin = () => shape(90, 90, c => { disc(c, '#d99a14', 45, 45, 45); disc(c, YELLOW, 45, 45, 35); c.fillStyle = '#a86f00'; c.font = '34px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RM', 45, 48); }, 5);
const person = (color, h = 170) => shape(100, 170, c => { disc(c, '#f0b98a', 50, 36, 30); poly(c, INK, [[20, 34], [26, 8], [54, 2], [78, 14], [80, 34], [60, 20], [38, 24]]); poly(c, color, [[16, 170], [20, 92], [34, 72], [66, 72], [80, 92], [84, 170]]); }, 7);
const pin = () => shape(150, 200, c => { poly(c, RED, [[75, 200], [18, 105], [132, 105]]); disc(c, RED, 75, 75, 72); disc(c, PAPER, 75, 72, 28); }, 10);
const tick = () => shape(90, 90, c => { disc(c, GREEN, 45, 45, 45); c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(22, 47); c.lineTo(39, 63); c.lineTo(68, 30); c.stroke(); }, 6);
const drop = () => shape(90, 120, c => { poly(c, '#3aa0e0', [[45, 0], [82, 68], [8, 68]]); disc(c, '#3aa0e0', 45, 76, 42); disc(c, '#bfe6ff', 30, 80, 9, 17); }, 7);
const phone = () => shape(130, 230, c => { c.fillStyle = INK; c.beginPath(); c.roundRect(0, 0, 130, 230, 22); c.fill(); c.fillStyle = '#dff4ff'; c.fillRect(10, 20, 110, 180); c.strokeStyle = RED; c.lineWidth = 9; for (const r of [18, 36, 54]) { c.beginPath(); c.arc(65, 130, r, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); } disc(c, RED, 65, 130, 9); c.fillStyle = INK; c.font = '30px Anton'; c.textAlign = 'center'; c.fillText('ThinQ', 65, 175); }, 8);

// floating bits drawn over a scene (the "always moving" layer)
function confetti(seed, sprites, n = 12, { fall = 60, z = 8, y0 = 0, y1 = H } = {}) {
  const r = rand(seed), P = [...Array(n)].map((_, i) => ({ x: i % 2 ? 20 + r() * 110 : W - 20 - r() * 110, y: y0 + r() * (y1 - y0), s: .3 + r() * .35, v: (.5 + r()) * fall, spin: (r() - .5) * 2, spr: sprites[i % sprites.length], ph: r() * 6 }));
  const a = cur.a;
  layer(t => {
    const q = step(t - a, 15);
    for (const p of P) {
      const y = y0 + ((p.y - y0 + q * p.v) % (y1 - y0)), x = p.x + Math.sin(q * 1.6 + p.ph) * 26;
      g.save(); g.translate(x, y); g.rotate(p.ph + q * p.spin); g.scale(p.s, p.s); g.drawImage(p.spr, -p.spr.width / 2, -p.spr.height / 2); g.restore();
    }
  }, z);
}

let MASCOT = {};
function mascot(pose, cx, bottom, height, t0, o = {}) {
  const key = pose + height;
  const spr = MASCOT[key] || (MASCOT[key] = sticker(IMG[pose], height, 12));
  put(spr, cx, bottom - height / 2, t0, { from: 'bottom', z: 7, sfx: null, float: 7, seed: cx + height, ...o });
}
let FR = {};
function fridge(model, height, border = 9) { const k = model + height; return FR[k] || (FR[k] = sticker(IMG[model], height, border)); }

// ------------------------------------------------------------------ scenes
function scene(id, bg, dot, build) {
  const a = S[id].a, b = S[id].b;
  cur = { id, a, b, bg: background(bg, dot), color: bg, items: [] };
  SCENES.push(cur);
  build(a, b);
}

function tipHead(n, title, a, face = YELLOW) {
  put(burst(92, RED, [['TIPS', 34, '#fff'], [`${n}/5`, 66, '#fff']], n), 140, 205, a + .05, { from: 'slap', sfx: 'stamps' });
  headline(title, 600, 205, 112, a + .12, { max: 790, face });
  for (let i = 1; i <= 5; i++) {
    const dot = shape(46, 46, c => disc(c, i <= n ? YELLOW : 'rgba(255,255,255,.55)', 23, 23, 23), 4);
    put(dot, 360 + i * 82, 318, a + .1 + i * .03, { sfx: null, scale: i === n ? 1.25 : 1 });
  }
}

function buildScenes() {
  SCENES = [];
  const flake = snowflake(), star = spark(), white = spark('#ffffff');

  // ---- masalah ----
  scene('hook', '#a90a28', 'rgba(0,0,0,.2)', (a) => {
    put(label('MASALAH!', 76, { bg: INK, fg: YELLOW }), 240, 185, -.5, { rot: -.08, sfx: null });
    headline('PETI SEJUK', 540, 340, 190, a - .25, { face: YELLOW, side: '#5c0012', sfx: false });
    headline('ASYIK PENUH?', 540, 535, 160, a + .1, { face: '#ffffff', side: '#5c0012' });
    put(fridge('GXJB18JBQRC_open', 800), 360, 1085, -.6, { rot: -.05, sfx: null, z: 1 });
    cue('stamps', .05);
    [[tomato(), 150, 800, -.4], [carton(), 620, 740, .3], [fish(), 600, 1010, -.3], [lettuce(), 130, 1190, .2], [tomato(), 660, 1300, .5]].forEach(([s, x, y, r], i) =>
      put(s, x, y, T(.5 + i * .14), { rot: r, z: 3, float: 9 }));
    put(card([['SAYUR CEPAT', 58], ['LAYU?', 110, RED]], { bg: CREAM }), 800, 860, T(1.52), { from: 'right', rot: .08, z: 4, t1: T(2.85) });
    put(lettuce('#c7b24a', '#8d7a33'), 780, 1100, T(2.05), { rot: .5, z: 4, scale: 1.5, sfx: 'splashes', t1: T(2.85) });
    put(card([['SALAH SAIZ =', 62], ['DUIT', 118, RED], ['MELAYANG!', 90, RED]], { bg: PAPER }), 790, 880, T(2.88), { from: 'slap', sfx: 'stamps', rot: -.07, z: 4 });
    const rm = note();
    for (let i = 0; i < 9; i++) {
      const t0 = T(3.7) + i * .09, x0 = 700 + R(i) * 200, dx = (R(i + 20) - .5) * 700;
      layer(t => {
        const p = step(t - t0); if (p <= 0) return;
        g.save(); g.translate(x0 + dx * p, 1120 - 1300 * p + 500 * p * p); g.rotate(Math.sin(p * 9 + i) * .7); g.scale(.7, .7 * Math.cos(p * 11 + i) * .3 + .6); g.drawImage(rm, -rm.width / 2, -rm.height / 2); g.restore();
      }, 3.5);
    }
    cue('coins', T(3.9));
    mascot('wow', 850, 1500, 520, a - .4);
    confetti(11, [star, flake], 9, { fall: 90 });
  });

  // ---- solusi: 5 cara ----
  scene('cara', CREAM, 'rgba(192,12,44,.16)', (a) => {
    put(label('SOLUSI!', 84, { bg: GREEN, fg: '#fff' }), 540, 195, a + .08, { from: 'slap', rot: -.06, sfx: 'stamps' });
    headline('5 CARA', 540, 420, 320, T(5.6), { face: RED, side: DARK });
    headline('PILIH PETI SEJUK', 540, 650, 128, T(6.2), { face: NAVY, side: '#0c1330' });
    put(label('ikut family anda', 74, { bg: YELLOW, font: 'Marker' }), 540, 800, T(7.0), { rot: -.03, from: 'left' });
    ['1 · Ahli', '2 · Ruang', '3 · Pintu', '4 · Inverter', '5 · Ciri'].forEach((s, i) =>
      put(label(s, 56, { bg: [PAPER, SKY, '#ffd9cf', '#d6f0d0', '#ffe9a6'][i], seed: i }), 300, 950 + i * 108, a + .5 + i * .14, { from: 'left', rot: (i % 2 ? .04 : -.04) }));
    mascot('tips', 780, 1500, 620, a + .15);
    doodle(ellipse(540, 420, 420, 190), T(6.0), { color: YELLOW, width: 14, z: 4 });
    confetti(12, [star, flake], 12);
  });

  // ---- 1: ahli keluarga ----
  scene('keluarga', MUSTARD, 'rgba(140,40,0,.18)', (a) => {
    tipHead(1, 'KIRA AHLI KELUARGA', a, '#ffffff');
    const colors = [RED, NAVY, TEAL, CORAL, GREEN];
    put(paper(960, 400, CREAM, 21), 540, 600, a + .2, { from: 'left', sfx: 'snaps' });
    put(label('3 ATAU 4 ORANG?', 70, { bg: YELLOW }), 540, 600, a + .55, { rot: -.04, z: 2, t1: T(10.56) });
    [0, 1, 2, 3].forEach(i => put(person(colors[i]), 140 + i * 115, 620, T(10.56) + i * .12, { z: 2 }));
    put(label('3–4 ORANG', 62, { bg: NAVY, fg: '#fff' }), 300, 440, T(10.8), { rot: -.05, z: 3 });
    put(burst(150, RED, [['±500', 110, '#fff'], ['LITER', 54, YELLOW]], 2), 810, 600, T(12.0), { from: 'slap', sfx: 'dings', z: 3 });
    doodle([[570, 610], [640, 600]], T(11.8), { arrow: true, color: RED, width: 14 });
    put(paper(960, 400, '#fff7df', 22), 540, 1050, a + .4, { from: 'right', sfx: 'snaps' });
    put(label('5 ORANG KE ATAS?', 70, { bg: SKY }), 540, 1050, a + .8, { rot: .03, z: 2, t1: T(13.16) });
    [0, 1, 2, 3, 4].forEach(i => put(person(colors[(i + 2) % 5]), 120 + i * 98, 1070, T(13.16) + i * .08, { z: 2 }));
    put(label('5 ORANG KE ATAS', 62, { bg: TEAL, fg: '#fff' }), 330, 890, T(13.4), { rot: .04, z: 3 });
    put(burst(150, NAVY, [['600+', 114, '#fff'], ['LITER', 54, YELLOW]], 3), 830, 1050, T(14.32), { from: 'slap', sfx: 'dings', z: 3 });
    doodle([[610, 1060], [670, 1050]], T(14.1), { arrow: true, color: NAVY, width: 14 });
    put(label('anggaran panduan sahaja', 34, { bg: PAPER, font: 'Marker' }), 340, 1295, a + .8, { sfx: null, rot: -.02 });
    mascot('think', 860, 1520, 330, a + .2);
    confetti(13, [white], 8, { fall: 40 });
  });

  // ---- 2: ukur ruang ----
  scene('ruang', TEAL, 'rgba(0,30,40,.25)', (a) => {
    tipHead(2, 'UKUR RUANG DAPUR', a);
    put(paper(800, 1000, '#d9b98a', 31, 'trbl'), 540, 900, a + .1, { from: 'bottom', sfx: 'whooshes' });
    put(paper(560, 850, CREAM, 32, 'trbl'), 560, 960, a + .2, { sfx: null });
    put(fridge('GC-B24FFCPB', 720), 565, 995, a + .3, { z: 2, from: 'top' });
    doodle([[285, 515], [850, 515]], T(17.76), { color: RED, width: 14, arrow: true });
    doodle([[850, 515], [285, 515]], T(17.76), { color: RED, width: 14, arrow: true });
    put(label('LEBAR', 64, { bg: RED, fg: '#fff' }), 560, 455, T(17.86), { from: 'slap', sfx: 'dings', z: 7 });
    doodle([[235, 630], [235, 1360]], T(18.48), { color: NAVY, width: 14, arrow: true });
    doodle([[235, 1360], [235, 630]], T(18.48), { color: NAVY, width: 14, arrow: true });
    put(label('TINGGI', 64, { bg: NAVY, fg: '#fff' }), 165, 990, T(18.56), { from: 'slap', sfx: 'dings', z: 7, rot: -Math.PI / 2 });
    doodle([[760, 1300], [900, 1180]], T(19.28), { color: GREEN, width: 14, arrow: true });
    doodle([[900, 1180], [760, 1300]], T(19.28), { color: GREEN, width: 14, arrow: true });
    put(label('DALAM', 64, { bg: GREEN, fg: '#fff' }), 880, 1210, T(19.36), { from: 'slap', sfx: 'dings', z: 7, rot: -.12 });
    put(label('tinggalkan ruang angin ikut manual', 36, { bg: YELLOW, font: 'Marker' }), 400, 1440, a + 1.2, { rot: -.02, sfx: null, z: 4 });
    mascot('yakin', 920, 1600, 330, a + .2);
    confetti(14, [white, star], 8, { fall: 40 });
  });

  // ---- 3: jenis pintu ----
  scene('pintu', NAVY, 'rgba(120,150,255,.14)', (a) => {
    tipHead(3, 'PILIH JENIS PINTU', a);
    [['GN-F452PQAK', 'TOP FREEZER', 'Jimat ruang dapur', 200, -.05, CREAM, RED],
     ['GC-B24FFCPB', 'FRENCH DOOR', 'Rak luas & lebar', 540, .03, '#ffe9a6', NAVY],
     ['GC-J257SQNW', 'SIDE BY SIDE', 'Freezer besar di sisi', 880, -.03, '#ffd9cf', TEAL]].forEach(([m, name, desc, x, r, col, ink], i) => {
      const t0 = a + .2 + i * .28;
      put(paper(312, 850, col, 40 + i, 'trbl'), x, 850, t0, { from: i === 1 ? 'bottom' : i ? 'right' : 'left', rot: r, sfx: 'whooshes' });
      put(fridge(m, 520, 7), x, 790, t0 + .18, { rot: r, z: 2 });
      put(tape(170, i + 3), x, 425, t0 + .3, { rot: r * 3, z: 3, sfx: null });
      put(card([[name, 52, ink], [desc, 30, INK, 'Marker']], { bg: col, w: 290, seed: 50 + i }), x, 1180, t0 + .35, { rot: r, z: 3 });
    });
    mascot('dengar', 540, 1740, 320, a + .35);
    confetti(15, [star, flake], 10);
  });

  // ---- 4: inverter ----
  scene('inverter', GREEN, 'rgba(0,30,10,.22)', (a) => {
    tipHead(4, 'PILIH INVERTER', a);
    put(paper(900, 640, CREAM, 61, 'trbl'), 540, 750, a + .15, { from: 'left', sfx: 'whooshes' });
    put(label('BIL ELEKTRIK', 66, { bg: INK, fg: '#fff' }), 540, 480, a + .4, { z: 2 });
    layer(t => {
      const p = step(t - a - .3); if (p <= 0) return;
      const k = spring(p);
      g.save(); g.translate(540, 940); g.scale(k, k);
      [['#3aa35a', 0], [YELLOW, 1], ['#e2352c', 2]].forEach(([c, i]) => { g.strokeStyle = c; g.lineWidth = 92; g.beginPath(); g.arc(0, 0, 290, Math.PI * (1 + i / 3) + .01, Math.PI * (1 + (i + 1) / 3) - .01); g.stroke(); });
      const v = .86 - .7 * spring((t - T(23.52)) * .8) + .012 * Math.sin(t * 19), ang = Math.PI * (1 + clamp(v));
      g.rotate(ang); g.fillStyle = INK; g.beginPath(); g.moveTo(0, -22); g.lineTo(300, 0); g.lineTo(0, 22); g.fill();
      g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill(); g.restore();
    }, 3);
    put(label('RENDAH', 40, { bg: PAPER, fg: GREEN }), 240, 1000, a + .6, { z: 4, sfx: null });
    put(label('TINGGI', 40, { bg: PAPER, fg: RED }), 840, 1000, a + .65, { z: 4, sfx: null });
    headline('INVERTER', 540, 1180, 190, T(23.52), { face: '#ffffff', side: '#0d3a20' });
    put(label('pemampat laju ikut keperluan — jimat!', 44, { bg: YELLOW, font: 'Marker' }), 540, 1340, T(24.6), { rot: -.03, from: 'right' });
    const cn = coin();
    for (let i = 0; i < 12; i++) put(cn, 90 + R(i + 3) * 300 + (i % 2) * 600, 1430 + R(i + 9) * 40 - (i % 3) * 40, T(24.64) + i * .06, { from: 'top', rot: R(i) - .5, sfx: null, z: 4, scale: .8 });
    cue('coins', T(24.7));
    mascot('semangat', 190, 1650, 310, T(23.9));
    confetti(16, [white, star], 8, { fall: 40 });
  });

  // ---- 5: ciri ----
  scene('ciri', CORAL, 'rgba(120,10,0,.2)', (a) => {
    tipHead(5, 'CIRI IKUT KEPERLUAN', a, '#ffffff');
    put(paper(520, 1000, CREAM, 71, 'trbl'), 320, 910, a + .1, { from: 'left', rot: -.03, sfx: 'whooshes' });
    put(fridge('GC-G22FFQAB', 880), 320, 910, a + .25, { z: 2, rot: -.03 });
    put(tape(220, 8), 320, 420, a + .4, { z: 3, sfx: null, rot: .06 });
    put(drop(), 640, 560, T(28.16), { z: 4 });
    put(card([['DISPENSER', 62, NAVY], ['AIR & AIS', 62, NAVY]], { bg: SKY, seed: 72 }), 830, 560, T(28.2), { from: 'right', rot: .05, z: 3 });
    doodle([[640, 640], [520, 835], [265, 835]], T(28.4), { arrow: true, color: NAVY });
    put(card([['InstaView', 76, RED], ['ketuk 2x, nampak dalam', 34, INK, 'Marker']], { seed: 73 }), 790, 830, T(29.5), { from: 'right', rot: -.05, z: 3 });
    doodle(ellipse(422, 672, 92, 225), T(29.6), { color: YELLOW, width: 14 });
    for (const [t0, x, y] of [[T(29.75), 422, 660], [T(30.0), 422, 660]]) layer(t => { const p = step(t - t0); if (p < 0 || p > .4) return; g.strokeStyle = '#fff'; g.lineWidth = 10 * (1 - p / .4); g.beginPath(); g.arc(x, y, 20 + p * 260, 0, 7); g.stroke(); }, 6);
    put(phone(), 648, 1095, a + .9, { z: 4, rot: -.14 });
    put(card([['LG ThinQ', 60, DARK], ['kawal dari telefon', 32, INK, 'Marker']], { bg: '#ffe9a6', seed: 74 }), 905, 1090, a + 1.0, { from: 'right', rot: .06, z: 3 });
    put(label('*ciri berbeza ikut model', 32, { font: 'Marker' }), 300, 1455, a + 1.2, { sfx: null });
    mascot('ok', 810, 1610, 390, a + .3);
    confetti(17, [star, flake], 10);
  });

  // ---- semua model ----
  const M = F.models, ids = Object.keys(M);
  scene('semua', '#b30a2a', 'rgba(0,0,0,.2)', (a) => {
    put(sticker(IMG.logo, 170, 12), 540, 225, a + .08, { from: 'slap', sfx: 'stamps', rot: -.03, z: 4 });
    headline('8 MODEL', 540, 470, 250, T(31.7), { face: YELLOW, side: '#4f0010' });
    headline('PETI SEJUK', 540, 670, 140, T(32.0), { face: '#ffffff', side: '#4f0010' });
    ids.forEach((m, i) => {
      const x = 165 + (i % 4) * 250, y = 940 + Math.floor(i / 4) * 350;
      put(fridge(m, 320, 7), x, y, a + .15 + i * .1, { from: ['left', 'top', 'top', 'right', 'left', 'bottom', 'bottom', 'right'][i], rot: (R(i + 4) - .5) * .14, sfx: 'snaps', z: 2 });
    });
    mascot('mega', 170, 1720, 290, a + .3);
    confetti(18, [star, white], 12);
  });

  const priceSticker = (p, r) => p
    ? burst(r, YELLOW, [[`RM${p[0]}`, r * .72, DARK], [p[1] ? '/bln' : 'sebulan', r * .24], [p[1] ? `${p[1]} bln pertama` : 'ikut kontrak', r * .2, INK, 'Marker']], p[0])
    : burst(r, NAVY, [['TANYA', r * .42, '#fff'], ['HARGA', r * .42, YELLOW], ['di showroom', r * .18, '#fff', 'Marker']], 5);
  const after = p => !p ? 'semak harga terkini' : p[1] ? `lepas tu RM${p[2]}/bln · ${p[3]} tahun` : `harga biasa RM${p[2]} · ${p[3]} tahun`;
  const fine = a => put(card([['Promo 17/12/2026 – 31/3/2027 · pelan lawatan servis 24 bulan', 27, INK, 'UI'], ['Pelan lain berbeza harga · tertakluk kelulusan & terma LG Subscribe', 27, INK, 'UI']], { w: 960, seed: 90, pad: 14 }), 540, 1668, a + .3, { sfx: null, from: 'bottom', z: 9 });
  const header = (a, name, n, face) => { headline(name, 540, 205, 150, a + .05, { face }); put(label(`${n} model · saiz Lebar × Tinggi × Dalam (cm)`, 34, { bg: INK, fg: '#fff', font: 'UI' }), 540, 325, a + .2, { sfx: null }); };
  const of = type => ids.filter(m => M[m].type === type);

  scene('top', CREAM, 'rgba(192,12,44,.15)', (a) => {
    header(a, 'TOP FREEZER', 2, RED);
    of('top').forEach((m, i) => {
      const x = 285 + i * 510, t0 = a + .12 + i * .3, r = i ? .025 : -.025, d = M[m];
      put(paper(462, 1010, PAPER, 80 + i, 'trbl'), x, 905, t0, { from: i ? 'right' : 'left', rot: r, sfx: 'snaps' });
      put(fridge(m, 560, 6), x, 705, t0 + .12, { rot: r, z: 2, sfx: null });
      put(tape(190, i + 11), x, 405, t0 + .2, { rot: -r * 4, z: 3, sfx: null });
      put(card([[`${d.litre} LITER`, 92, RED], [m, 32, INK, 'UI'], [`${d.cm} cm`, 40, NAVY]], { w: 440, seed: 82 + i, pad: 16 }), x, 1100, t0 + .2, { rot: r, z: 3, sfx: null });
      put(priceSticker(d.price, 132), x + 110, 850, t0 + .45, { from: 'slap', sfx: 'dings', z: 4, rot: .1 });
      put(label(after(d.price), 30, { bg: '#ffe9a6', font: 'UI', max: 440 }), x, 1340, t0 + .6, { rot: -r, z: 4, sfx: null });
    });
    fine(a);
    confetti(19, [star], 8);
  });

  const rows = (id, bg, dot, name) => scene(id, bg, dot, (a) => {
    header(a, name, 3, YELLOW);
    of(id).forEach((m, i) => {
      const y = 570 + i * 392, t0 = a + .1 + i * .3, r = [-.015, .014, -.01][i], d = M[m], col = [PAPER, CREAM, PAPER][i];
      put(paper(970, 350, col, 110 + i, 'trbl'), 540, y, t0, { from: i % 2 ? 'right' : 'left', rot: r, sfx: 'snaps' });
      put(fridge(m, 325, 5), 190, y, t0 + .1, { rot: r - .02, z: 2, sfx: null });
      put(card([[`${d.litre} LITER`, 90, RED], [m, 29, INK, 'UI'], [`${d.cm} cm`, 39, NAVY], [after(d.price), 26, INK, 'UI']], { w: 420, seed: 112 + i, pad: 8, bg: col }), 530, y, t0 + .16, { rot: r, z: 3, sfx: null });
      put(priceSticker(d.price, 128), 880, y - 6, t0 + .32, { from: 'slap', sfx: 'dings', z: 4, rot: .09 });
    });
    fine(a);
    confetti(id === 'sbs' ? 21 : 20, [star], 8);
  });
  rows('french', '#14606a', 'rgba(0,20,30,.28)', 'FRENCH DOOR');
  rows('sbs', NAVY, 'rgba(120,150,255,.14)', 'SIDE BY SIDE');

  // ---- LG Subscribe ----
  scene('subscribe', CREAM, 'rgba(192,12,44,.17)', (a) => {
    put(sticker(IMG.logo, 165, 12), 540, 205, a + .05, { from: 'slap', sfx: 'stamps', rot: -.025 });
    headline('KELEBIHAN', 540, 400, 170, a + .15, { face: RED });
    const tk = tick();
    [['TANPA DEPOSIT*', T(42.7)], ['PERCUMA HANTAR', T(43.5)], ['PERCUMA PASANG', T(44.2)], ['SERVIS TERMASUK*', T(45.0)], ['WARANTI 5 / 7 TAHUN*', T(45.5)], ['JADI MILIK ANDA*', T(45.85)]].forEach(([s, t0], i) => {
      const y = 555 + i * 112, r = (i % 2 ? .018 : -.018);
      put(label(s, 64, { bg: i % 2 ? '#ffe9a6' : PAPER, seed: i + 7, max: 620 }), 405, y, t0, { from: 'left', rot: r, sfx: 'snaps' });
      put(tk, 80, y, t0 + .12, { z: 2, sfx: 'dings' });
    });
    mascot('thumb', 860, 1640, 440, a + .2);
    put(burst(128, RED, [['BER-', 62, '#fff'], ['BALOI!', 68, YELLOW]], 9), 882, 790, T(45.0), { from: 'slap', sfx: 'stamps', rot: .14, z: 8 });
    put(card([['*Servis ikut pelan. Waranti sepanjang kontrak; produk milik anda selepas tamat kontrak.', 27, INK, 'UI'], ['Tertakluk kelulusan & terma LG Subscribe.', 27, INK, 'UI']], { w: 950, pad: 14 }), 540, 1668, a + .4, { from: 'bottom', sfx: null, z: 9 });
    confetti(22, [star], 10);
  });

  // ---- CTA ----
  scene('cta', '#a90a28', 'rgba(0,0,0,.2)', (a) => {
    put(sticker(IMG.logo, 150, 12), 540, 165, a + .05, { from: 'slap', sfx: 'stamps', rot: -.02 });
    headline('JOM WALK IN!', 540, 375, 175, T(46.35), { face: YELLOW, side: '#4f0010' });
    put(paper(940, 360, CREAM, 120, 'trbl'), 540, 660, T(46.9), { from: 'left', sfx: 'whooshes', rot: -.012 });
    put(card([['LG SUBSCRIBE', 66, INK], ['KIPMALL BANGI', 104, RED], ['Lot L2-33A, Level 2, Kipmall Bangi', 32, INK, 'UI']], { bg: CREAM, w: 700, seed: 121 }), 610, 660, T(47.1), { z: 2 });
    put(pin(), 165, 645, T(47.4), { from: 'top', z: 3, float: 12, sfx: 'stamps' });
    put(label('ATAU LAYARI LAMAN WEB KAMI', 54, { bg: INK, fg: '#fff' }), 540, 920, T(48.3), { rot: .015, from: 'right' });
    const bar = paper(960, 150, PAPER, 122, 'trbl'), url = 'https://lgsubscribe4u.my';
    put(bar, 540, 1060, T(48.5), { from: 'bottom' });
    const t0 = T(48.9);
    for (let i = 0; i < url.length; i += 2) cue('typing', t0 + i * .03);
    layer(t => {
      if (t < t0) return;
      const s = url.slice(0, Math.floor((t - t0) / .03));
      g.font = F3(82); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = RED;
      const x = 540 - width(url, 82) / 2;
      g.fillText(s, x, 1064);
      if (s.length < url.length || Math.floor(t * 3) % 2) g.fillRect(x + width(s, 82) + 6, 1022, 7, 84);
    }, 4);
    doodle(ellipse(540, 1062, 500, 108), t0 + .9, { color: YELLOW, width: 15 });
    mascot('jemput', 715, 1740, 520, a + .25);
    put(sticker(IMG.pioneer, 160, 0), 240, 1320, a + .6, { from: 'left', sfx: null, z: 4 });
    put(card([['MUSLIMIN NADING', 48, RED], ['LG Subscribe Manager', 28, INK, 'UI']], { seed: 123, pad: 16 }), 250, 1500, a + .75, { from: 'left', rot: -.04, z: 9 });
    put(card([['Jumpa anda', 44, INK, 'Marker'], ['di sana!', 44, RED, 'Marker']], { bg: YELLOW, seed: 124 }), 890, 1250, T(49.6), { from: 'right', rot: .08, z: 8 });
    confetti(23, [star, white, coin()], 16, { fall: 110 });
  });

  for (const s of SCENES) s.items.sort((p, q) => p.z - q.z || p.i - q.i);
}

// ------------------------------------------------------------------ captions: torn strip, word by word
let CAPS;
function buildCaptions() {
  CAPS = F.captions.split('|').map(line => {
    const words = line.trim().split(/\s+/).map(w => {
      const m = w.match(/^(.*)@([\d.]+)(?:-([\d.]+))?$/);
      return { text: m[1].replaceAll('~', ' ').toUpperCase(), a: T(+m[2]), b: m[3] ? T(+m[3]) : 0 };
    });
    let size = 66;
    const space = () => size * .28;
    const total = () => words.reduce((n, w) => n + width(w.text, size) + space(), -space());
    while (total() > 920) size -= 2;
    let x = -total() / 2;
    for (const w of words) { w.w = width(w.text, size); w.x = x; x += w.w + space(); }
    const tw = total(), strip = paper(tw + 60, size * 1.45, INK, words.length + Math.round(tw), 'lr');
    return { words, size, strip, a: words[0].a - .06, b: words.at(-1).b + .35 };
  });
  CAPS.forEach((c, i) => { if (CAPS[i + 1]) c.b = Math.min(c.b, CAPS[i + 1].a); });
}
// captions sit low, but make way on the price screens and the last screen
const capY = id => ({ french: 1560, sbs: 1560, top: 1510, subscribe: 1575, pintu: 1365, ciri: 1560, inverter: 1580 }[id] || 1560);
function captions(t, id) {
  const c = id !== 'cta' && CAPS.find(c => t >= c.a && t < c.b);      // the last screen spells it all out itself
  if (!c) return;
  const k = spring(step(t - c.a, 30) * 1.6);
  g.save(); g.translate(540, capY(id)); g.scale(.7 + .3 * k, .7 + .3 * k); g.rotate((c.words.length % 2 ? -1 : 1) * .012);
  g.drawImage(c.strip, -c.strip.width / 2, -c.strip.height / 2);
  g.font = F3(c.size); g.textBaseline = 'middle'; g.textAlign = 'left';
  c.words.forEach((w, i) => {
    const next = c.words[i + 1]?.a ?? c.b, on = t >= w.a && t < next;
    if (on) { g.fillStyle = YELLOW; tornPath(g, w.x - 8, -c.size * .62, w.w + 16, c.size * 1.22, i + 3, 'lr', 5); g.fill(); }
    g.fillStyle = on ? INK : t >= w.a ? '#fff' : 'rgba(255,255,255,.55)';
    g.fillText(w.text, w.x, on ? -4 : 2);
  });
  g.restore();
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
  let s = SCENES.findLast(s => t >= s.a) || SCENES[0];
  const age = t - s.a, punch = 1 + .03 * age / Math.max(1, s.b - s.a) + .05 * Math.max(0, 1 - age / .2);
  g.save();
  g.drawImage(s.bg, 0, 0);
  g.translate(540, 900); g.scale(punch, punch); g.translate(-540, -900);
  for (const it of s.items) { g.save(); it.fn(t); g.restore(); }
  g.restore();
  captions(t, s.id);
  wipe(t);
  const k = Math.floor(t * 10);                                      // film grain, changing on threes
  g.save(); g.globalAlpha = .28; g.translate(-R(k) * 512, -R(k + 7) * 512); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W + 512, H + 512); g.restore();
}

async function build(film, files) {
  F = film; DUR = F.dur;
  const V = F.vo;
  // voice-over seconds -> film seconds
  T = v => { let gap = 0; V.pieces.forEach(([from], i) => { if (v >= from - 1e-6) gap += V.gaps[i]; }); return V.lead + v / V.tempo + gap; };
  const starts = Object.entries(F.scenes).map(([id, v]) => [id, id === 'hook' ? 0 : id === 'french' ? T(v - .001) + .25 : T(v)]);
  S = Object.fromEntries(starts.map(([id, a], i) => [id, { a, b: i + 1 < starts.length ? starts[i + 1][1] : DUR }]));
  cues = { pops: [], whooshes: [], bounces: [], dings: [], splashes: [], stamps: [], typing: [], coins: [], snaps: [] };
  const fonts = { Anton: 'anton.ttf', Marker: 'marker.ttf', UI: 'ui.otf' };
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
  window.seek = seek;
  window.FILM = { DUR, S, cues };
}
