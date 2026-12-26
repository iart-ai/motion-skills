// Paper cut ad with typed words. seek(t) draws the frame at t seconds on a 1080x1920 canvas.
// Facts, prices, timings and caption words come from film.json.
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

let PIC = {};
const pic = (name, h, border = 10) => PIC[name + h] || (PIC[name + h] = sticker(IMG[name], h, border));
const logo = h => words(sticker(IMG.logo, h, 10), h * IMG.logo.width / IMG.logo.height, h, 'LG Subscribe');
const BLUE = '#1565e0';

// typewriter headline on a torn plate: one letter (and one click) at a time
function typed(str, cy, size, t0, o = {}) {
  const { cx = 540, fg = '#8f0a20', bg = PAPER, max = 930, gap = .05, z = 5, t1 = 1e9 } = o;
  size = fit(str, size, 'Type', max - 70);
  const w = width(str, size, 'Type'), pw = w + 70, ph = size * 1.4, plate = paper(pw, ph, bg, str.length + 11, 'lr');
  for (let i = 0; i < str.length; i++) if (str[i] !== ' ' && t0 + i * gap > 0) cue('typing', t0 + i * gap);
  layer(t => {
    if (t < t0 || t >= t1) return;
    const k = spring(step(t - t0, 30) * 1.6), n = Math.min(str.length, Math.floor((t - t0) / gap) + 1);
    g.save(); g.translate(cx, cy);
    g.save(); g.scale(k, 1); g.drawImage(plate, -plate.width / 2, -plate.height / 2); g.restore();
    g.font = F3(size, 'Type'); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = fg;
    g.fillText(str.slice(0, n), -w / 2, size * .04);
    if (n < str.length) g.fillRect(-w / 2 + width(str.slice(0, n), size, 'Type') + 4, -size * .42, size * .08, size * .84);
    g.restore();
    if (t - t0 > .5) BOXES.push({ name: str, x0: cx - pw / 2, y0: cy - ph / 2, x1: cx + pw / 2, y1: cy + ph / 2 });
  }, z);
}

