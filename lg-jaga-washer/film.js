// The whole film is one function of time: seek(t). Paper is thrown on from below, settles with a little overshoot and
// sways on 3-frame holds. Scene changes are torn sheets. Timings are the voice-over's own word times, mapped by T().
const DUR = 50, LEAD = .2, GAP = .8, $ = i => document.getElementById(i);
const CUTV = [5.1, 10.54, 15.0, 20.66, 24.58, 30.84, 36.78];                 // voice time; film.json pieces must match
const T = v => v + LEAD + GAP * CUTV.filter(c => v >= c).length;
const CUTS = CUTV.map((c, i) => c + LEAD + GAP * i + GAP / 2);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p, P = (t, a, d) => cl((t - a) / d);
const si = p => .5 - Math.cos(Math.PI * p) / 2;
const back = (p, s = 1.15) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const hold = t => Math.floor(t * 10 + 1e-6) / 10, sway = (t, k, a = .5, f = .5) => a * Math.sin(2 * Math.PI * f * hold(t) + k * 1.7);
const cues = { whooshes: [], pops: [], bounces: [], snaps: [], dings: [], splashes: [], stamps: [], typing: [], coins: [] };

// ---------------------------------------------------------------- markup
const img = (id, src, w = 0, h = 0) => `<img class="pc" id="${id}" src="${src}" data-w="${w}" data-h="${h}" alt="">`;
const bg = (src, style = '') => `<img class="bg" src="assets/skill/${src}" style="${style}" alt="">`;
const sheet = (id, name, h) => img(id, `assets/skill/${name}.webp`, 1400, h);
const letters = s => [...s].map(c => `<i>${c}</i>`).join('');

// every piece: [markup, x, y, voice time it lands, options]
const S = [];
const scene = (back_, items) => S.push({ back: back_, items });
let n = 0;
const tag = (text, x, y, w, h, size, v, c = '', o = {}) => [`<div class="pc tag ${c}" data-w="${w}" data-h="${h}" style="font-size:${size}px">${letters(text)}</div>`, x, y, v, o];
const pic = (file, x, y, w, h, v, o = {}) => [`<div class="pc card" data-w="${w}" data-h="${h}"><img src="assets/fig/${file}" alt=""></div>`, x, y, v, { sfx: 'whooshes', ...o }];
const row = (mark, text, y, v, o = {}, h = 110, size = 46, cls = '') => [`<div class="pc row ${cls}" data-w="940" data-h="${h}" style="font-size:${size}px"><b>${mark}</b><span>${text}</span></div>`, 540, y, v, { sfx: 'snaps', ...o }];
const st = (name, x, y, v, o = {}) => [img('', `assets/st/${name}.webp`), x, y, v, { sfx: 'bounces', ...o }];
const models = (text, v) => tag(text, 540, 180, 1000, 72, 32, v, 'cream flat', { sfx: null, dy: -300 });
const ALL = 'FX1411R5WR · F2515RNTKAR · WT1410NHB · WT2520NHEGR';