// props
const rrect = (c, color, x, y, w, h, r) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (c, color, lw, pts) => { c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const sun = () => shape(260, 260, c => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; line(c, '#ffb21c', 18, [[130 + Math.cos(a) * 85, 130 + Math.sin(a) * 85], [130 + Math.cos(a) * 118, 130 + Math.sin(a) * 118]]); } disc(c, YELLOW, 130, 130, 70); line(c, INK, 8, [[102, 118], [118, 112]]); line(c, INK, 8, [[142, 112], [158, 118]]); line(c, INK, 8, [[108, 158], [130, 146], [152, 158]]); });
const drop = () => shape(100, 140, c => { poly(c, '#4fb8ee', [[50, 0], [88, 70], [12, 70]]); disc(c, '#4fb8ee', 50, 92, 44); disc(c, '#d9f3ff', 34, 90, 9, 16); });
const filterGrid = () => shape(420, 280, c => { rrect(c, '#2c3440', 0, 0, 420, 280, 22); rrect(c, '#e9eef2', 24, 24, 372, 232, 8); for (let x = 50; x < 390; x += 34) line(c, '#8d99a6', 6, [[x, 26], [x, 254]]); for (let y = 52; y < 250; y += 34) line(c, '#8d99a6', 6, [[26, y], [394, y]]); for (const [x, y, r] of [[90, 90, 20], [250, 170, 28], [320, 80, 16], [150, 210, 18]]) disc(c, 'rgba(120,96,72,.75)', x, y, r); });
const remote = () => shape(330, 640, c => { rrect(c, '#f4f5f7', 0, 0, 330, 640, 70); rrect(c, '#0e1a2c', 35, 45, 260, 240, 26); c.fillStyle = '#8fe4ff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '130px Anton'; c.fillText('24°C', 165, 165); c.font = '34px Black'; c.fillText('COOL', 165, 252); disc(c, RED, 165, 355, 38); for (let y = 440; y < 600; y += 80) for (const x of [80, 165, 250]) disc(c, '#b9c0c9', x, y, 28); });
const calendar = (big, small, col = RED) => { const c = shape(300, 310, x => { rrect(x, PAPER, 0, 24, 300, 286, 18); rrect(x, col, 0, 24, 300, 70, 18); for (const px of [70, 230]) rrect(x, INK, px - 10, 0, 20, 56, 8); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '150px Anton'; x.fillText(big, 150, 178); x.font = '48px Black'; x.fillText(small, 150, 272); }); return words(c, 300, 310, small); };
const phone = () => shape(190, 340, c => { rrect(c, INK, 0, 0, 190, 340, 34); rrect(c, '#eaf6ff', 14, 34, 162, 272, 12); c.strokeStyle = BLUE; c.lineWidth = 13; c.lineCap = 'round'; for (const r of [30, 58, 86]) { c.beginPath(); c.arc(95, 210, r, Math.PI * 1.25, Math.PI * 1.75); c.stroke(); } disc(c, BLUE, 95, 212, 13); });
const wrench = () => shape(120, 320, c => { rrect(c, '#9aa4b0', 40, 80, 40, 210, 20); disc(c, '#9aa4b0', 60, 70, 58); disc(c, '#9aa4b0', 60, 280, 40); c.globalCompositeOperation = 'destination-out'; rrect(c, '#000', 40, -10, 40, 80, 14); disc(c, '#000', 60, 280, 16); });
const bolt = () => shape(130, 200, c => poly(c, YELLOW, [[70, 0], [10, 112], [56, 112], [40, 200], [122, 78], [74, 78], [110, 0]]));
const coin = () => shape(110, 110, c => { disc(c, '#f4b51f', 55, 55, 55); disc(c, '#ffd867', 55, 55, 40); c.fillStyle = '#8a5a00'; c.font = '46px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RM', 55, 58); }, 6);
const bigArrow = () => shape(260, 280, c => poly(c, BLUE, [[75, 0], [185, 0], [185, 140], [260, 140], [130, 280], [0, 140], [75, 140]]), 14);
const wind = (x, t0, color = '#dff4ff') => [0, 1, 2].forEach(i => doodle([[x + i * 140, 870], [x + i * 140 - 20, 940], [x + i * 140 + 14, 1010], [x + i * 140 - 8, 1080]], t0 + i * .1, { color, width: 14, dur: .45 }));

// flying prop: pops in and keeps floating
const prop = (spr, x, y, t0, o = {}) => put(spr, x, y, t0, { float: 10, sfx: 'pops', z: 3, ...o });

// ------------------------------------------------------------------ scenes
function scene(id, bg, dot, build) {
  const a = S[id].a, b = S[id].b;
  cur = { id, a, b, bg: background(bg, dot), items: [] };
  SCENES.push(cur);
  build(a, b);
}
const tipNo = (n, a) => put(label(`TIPS ${n} / 4`, 56, { bg: INK, fg: YELLOW }), 540, 150, a + .05, { from: 'slap', sfx: 'stamps', z: 6 });

function buildScenes() {
  SCENES = [];
  const flake = snowflake(), star = spark(), white = spark('#ffffff'), P = F.price, off = F.comboOff;

  scene('hook', '#a90a28', 'rgba(0,0,0,.2)', () => {
    typed('AIRCOND', 250, 160, -2);
    typed('TAK SEJUK?', 460, 140, -1.2);
    put(pic('ac09_open', 320), 540, 790, -1, { sfx: null, float: 7 });
    cue('stamps', .05);
    prop(sun(), 880, 620, -.5, { sfx: null, z: 4 });
    [[140, 1000], [300, 1080], [820, 1040]].forEach(([x, y], i) => prop(drop(), x, y, .3 + i * .15, { rot: (i - 1) * .25 }));
    put(card([['BIL ELEKTRIK', 74], ['NAIK?!', 150, RED]], { w: 640, bg: YELLOW }), 540, 1220, T(1.45), { from: 'slap', sfx: 'stamps', z: 6 });
    const rm = coin();
    for (let i = 0; i < 9; i++) prop(rm, 90 + (i % 2 ? 860 : 0) + R(i) * 40, 760 + i * 70, T(1.7) + i * .06, { sfx: i % 3 ? null : 'coins', rot: R(i + 9) - .5 });
  });

  scene('intro', MUSTARD, 'rgba(140,40,0,.18)', a => {
    typed('4 TIPS', 270, 220, a);
    typed('JAGA AIRCOND', 515, 110, a + .45);
    put(pic('ac09', 250), 540, 760, a + .15, { from: 'left', sfx: 'whooshes' });
    prop(filterGrid(), 280, 1070, a + .5, { rot: -.12, scale: .8 });
    prop(remote(), 790, 1110, a + .7, { rot: .12, scale: .56 });
    prop(wrench(), 520, 1160, a + .9, { rot: .5, scale: .9 });
    prop(drop(), 130, 1330, a + 1.0); prop(flake, 930, 790, a + 1.1);
    confetti(12, [star, flake]);
  });

  scene('tip1', TEAL, 'rgba(0,30,40,.25)', a => {
    tipNo(1, a);
    typed('CUCI FILTER', 300, 120, a + .15);
    put(pic('ac09_open', 290), 540, 560, a + .1, { from: 'right', sfx: 'whooshes' });
    prop(filterGrid(), 360, 880, a + .5, { from: 'top', float: 6 });
    [[640, 800], [700, 930], [610, 1040]].forEach(([x, y], i) => prop(drop(), x, y, a + .8 + i * .14, { sfx: i ? null : 'splashes' }));
    put(calendar('2', 'MINGGU'), 830, 1190, T(5.9), { from: 'slap', sfx: 'dings', z: 4 });
    put(card([['SETIAP', 58, INK, 'Black'], ['DUA MINGGU', 82, RED]], { bg: YELLOW, w: 520 }), 335, 1240, T(6.0), { from: 'left', z: 4 });
    confetti(13, [white, star]);
  });

  scene('tip2', NAVY, 'rgba(120,150,255,.14)', a => {
    tipNo(2, a);
    typed('SET SUHU', 300, 140, a + .15);
    put(remote(), 320, 870, a + .15, { from: 'bottom', sfx: 'whooshes' });
    put(card([['24°C', 230, RED], ['KE ATAS', 80]], { w: 480 }), 775, 680, T(8.65), { from: 'slap', sfx: 'dings', z: 4 });
    put(card([['JIMAT', 80, GREEN], ['ELEKTRIK', 80, GREEN]], { bg: YELLOW, w: 440 }), 775, 1100, T(8.9), { from: 'right', z: 4 });
    prop(flake, 620, 890, a + .5); prop(flake, 130, 500, a + .7); prop(bolt(), 930, 900, T(9.6), { scale: .8 }); prop(coin(), 620, 1310, T(9.8)); prop(coin(), 800, 1340, T(9.9), { sfx: 'coins' });
    confetti(14, [white, flake]);
  });

  scene('tip3', GREEN, 'rgba(0,30,10,.22)', a => {
    tipNo(3, a);
    typed('AUTO CLEAN', 300, 130, a + .15);
    put(pic('ac09_open', 340), 540, 640, a + .15, { from: 'left', sfx: 'whooshes' });
    wind(400, a + .6);
    [[170, 900], [900, 880], [250, 1080], [860, 1100]].forEach(([x, y], i) => prop(i % 2 ? white : star, x, y, a + .7 + i * .2, { sfx: i ? 'pops' : 'dings' }));
    put(card([['Keringkan bahagian dalam', 52, INK, 'Black'], ['ELAK BAU HAPAK', 92, RED]], { bg: YELLOW, w: 860 }), 540, 1260, T(11.3), { from: 'bottom', z: 4 });
    confetti(15, [white, star]);
  });

  scene('tip4', CORAL, 'rgba(120,10,0,.2)', a => {
    tipNo(4, a);
    typed('SERVIS IKUT JADUAL', 300, 100, a + .15);
    put(pic('ac09', 250), 540, 560, a + .15, { from: 'right', sfx: 'whooshes' });
    put(sticker(person(NAVY), 520, 8), 290, 970, a + .3, { from: 'left', sfx: null, z: 2 });
    prop(wrench(), 500, 940, a + .6, { rot: .7 });
    put(calendar('12', 'BULAN', NAVY), 790, 870, T(14.0), { from: 'slap', sfx: 'dings', z: 4 });
    put(card([['Pelan LG Subscribe:', 46, INK, 'Black'], ['juruteknik LG datang', 46, INK, 'Black'], ['ke rumah anda', 46, INK, 'Black']], { w: 660 }), 540, 1310, T(13.6), { from: 'bottom', z: 4 });
    confetti(16, [white, star]);
  });

  scene('produk', '#8a0f2c', 'rgba(0,0,0,.22)', a => {
    put(logo(120), 540, 140, a + .05, { from: 'slap', sfx: 'stamps' });
    typed('LG DUALCOOL', 320, 120, T(16.8));
    typed('DUAL INVERTER', 470, 80, T(17.7), { bg: YELLOW });
    put(pic('ac09', 340), 540, 710, a + .1, { from: 'left', sfx: 'whooshes', t1: T(18.6) });
    put(pic('ac09_open', 340), 540, 710, T(18.6), { sfx: 'whooshes' });
    wind(400, T(18.8));
    [['SEJUK CEPAT', 18.7, 290, 1170], ['JIMAT ELEKTRIK', 19.45, 780, 1170], ['IONIZER++', 19.8, 290, 1280], ['AUTO CLEANING', 20.05, 780, 1280], ['WI-FI ThinQ', 20.35, 290, 1390], ['kW MANAGER', 20.6, 780, 1390]]
      .forEach(([s, v, x, y]) => put(label(s, 56, { max: 450 }), x, y, T(v), { from: x < 540 ? 'left' : 'right', sfx: 'snaps', z: 4 }));
    prop(phone(), 920, 930, T(20.6), { rot: .15, scale: .8 }); prop(flake, 120, 930, T(18.9)); prop(bolt(), 120, 560, T(19.5), { scale: .7 });
    confetti(17, [white, star]);
  });

  scene('harga', '#a90a28', 'rgba(0,0,0,.2)', a => {
    typed('HARGA PROMO', 190, 130, a + .05);
    put(label('BAYARAN SEBULAN · SAMPAI 31 MAC 2027', 46, { bg: INK, fg: YELLOW }), 540, 335, a + .4, { z: 4 });
    P.forEach(([hp, m, now, was], i) => {
      const y = 540 + i * 232, t0 = T(22.75) + i * .3;
      put(paper(990, 200, PAPER, 90 + i, 'lr'), 540, y, t0, { from: i % 2 ? 'right' : 'left', sfx: 'snaps' });
      put(pic(m, 118, 6), 235, y - 28, t0 + .08, { z: 2, sfx: null });
      put(block([[hp, 58, INK]], 160), 235, y + 68, t0 + .1, { z: 3, sfx: null });
      put(card([[`asal RM${was}`, 34, '#6d6670', 'Black']], { bg: '#eee6d6' }), 530, y, t0 + .16, { z: 3, sfx: null });
      put(card([[`RM${now}`, 118, RED]], { bg: YELLOW, w: 290, pad: 14 }), 850, y, t0 + .2, { from: 'slap', sfx: 'dings', z: 4 });
    });
    doodle(ellipse(850, 540, 168, 112), T(23.9), { color: GREEN, width: 14 });
    put(card([['Kontrak 5 tahun · servis setiap 12 bulan', 34, INK, 'Black']]), 540, 1405, a + .8, { sfx: null, z: 4 });
    confetti(18, [star, white]);
  });

  scene('combo', GREEN, 'rgba(0,30,10,.22)', a => {
    typed('AMBIL 2 UNIT+', 190, 120, a + .05);
    put(pic('ac09', 170, 8), 295, 400, a + .2, { from: 'left', sfx: 'whooshes' });
    put(pic('ac12', 170, 8), 785, 400, a + .35, { from: 'right', sfx: 'whooshes' });
    put(card([[`-RM${off}`, 190, '#fff'], ['SETIAP UNIT, SETIAP BULAN', 46, '#fff', 'Black']], { bg: RED, w: 760 }), 540, 690, T(27.0), { from: 'slap', sfx: 'stamps', z: 5 });
    put(card([['1.0HP, 1 UNIT', 40, INK, 'Black'], [`RM${P[0][2]}`, 120, '#6d6670']], { w: 380 }), 280, 1060, T(28.14), { from: 'left' });
    doodle([[160, 1085], [400, 1055]], T(28.5), { color: RED, width: 16 });
    put(card([['2 UNIT ATAS', 40, INK, 'Black'], [`RM${P[0][2] - off}`, 170, RED]], { bg: YELLOW, w: 420 }), 780, 1060, T(28.6), { from: 'slap', sfx: 'dings', z: 4 });
    put(card([['seunit, sebulan', 52, INK, 'Black'], [`2 unit 1HP = RM${2 * (P[0][2] - off)} sebulan`, 52, GREEN, 'Black']], { w: 860 }), 540, 1330, T(28.75), { from: 'bottom' });
    [[90, 640], [990, 700], [500, 1060]].forEach(([x, y], i) => prop(star, x, y, T(28.7) + i * .12, { scale: i === 2 ? .7 : 1 }));
    confetti(19, [star, white]);
  });

  scene('kira', NAVY, 'rgba(120,150,255,.14)', a => {
    typed('KIRAAN COMBO', 180, 116, a);
    put(label('JUMLAH BAYARAN SEBULAN', 46, { bg: YELLOW }), 540, 325, a + .2, { z: 4 });
    put(paper(990, 640, CREAM, 77, 'trbl'), 540, 740, a, { from: 'bottom', sfx: 'whooshes' });
    const X = [165, 400, 640, 880];
    const cell = (s, i, y, size, fg, t0, sfx = null) => put(block([[s, size, fg]], width(s, size)), X[i], y, t0, { z: 3, sfx });
    ['HP', '1 UNIT', '2 UNIT', '3 UNIT'].forEach((s, i) => cell(s, i, 495, 52, NAVY, a + .1));
    P.forEach(([hp, , now], r) => {
      const y = 625 + r * 118, t0 = a + .25 + r * .3;
      cell(hp, 0, y, 58, INK, t0, 'snaps');
      cell(`RM${now}`, 1, y, 58, '#6d6670', t0 + .06);
      cell(`RM${2 * (now - off)}`, 2, y, 74, RED, t0 + .12);
      cell(`RM${3 * (now - off)}`, 3, y, 74, RED, t0 + .18, 'dings');
    });
    put(card([[`2 & 3 UNIT dah tolak RM${off} setiap unit`, 40, INK, 'Black']], { bg: YELLOW, w: 900, pad: 16 }), 540, 1125, a + 1.5, { z: 4 });
    put(card([['CAMPUR HP PUN BOLEH', 46, NAVY], [`1.0HP + 1.5HP = RM${P[0][2] - off + P[1][2] - off}`, 68, RED]], { w: 860 }), 540, 1265, a + 2.3, { from: 'left', sfx: 'whooshes', z: 4 });
    put(card([[`*Tertakluk kelulusan & terma LG Subscribe`, 30, INK, 'Black'], [`Servis setiap 6 bulan: tambah RM${F.plan6Extra} seunit`, 30, INK, 'Black']], { w: 860, pad: 14 }), 540, 1400, a + 2.6, { sfx: null, z: 4 });
    prop(coin(), 80, 200, a + 1.0, { scale: .7 }); prop(coin(), 1000, 210, a + 1.2, { scale: .7 });
    confetti(20, [star], 6);
  });

  scene('subscribe', CREAM, 'rgba(192,12,44,.17)', a => {
    put(logo(140), 540, 160, a + .05, { from: 'slap', sfx: 'stamps' });
    typed('KELEBIHAN', 345, 120, a + .3);
    const tk = tick();
    [['TANPA DEPOSIT*', 34.4], ['PASANG ASAS PERCUMA*', 35.3], ['SERVIS BERKALA TERMASUK', 36.3], ['WARANTI 5 TAHUN', 36.6], ['JADI MILIK ANDA*', 37.0]].forEach(([s, v], i) => {
      const y = 540 + i * 140;
      put(strip(s, i), 540, y, T(v), { from: 'left', sfx: 'snaps' });
      put(tk, 150, y, T(v) + .12, { z: 2, sfx: 'dings', scale: .85 });
    });
    put(pic('ac09', 170, 8), 330, 1300, a + .5, { from: 'left', sfx: null });
    prop(wrench(), 690, 1300, a + .9, { rot: .6, scale: .7 }); prop(star, 880, 1270, a + 1.2);
    put(card([['*Tertakluk pelan & terma. Paip / kerja tambahan dikenakan caj.', 30, INK, 'Black']], { pad: 14, w: 980 }), 540, 1415, a + .8, { sfx: null, z: 4 });
    confetti(21, [star], 6);
  });

  scene('cta', '#a90a28', 'rgba(0,0,0,.2)', a => {
    put(logo(120), 540, 140, a + .05, { from: 'slap', sfx: 'stamps' });
    typed('JOM WALK IN!', 320, 130, a + .1);
    put(card([['LG KIPMALL BANGI', 100, RED], ['Lot L2-33A, Level 2', 46, INK, 'Black']], { w: 940 }), 540, 530, a + .5, { from: 'left', sfx: 'whooshes' });
    put(pic('ac09', 230), 540, 775, a + .6, { from: 'right', sfx: null });
    put(card([['ISI FORM BIRU', 124, '#fff'], ['DEKAT BAWAH', 90, YELLOW]], { bg: BLUE, w: 860 }), 540, 1045, T(40.3), { from: 'slap', sfx: 'stamps', z: 5 });
    const arrow = bigArrow();
    [260, 540, 820].forEach((x, i) => put(arrow, x, 1360, T(40.7) + i * .12, { from: 'top', float: 34, sfx: 'bounces', z: 4, scale: x === 540 ? 1 : .7, seed: i }));
    put(card([['Muslimin Nading · LG Subscribe', 40, INK, 'Black']]), 540, 1575, a + 1.0, { sfx: null, z: 6 });
    confetti(22, [star, white]);
  });

  for (const s of SCENES) s.items.sort((p, q) => p.z - q.z || p.i - q.i);
}

// ------------------------------------------------------------------ captions: typed on the voice, one click per letter
let CAPS;
const CAP_Y = 1540;
const NO_CAPS = ['cta'];
function buildCaptions() {
  CAPS = F.captions.split('|').map(text => {
    const ws = text.trim().split(/\s+/).map(w => {
      const m = w.match(/^(.*)@([\d.]+)(?:-([\d.]+))?$/);
      return { text: m[1].replaceAll('~', ' '), a: T(+m[2]), b: m[3] ? T(+m[3]) : 0 };
    });
    const str = ws.map(w => w.text).join(' '), size = fit(str, 56, 'Type', 880), tw = width(str, size, 'Type');
    let n = 0;
    ws.forEach((w, i) => {
      w.from = n; n += w.text.length + 1;
      w.gap = Math.min(.05, ((ws[i + 1]?.a ?? w.b) - w.a) / w.text.length);
      for (let k = 0; k < w.text.length; k++) cue('typing', w.a + k * w.gap);
    });
    return { ws, str, size, tw, strip: paper(tw + 60, size * 1.7, PAPER, str.length, 'lr'), a: ws[0].a - .06, b: ws.at(-1).b + .35 };
  });
  CAPS.forEach((c, i) => { if (CAPS[i + 1]) c.b = Math.min(c.b, CAPS[i + 1].a); });
}
function captions(t, id) {
  const c = !NO_CAPS.includes(id) && CAPS.find(c => t >= c.a && t < c.b);
  if (!c) return;
  let shown = 0;
  for (const w of c.ws) if (t >= w.a) shown = w.from + Math.min(w.text.length, Math.floor((t - w.a) / w.gap) + 1);
  g.save(); g.translate(540, CAP_Y);
  g.drawImage(c.strip, -c.strip.width / 2, -c.strip.height / 2);
  g.font = F3(c.size, 'Type'); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK;
  g.fillText(c.str.slice(0, shown), -c.tw / 2, 3);
  g.restore();
  BOXES.push({ name: 'caption', x0: 540 - c.tw / 2 - 30, y0: CAP_Y - c.size * .85, x1: 540 + c.tw / 2 + 30, y1: CAP_Y + c.size * .85 });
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
  const starts = Object.entries(F.scenes).map(([id, v]) => [id, id === 'hook' ? 0 : T(v)]);
  S = Object.fromEntries(starts.map(([id, a], i) => [id, { a, b: i + 1 < starts.length ? starts[i + 1][1] : DUR }]));
  cues = { pops: [], whooshes: [], bounces: [], dings: [], splashes: [], stamps: [], typing: [], coins: [], snaps: [] };
  const fonts = { Anton: 'anton.ttf', Black: 'display.otf', UI: 'ui.otf', Type: 'type.ttf' };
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