scene(bg('sky.jpg', 'filter:brightness(.8) saturate(1.15)'), [                          // hook
  st('wt1410', 175, 1050, .1), st('wt2520', 905, 1050, .5, { sfx: null }), st('fx1411', 540, 895, 1.36), st('f2515', 540, 1330, 1.6, { sfx: null }),
  tag('WT1410NHB', 180, 1395, 320, 74, 42, .3, 'ink', { sfx: null }), tag('WT2520NHEGR', 890, 1395, 360, 74, 42, .7, 'ink', { sfx: null }),
  tag('FX1411R5WR', 540, 1110, 340, 74, 42, 1.5, 'ink', { sfx: null }), tag('F2515RNTKAR', 540, 1545, 360, 74, 42, 1.75, 'ink', { sfx: null }),
  tag('TAK NAK BERBAU?', 540, 595, 960, 150, 90, 3.84, 'red', { r: -4, sfx: 'stamps', d: .4 }),
]);
scene(bg('watercolor.jpg'), [                                                           // after every wash
  models(ALL, 5.2),
  tag('LEPAS SETIAP BASUH', 540, 340, 980, 140, 76, 5.2, 'red', { r: -2 }),
  pic('care.png', 540, 750, 860, 600, 5.6),
  row(1, 'Keluarkan baju terus', 1160, 6.4), row(2, 'Lap pintu &amp; getah pintu', 1300, 7.76), row(3, 'Biar pintu renggang sikit', 1440, 9.04),
]);
scene(bg('bluepaper.jpg'), [                                                            // monthly
  models(ALL, 10.56),
  tag('SEBULAN SEKALI', 540, 320, 860, 130, 84, 10.56, '', { r: 2 }),
  tag('TUB CLEAN · drum kosong', 540, 480, 960, 110, 58, 11.44, 'ink'),
  row('▶', 'FX1411: tahan Rinse 3 saat → Start', 625, 11.9, {}, 100, 40),
  row('▶', 'F2515: pilih Tub Clean → Start', 740, 12.15, {}, 100, 40),
  row('▶', 'WashTower: butang Tub Clean → Start', 855, 12.4, {}, 100, 40),
  tag('dah berbau? seminggu sekali, 3 minggu', 540, 965, 940, 78, 38, 12.9, 'red flat', { r: -1, sfx: 'stamps', d: .4 }),
  pic('drawer.svg', 540, 1230, 860, 400, 13.2),
  tag('CUCI LACI SABUN · 1–2x sebulan', 540, 1475, 940, 96, 44, 13.5, 'cream'),
]);
scene(bg('desk.jpg'), [                                                                 // every six months
  models(ALL, 15.04),
  tag('6 BULAN SEKALI', 540, 320, 860, 130, 84, 15.04, 'red', { r: -2 }),
  pic('pump.svg', 540, 650, 860, 470, 16.0),
  tag('DRAIN PUMP FILTER', 540, 905, 720, 96, 58, 16.4, '', { r: 1 }),
  pic('inlet.png', 540, 1140, 860, 350, 17.3),
  tag('INLET FILTER', 540, 1330, 560, 96, 58, 17.6, '', { r: -1 }),
  tag('CABUT PLUG DULU', 295, 1470, 470, 96, 42, 18.64, 'ink', { r: -3, sfx: 'stamps', d: .4 }),
  tag('TUNGGU AIR SEJUK', 800, 1470, 490, 96, 42, 19.56, 'ink', { r: 3, sfx: 'stamps', d: .4 }),
]);
scene(bg('watercolor.jpg', 'filter:hue-rotate(160deg) saturate(.7) brightness(.95)'), [ // washer dryer
  models('FX1411R5WR · F2515RNTKAR', 20.68),
  tag('WASHER DRYER', 540, 320, 780, 130, 84, 20.68, 'ink', { r: 2 }),
  st('fx1411', 300, 640, 20.75), st('f2515', 780, 640, 20.95, { sfx: null }),
  tag('TAK ADA LINT FILTER', 540, 920, 960, 130, 72, 21.39, 'red', { r: -2, sfx: 'stamps', d: .4 }),
  pic('brush.svg', 540, 1170, 860, 330, 22.56),
  tag('habuk kain masuk pump filter', 540, 1360, 820, 80, 42, 22.8, 'cream flat'),
  tag('JANGAN SKIP!', 540, 1475, 700, 120, 82, 23.68, '', { r: -3, sfx: 'dings', d: .4 }),
]);
scene(bg('bluepaper.jpg', 'filter:hue-rotate(-30deg)'), [                               // washtower lint
  models('WASHTOWER: WT1410NHB · WT2520NHEGR', 24.6),
  tag('LINT FILTER', 540, 320, 720, 130, 84, 24.6, '', { r: -2 }),
  pic('lint.svg', 540, 760, 900, 660, 25.0),
  row(1, 'DALAM: sebelum &amp; lepas guna', 1190, 26.24),
  row(2, 'LUAR: setiap 10 kali kering', 1330, 29.32),
  tag('keringkan dulu, baru pasang semula', 540, 1465, 900, 84, 40, 30.2, 'ink flat'),
]);
scene(bg('desk.jpg', 'filter:sepia(.35) saturate(1.4) hue-rotate(-12deg)'), [           // condenser + drum
  models('WASHTOWER: WT1410NHB · WT2520NHEGR', 30.88),
  tag('SEBULAN / 30x KERING', 540, 320, 980, 130, 74, 30.88, 'red', { r: 2 }),
  pic('water.png', 540, 670, 620, 500, 31.76),
  row(1, 'Cabut 2 lint filter', 1000, 31.3),
  row(2, 'Tuang 1 liter air, perlahan', 1125, 32.08),
  row(3, 'Pasang filter → Condenser Care → Start', 1250, 33.48, {}, 110, 38),
  row(4, 'Lepas tu: Drum Clean / Drum Care', 1375, 34.76, {}, 110, 40),
  tag('WT2520: Settings › Dryer Additional Settings', 540, 1490, 940, 70, 34, 34.3, 'cream flat', { sfx: null }),
]);
scene(bg('sky.jpg', 'filter:brightness(.75) saturate(1.1)'), [                          // recap + CTA
  tag('SAVE VIDEO NI!', 540, 250, 860, 140, 88, 36.84, '', { r: -2, sfx: 'bounces' }),
  row('✓', 'Lepas basuh: lap, buka pintu', 410, 36.9, {}, 108, 44, 'ok'),
  row('✓', 'Sebulan: Tub Clean + laci sabun', 530, 37.05, {}, 108, 44, 'ok'),
  row('✓', '6 bulan: pump + inlet filter', 650, 37.2, {}, 108, 44, 'ok'),
  row('✓', 'WashTower: lint filter setiap guna', 770, 37.35, {}, 108, 44, 'ok'),
  row('✓', 'WashTower: Condenser Care tiap bulan', 890, 37.5, {}, 108, 40, 'ok'),
  row('✓', 'WashTower: lap sensor tiap 6 bulan', 1010, 37.65, {}, 108, 42, 'ok'),
  tag('ADA SOALAN?', 540, 1145, 640, 110, 70, 37.76, 'cream', { r: 2 }),
  tag('LG SUBSCRIBE', 540, 1280, 880, 130, 92, 38.88, 'ink', { r: -1, sfx: 'dings' }),
  tag('KIPMALL BANGI', 540, 1435, 960, 160, 100, 39.76, 'red', { r: 1, sfx: 'coins' }),
]);

$('root').innerHTML = S.map((s, i) => {
  const extra = i === 0 ? sheet('bt', 'black_top', 1200) + sheet('bb', 'black_bot', 2000) + '<div class="title" id="t1">' + ['JAGA MESIN', 'BASUH LG'].map(letters).join('<br>') + '</div>' : '';
  s.items.forEach(it => { it.id = 'p' + n++; it[0] = it[0].replace('class="pc', `id="${it.id}" class="pc`).replace('id="" ', ''); });
  return `<div class="scene" id="s${i}">${s.back}${extra}${s.items.map(it => it[0]).join('')}</div>`;
}).join('') + '<div class="scene" id="top" style="visibility:visible">' + sheet('shc', 'sheet_cream', 2760) + sheet('shb', 'sheet_blue', 2760) + '</div>';

// ---------------------------------------------------------------- motion
function put(id, x, y, s = 1, r = 0, o = 1) {
  const e = $(id), w = +e.dataset.w, h = +e.dataset.h;
  e.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
  e.style.opacity = o; e.style.visibility = o > .002 ? 'inherit' : 'hidden';
}
const spring = x => x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(13 * x);
function bounce(list, t, t0, gap, wave = 2) {                                      // letters drop in one by one
  list.forEach((e, i) => {
    const x = t - t0 - i * gap, k = spring(x), sq = x > 0 ? .28 * Math.exp(-7 * x) * Math.sin(20 * x) : 0;
    e.style.opacity = x > 0 ? 1 : 0;
    e.style.transform = `translateY(${((1 - k) * -90 + wave * Math.sin(t * 5 - i * .55)).toFixed(2)}px) scale(${(1 + sq).toFixed(3)},${(1 - sq).toFixed(3)})`;
  });
}
CUTS.forEach(c => cues.whooshes.push(c));
S.forEach(s => s.items.forEach(([, , , v, { sfx = 'pops' }]) => sfx && cues[sfx].push(+(T(v) + .1).toFixed(3))));

function seek(t) {
  const now = CUTS.filter(c => t >= c).length;
  S.forEach((s, i) => {
    $('s' + i).style.visibility = i === now ? 'visible' : 'hidden';
    if (i !== now) return;
    s.items.forEach((it, k) => {
      const [, x, y, v, { r = 0, d = .55, dy = 500 }] = it, t0 = T(v) - (i === 0 && v < .2 ? .5 : 0), p = P(t, t0, d), b = back(p);
      put(it.id, x, y + dy * (1 - b), 1, r + 10 * (1 - b) + sway(t, k + i), p > 0 ? 1 : 0);
      const e = $(it.id);
      if (e.classList.contains('tag')) bounce(e.querySelectorAll('i'), t, t0 + .1, Math.min(.022, .3 / e.children.length));
    });
  });
  if (now === 0) {
    const g = lerp(.35, 1, si(P(t, 0, .7)));
    put('bt', 540, 420 - 190 * g - 600, 1, -3); put('bb', 540, 1660 + 150 * g + 1000, 1, -3);
    bounce(document.querySelectorAll('#t1 i'), t, .02, .035, 5);
  }
  // torn sheets cover the frame, the scene changes under them, they leave
  [['shc', 0], ['shb', 1]].forEach(([id, odd]) => {
    const c = CUTS.find((c, i) => i % 2 === odd && Math.abs(t - c) < .42);
    if (c === undefined) return put(id, 540, -5000, 1, 0, 0);
    put(id, 540, lerp(odd ? -1420 : 3340, odd ? 3340 : -1420, si(P(t, c - .42, .84))), 1, odd ? -2 : 2);
  });
}

async function build() {
  await Promise.all([...document.images].map(e => e.decode().catch(() => { throw new Error('image did not load: ' + e.getAttribute('src')); })));
  document.querySelectorAll('img.pc').forEach(e => { if (!+e.dataset.w) { e.dataset.w = e.naturalWidth; e.dataset.h = e.naturalHeight; } });
  document.querySelectorAll('.pc').forEach(e => { e.style.width = e.dataset.w + 'px'; e.style.height = e.dataset.h + 'px'; });
  await document.fonts.ready;
  seek(0);
  return { DUR, cues };
}
// text check: a tag or row that spills out of its own box
function problems() {
  return [...document.querySelectorAll('.tag,.row')].filter(e => e.scrollWidth > +e.dataset.w + 2 || e.scrollHeight > +e.dataset.h + 2).map(e => 'text spills: ' + e.textContent);
}
