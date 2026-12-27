// The whole film is one function of time: seek(t). Scene cuts and every pop hang on the voice-over's word times (vo.js).
const DUR = VO.dur, C = VO.clips, $root = document.getElementById('root');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), P = (t, a, d) => cl((t - a) / d), lerp = (a, b, p) => a + (b - a) * p;
const back = (p, s = 1.7) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const out3 = p => 1 - Math.pow(1 - p, 3), io = p => .5 - Math.cos(Math.PI * p) / 2;
const rnd = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
const cues = { whooshes: [], pops: [], bounces: [], snaps: [], dings: [], splashes: [], stamps: [], typing: [], coins: [] };
const updates = [], texts = [];
const el = (parent, cls, html = '', css = '') => {
  const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = css; parent.appendChild(d); return d;
};
const word = (clip, re) => (C[clip].w.find(w => re.test(w[0])) || C[clip].w[0])[1];

// ---------------------------------------------------------------- pieces
function scene(a, b, bg, { zoom = [1.02, 1.12], pan = 0, filter = '' } = {}) {
  const s = el($root, 'scene');
  if (bg) {
    const i = document.createElement('img'); i.className = 'bg'; i.src = `assets/${bg}.jpg`; i.style.filter = filter; s.appendChild(i);
    updates.push(t => { const p = io(P(t, a, b - a)); i.style.transform = `translateX(${pan * (p - .5)}px) scale(${lerp(zoom[0], zoom[1], p)})`; });
  }
  updates.push(t => s.style.display = t >= a && t < b ? '' : 'none');
  return s;
}

// character sticker; `who[i]` is the voice whose envelope drives mouth i (the patch is the CLOSED mouth)
function actor(parent, name, { x, y, h, at = 0, from = [0, 500], who = [], smile = false, sfx = 'bounces', rot = 0, walk = false }) {
  const m = META[name], d = el(parent, 'ch', `<img src="assets/st/${name}.webp">`);
  const mouths = m.m.map(([mx, my, mw, mh], i) => {
    const im = document.createElement('img'); im.src = `assets/st/${name}-m${i}.png`; im.style.cssText = `left:${mx}px;top:${my}px`; d.appendChild(im); return im;
  });
  if (sfx) cues[sfx].push(at);
  const s = h / m.h;
  updates.push(t => {
    const q = P(t, at, walk ? .75 : .6), p = walk ? out3(q) : back(q, 1.3), on = VO.env;
    d.style.visibility = t >= at ? '' : 'hidden';
    mouths.forEach((im, i) => {
      const e = who[i] && on[who[i]][Math.floor(t * 30)], open = e ? Math.floor(t * 11) % 3 !== 0 : smile;
      im.style.visibility = open ? 'hidden' : '';
    });
    const talk = who.some(w => w && on[w][Math.floor(t * 30)]);
    const step = walk && q < 1 ? Math.abs(Math.sin(q * Math.PI * 5)) : 0;
    const bob = -step * 30 - (talk ? Math.abs(Math.sin(t * 9)) * 9 : 0), breathe = 1 + Math.sin(t * 2.6 + x) * .006;
    const lean = rot * (1 - p) + Math.sin(t * 1.4 + x) * .5 + (step ? Math.sin(q * Math.PI * 5) * 2.5 : 0);
    d.style.transform = `translate(${x - m.w * s / 2 + from[0] * (1 - p)}px,${y - h * breathe + from[1] * (1 - p) + bob}px) scale(${s},${s * breathe}) rotate(${lean}deg)`;
  });
  return d;
}

// bouncing label centred on (x, y)
function tag(parent, text, x, y, at, { cls = '', size = 0, r = 0, sfx = 'pops', end = 1e9, big = false } = {}) {
  const d = el(parent, `${big ? 'big' : 'tag'} ${cls}`, text, size ? `font-size:${size}px` : '');
  if (sfx) cues[sfx].push(at);
  texts.push(d);
  updates.push(t => {
    const p = P(t, at, .45), s = p ? back(p, 2.6) : 0;
    d.style.visibility = t >= at && t < end ? '' : 'hidden';
    d.style.transform = `translate(${x - d.offsetWidth / 2}px,${y - d.offsetHeight / 2 + Math.sin(t * 3 + x) * 4}px) rotate(${r + Math.sin(t * 2 + y) * .8}deg) scale(${s})`;
  });
  return d;
}

// word-by-word kinetic captions
function captions(parent, clip, max = 3) {
  const chunks = [[]];
  for (const w of C[clip].w) {
    const c = chunks[chunks.length - 1]; c.push(w);
    if (c.length >= max || /[.!?,]$/.test(w[0])) chunks.push([]);
  }
  const list = chunks.filter(c => c.length);
  list.forEach((c, k) => {
    const d = el(parent, 'cap', c.map(w => `<span>${w[0]}</span>`).join(''));
    const a = c[0][1], b = k + 1 < list.length ? list[k + 1][0][1] : C[clip].b + .25;
    updates.push(t => {
      d.style.display = t >= a && t < b ? '' : 'none';
      [...d.children].forEach((s, i) => {
        const on = t >= c[i][1];
        s.className = on && t < c[i][2] + .08 ? 'on' : '';
        s.style.transform = `translateY(${on ? -14 * Math.sin(Math.PI * P(t, c[i][1], .22)) : 0}px) scale(${on ? back(P(t, c[i][1], .25), 3) * .15 + .85 : .85})`;
      });
    });
  });
}

// product in a glass showcase, turning in 3D
function card(parent, { x, y = 330, w = 490, img, name, model, price, l1, l2, ask }, at) {
  const d = el(parent, 'card', `<img src="assets/prod/${img}-c.jpg"><div class="nm">${name}</div><div class="md">${model}</div>` +
    `<div class="pr">${ask ? '<i>TANYA HARGA</i>' : `<small>RM</small>${price}<small>/bulan</small>`}</div><div class="l1">${l1}</div><div class="l2">${l2}</div><div class="glint"></div>`, `width:${w}px`);
  cues.snaps.push(at); cues.dings.push(at + .45);
  texts.push(...d.querySelectorAll('.pr,.l1,.l2'));
  updates.push(t => {
    const p = P(t, at, .7), s = p ? lerp(.35, 1, back(p, 1.5)) : 0;
    d.style.visibility = t >= at ? '' : 'hidden';
    d.style.transform = `translate(${x}px,${y + (1 - out3(p)) * 260 + Math.sin(t * 2 + x) * 5}px) perspective(1500px) rotateY(${(1 - back(p, 1.2)) * -85 + Math.sin(t * 1.3 + x) * 3}deg) scale(${s})`;
    d.querySelector('.glint').style.transform = `translateX(${lerp(-140, w + 80, io(P(t, at + .55, .7)))}px) rotate(18deg)`;
  });
}

function confetti(parent, at, n = 70) {
  const col = ['#ffd23f', '#c8102e', '#fbf7ee', '#ff7eb3', '#41c7c7'];
  for (let i = 0; i < n; i++) {
    const d = el(parent, 'bit', '', `background:${col[i % 5]}`);
    updates.push(t => {
      const u = t - at - rnd(i) * 1.2;
      d.style.visibility = u > 0 ? '' : 'hidden';
      d.style.transform = `translate(${rnd(i + 7) * 1080 + Math.sin(u * 3 + i) * 40}px,${-60 + u * (330 + rnd(i + 3) * 330)}px) rotate(${u * 300 * (rnd(i + 5) - .5)}deg) rotateX(${u * 400}deg)`;
    });
  }
}

// torn paper wipe: covers the screen exactly at time `at`
function wipe(at, color, i) {
  const edge = (x0, dir, k) => Array.from({ length: 27 }, (_, j) => [x0 + rnd(k * 40 + j) * 60 * dir, j * 2000 / 26]);
  const pts = dx => [...edge(130 + dx, -1, i), ...edge(1370 - dx, 1, i + 9).reverse()].map(p => `${p[0]}px ${p[1]}px`).join(',');
  const d = el($root, 'sheet', `<div style="background:#fbf7ee;clip-path:polygon(${pts(-55)})"></div><div style="background:${color};clip-path:polygon(${pts(0)})"></div>`, 'z-index:50');
  cues.whooshes.push(at - .05);
  updates.push(t => {
    const p = (t - at) / .28;
    d.style.display = Math.abs(p) < 1 ? '' : 'none';
    d.style.transform = `translateX(${-210 + Math.sign(p) * -Math.pow(Math.abs(p), 2) * 1500}px)`;
  });
}

// ---------------------------------------------------------------- film
const CUT = { home: C.husband.a - .3, host: C.intro.a - .2, rooms: ['living', 'kitchen', 'laundry', 'water', 'bedroom'].map(k => C[k].a - .2),
  perks: C.perks.a - .2, happy: C.kami_h.a - .22, cta: C.close.a - .1 };

{ // 1 · kenduri kahwin
  const s = scene(0, CUT.home, 'bg_wedding', { zoom: [1.16, 1.02] });
  actor(s, 'couple_wed', { x: 540, y: 1860, h: 1220, at: .15, from: [0, 700], smile: true });
  confetti(s, .5);
  tag(s, 'KENDURI KAHWIN', 540, 230, .35, { cls: 'gold', size: 78, r: -2 });
  tag(s, 'SAH!', 540, 420, 1.35, { big: true, size: 230, r: -5, sfx: 'stamps' });
  tag(s, 'Pengantin baru', 540, 1620, 2.1, { cls: 'red', size: 66, sfx: 'dings' });
}

{ // 2 · rumah baru, kosong
  const s = scene(CUT.home, CUT.host, 'bg_empty', { zoom: [1.02, 1.2], pan: 90 });
  actor(s, 'couple_confused', { x: 540, y: 1810, h: 1060, at: CUT.home + .1, from: [-600, 0], who: ['husband', null] });
  const w = re => word('husband', re), peti = w(/^Peti/);
  tag(s, 'RUMAH BARU', 540, 200, CUT.home + .15, { cls: 'navy', end: C.husband.a + .1, sfx: null });
  tag(s, 'ALAMAK!', 540, 250, C.husband.a + .05, { big: true, size: 190, r: -6, sfx: 'stamps', end: peti });
  tag(s, 'Rumah dah ada ✓', 540, 440, w(/^Rumah/), { cls: 'green', end: peti });
  tag(s, 'Barang elektrik ✗', 540, 580, w(/^barang/), { cls: 'red', r: 2, end: peti });
  tag(s, 'PETI AIS?', 290, 250, peti, { cls: 'gold', r: -6 });
  tag(s, 'MESIN BASUH?', 760, 370, w(/^mesin/), { r: 5 });
  tag(s, 'AIRCOND?', 300, 500, w(/^aircond/), { cls: 'red', r: 4 });
  tag(s, 'PENAPIS AIR?', 750, 620, w(/^penapis/), { cls: 'navy', r: -5 });
  tag(s, '???', 130, 830, w(/^Mana/), { big: true, cls: 'gold', size: 150, r: -14 });
  tag(s, '???', 950, 900, w(/^Korang/), { big: true, cls: 'gold', size: 150, r: 14, sfx: 'bounces' });
  captions(s, 'husband');
}

{ // 3 · Jannah muncul
  const a = CUT.host, b = CUT.rooms[0], s = scene(a, b, 'bg_empty', { zoom: [1.25, 1.1], filter: 'blur(7px) brightness(.8)' });
  const sun = el(s, '', '', 'left:-660px;top:0;width:2400px;height:2400px;border-radius:50%;background:repeating-conic-gradient(rgba(200,16,46,.85) 0 9deg,rgba(255,210,63,.85) 9deg 18deg)');
  updates.push(t => sun.style.transform = `rotate(${t * 14}deg) scale(${back(P(t, a, .6), 1.2)})`);
  actor(s, 'presenter', { x: 560, y: 1880, h: 1290, at: a + .12, from: [900, 0], rot: 25, who: ['jannah'] });
  tag(s, 'JANGAN PENING!', 540, 210, C.intro.a, { big: true, size: 128, r: -3, sfx: 'stamps' });
  tag(s, 'NURUL JANNAH', 540, 380, word('intro', /^Nurul/), { cls: 'navy', size: 76 });
  tag(s, 'LG Subscribe', 540, 490, word('intro', /^LG/), { cls: 'red', size: 56, sfx: 'dings' });
  tag(s, 'TANPA MODAL<br>BESAR!', 860, 1330, word('intro', /^tanpa/), { cls: 'gold', size: 54, r: 8, sfx: 'stamps' });
  captions(s, 'intro');
}

// 4 · lengkapkan rumah: every room is a combo, priced as on lgsubscribe4u.my
const PR = PRICE, plan = k => `${PR[k].years} tahun · ${PR[k].service.split(' · ')[0]}`;
const promo = (k, extra = {}) => ({ model: PR[k].model, price: PR[k].promo + '*', l1: `${PR[k].promoMonths} bulan pertama, kemudian RM${PR[k].normal}`, l2: plan(k), ...extra });
const AC = () => ({ img: 'ac09-1', name: 'Dual Inverter Premium<br>Aircond 1.0HP', model: PR.ac.model, price: PR.ac.promo + '*', l1: `Sepanjang kontrak · biasa RM${PR.ac.normal}`, l2: plan('ac') });
const AIR = () => ({ img: 'as30-3', name: 'PuriCare™ AeroMini<br>Penulen Udara', ...promo('air') });
const then = c => `${c[0][1]} bulan pertama, kemudian ikut pelan (RM${c[1][2]})`;
const ROOMS = [
  { clip: 'living', bg: 'bg_living', title: 'RUANG TAMU', badge: 'ZERO<br>DEPOSIT', total: COMBO.living[1][2], sub: `RM${COMBO.living[0][2]} untuk 9 bulan jika langgan sebelum 31/12/2026`, cards: [
    AC(), { img: 'nu55-1', name: '55" NANO 4K UHD<br>AI Smart TV', model: PR.tv.model, price: PR.tv.normal, l1: `RM${PR.tv.promo} (9 bulan) hingga 31/12`, l2: plan('tv') }] },
  { clip: 'kitchen', bg: 'bg_kitchen', title: 'DAPUR', badge: 'BAYAR<br>BULANAN', total: COMBO.kitchen[0][2], sub: '+ mesin basuh pinggan: tanya harga', cards: [
    { img: 'b257-1', name: '664L Side-by-Side<br>Peti Sejuk', ...promo('fridge') },
    { img: 'dw', name: 'QuadWash™<br>Mesin Basuh Pinggan', model: 'DFC335HM', ask: true, l1: 'Harga langganan', l2: 'sila semak dengan Jannah' }] },
  { clip: 'laundry', bg: 'bg_laundry', title: 'RUANG DOBI', badge: 'FREE<br>PENGHANTARAN', total: COMBO.laundry[0][2], sub: `Basuh + kering 2-dalam-1 · ${PR.tower.promoMonths} bulan pertama`, cards: [
    { img: 'wt1410-3', name: 'WashTower™ 14/10kg<br>Mesin Basuh + Pengering', ...promo('tower') }] },
  { clip: 'water', bg: 'bg_water', title: 'AIR MINUM', badge: 'FREE<br>PEMASANGAN', total: COMBO.water[0][2], sub: then(COMBO.water), cards: [
    { img: 'wd516-3', name: 'PuriCare™ ATOM<br>Penapis Air', ...promo('water') }, AIR()] },
  { clip: 'bedroom', bg: 'bg_bedroom', title: 'BILIK TIDUR', badge: 'FREE SERVIS<br>BERKALA*', total: COMBO.bedroom[0][2], sub: then(COMBO.bedroom), cards: [AC(), AIR()] },
];
ROOMS.forEach((r, i) => {
  const a = CUT.rooms[i], b = CUT.rooms[i + 1] ?? CUT.perks, s = scene(a, b, r.bg, { zoom: [1.14, 1.02], pan: i % 2 ? 60 : -60 });
  const left = i % 2 === 0, two = r.cards.length > 1;
  r.cards.forEach((c, j) => card(s, { ...c, x: two ? 36 + j * 518 : 230, w: two ? 490 : 620 }, a + .15 + j * .45));
  tag(s, r.title, 540, 205, a + .08, { cls: 'red', size: 76, r: -2, sfx: null });
  tag(s, '*Harga ikut lgsubscribe4u.my · promo Q1 hingga 31/3/2027 · T&C', 540, 292, a + .2, { cls: 'note', sfx: null });
  actor(s, 'presenter', { x: left ? 230 : 850, y: 1915, h: 760, at: a + .05, from: [left ? -520 : 520, 0], walk: true, who: ['jannah'], sfx: null });
  tag(s, `KOMBO ${r.title}<b>RM${r.total}*<small>/bulan</small></b><em>${r.sub}</em>`, 540, 1062, a + .75, { cls: 'combo', sfx: 'coins', r: -1 });
  tag(s, r.badge, left ? 750 : 320, 1360, a + .55, { cls: i % 2 ? 'navy' : 'gold', size: 64, r: left ? 6 : -6, sfx: 'bounces' });
  captions(s, r.clip, 4);
});

{ // 5 · set satu rumah lengkap: every unit, the monthly schedule and the contract total
  const a = CUT.perks, s = scene(a, CUT.happy, 'bg_living', { zoom: [1.1, 1.22], filter: 'blur(9px) brightness(.55)' });
  const NAME = { ac: 'Aircond 1.0HP', tv: 'Smart TV 55"', fridge: 'Peti sejuk 664L', tower: 'WashTower 14/10kg', water: 'Penapis air', air: 'Penulen udara' };
  const rm = v => v.toLocaleString('en-US'), [first, ...later] = HOME.segments;
  tag(s, 'SET RUMAH LENGKAP', 540, 190, a + .05, { cls: 'gold', size: 80, r: -2 });
  const panel = el(s, 'bill', HOME.units.map(u => `<p><span>${u.qty} × ${NAME[u.k]}</span><b>RM${u.monthly}${u.k === 'tv' ? '' : '*'}</b></p>`).join('') +
    `<p class="ask"><span>1 × Mesin basuh pinggan</span><b>tanya harga</b></p>` +
    `<div class="sum">Bulan ${first[0]}–${first[1]}<strong>RM${first[2]}<small>/bulan</small></strong></div>` +
    `<div class="next">${later.map(g => `<p><span>Bulan ${g[0]}–${g[1]}</span><b>RM${g[2]}/bulan</b></p>`).join('')}</div>` +
    `<div class="all">Jumlah 84 bulan: RM${rm(HOME.total)} · jimat RM${rm(HOME.save)}</div>`);
  texts.push(panel, ...panel.querySelectorAll('p,div'));
  cues.snaps.push(a + .2); cues.coins.push(a + 1.3);
  updates.push(t => {
    const p = P(t, a + .15, .5);
    panel.style.visibility = p ? '' : 'hidden'; panel.style.transform = `translateY(${(1 - back(p, 1.2)) * 900}px)`;
    [...panel.children].forEach((row, i) => { const q = P(t, a + .35 + i * .09, .3); row.style.opacity = q; row.style.transform = `translateX(${(1 - out3(q)) * -60}px)`; });
  });
  [['ZERO DEPOSIT', /^Zero/, 250, 1400], ['MAMPU MILIK', /^bulanan/, 790, 1400], ['FREE HANTAR', /^penghantaran/, 250, 1500], ['FREE PASANG', /^pemasangan/, 790, 1500], ['FREE SERVIS*', /^servis/, 540, 1600]]
    .forEach(([text, re, x, y], i) => tag(s, text, x, y, word('perks', re) - .08, { cls: ['red', '', 'navy', 'gold', 'green'][i], size: 50, r: i % 2 ? 2 : -2, sfx: 'dings' }));
  tag(s, '*Promo ikut lgsubscribe4u.my · servis ikut pelan · T&C LG Subscribe', 540, 1228, a + .3, { cls: 'note', sfx: null });
  tag(s, `TV dikira RM${PRICE.tv.normal} (RM${PRICE.tv.promo} untuk 9 bulan jika langgan sebelum 31/12/2026)`, 540, 1282, a + .3, { cls: 'note', sfx: null });
  actor(s, 'presenter', { x: 945, y: 1925, h: 340, at: a + .1, from: [0, 500], who: ['jannah'], sfx: null });
}

{ // 6 · rumah lengkap, happy ending + CTA
  const a = CUT.happy, c = CUT.cta, s = scene(a, DUR + 1, 'bg_living', { zoom: [1.12, 1.02] });
  const home = [['ac09-1', 540, 420, 540], ['nu55-1', 540, 870, 560], ['b257-1', 140, 1400, 0, 640], ['wt1410-3', 950, 1420, 0, 690], ['wd516-3', 250, 1310, 0, 290], ['as30-3', 880, 1600, 0, 280]];
  home.forEach(([n, x, y, w, h], i) => {
    const d = document.createElement('img'); d.src = `assets/st/${n}.png`; s.appendChild(d);
    d.style.cssText = `left:0;top:0;${w ? `width:${w}px` : `height:${h}px`};filter:drop-shadow(0 14px 18px rgba(40,20,10,.4))`;
    const at = a + .15 + i * .11; cues.pops.push(at);
    updates.push(t => { const p = P(t, at, .5); d.style.visibility = p ? '' : 'hidden'; d.style.transform = `translate(${x - d.offsetWidth / 2}px,${y - d.offsetHeight}px) scale(${back(p, 2)})`; });
  });
  const pair = actor(s, 'couple_happy', { x: 540, y: 1900, h: 900, at: a + .1, who: ['husband', 'wife'] });
  updates.push(t => { if (t >= c) pair.style.visibility = 'hidden'; });
  confetti(s, a + .3, 60);
  tag(s, 'Kami dah subscribe!', 540, 1430, C.kami_h.a, { cls: 'red', size: 80, r: -3, end: c, sfx: 'dings' });
  tag(s, 'Anda bila lagi?', 540, 1575, word('kami_h', /^Anda/), { cls: 'gold', size: 88, r: 3, end: c, sfx: 'stamps' });

  const dim = el(s, 'layer', '', 'background:linear-gradient(180deg,#140c30 0 50%,rgba(20,12,48,.6) 66%,rgba(20,12,48,.25))');
  updates.push(t => { dim.style.opacity = P(t, c, .35); });
  actor(s, 'couple_happy', { x: 310, y: 1920, h: 700, at: c, from: [0, 0], who: ['husband', 'wife'], sfx: null }).style.zIndex = 1;
  actor(s, 'presenter', { x: 800, y: 1925, h: 900, at: c + .05, from: [600, 200], rot: 20, who: ['jannah'] }).style.zIndex = 2;
  tag(s, 'Jom lengkapkan<br>rumah impian anda!', 540, 235, C.close.a, { cls: 'gold', size: 68, r: -2 }).style.textAlign = 'center';
  const w = word('close', /^WhatsApp/);
  tag(s, 'WHATSAPP', 540, 455, w, { big: true, size: 170, r: -3, sfx: 'stamps' });
  tag(s, 'JANNAH SEKARANG', 540, 625, word('close', /^Jannah/), { big: true, cls: 'gold', size: 100, r: 2, sfx: 'bounces' });
  const wa = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z';
  tag(s, `<svg width="96" height="96" viewBox="0 0 24 24" style="position:static;vertical-align:-18px;margin-right:18px"><path fill="#fff" d="${wa}"/></svg>019-899 7187`, 540, 800, w + .35, { cls: 'green', size: 104, sfx: 'dings' });
  tag(s, 'LG Subscribe <span style="color:#16224a;font-size:40px">with Nurul Jannah</span>', 540, 955, w + .6, { size: 66, sfx: 'pops' }).style.color = '#a50034';
}

wipe(CUT.home, '#c8102e', 1); wipe(CUT.host, '#16224a', 2); wipe(CUT.rooms[0], '#ffd23f', 3);
[1, 2, 3, 4].forEach(i => wipe(CUT.rooms[i], ['#c8102e', '#16224a'][i % 2], 3 + i));
wipe(CUT.perks, '#c8102e', 8); wipe(CUT.happy, '#ffd23f', 9);

function seek(t) { for (const u of updates) u(t); }
async function build() {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.decode()));
  return { DUR, cues };
}
// text that would run off the 1080 frame or out of its own box
function problems() {
  return texts.filter(d => d.scrollWidth > d.clientWidth + 2 || d.offsetWidth > 1050).map(d => `${d.textContent.slice(0, 40)} ${d.scrollWidth}/${d.clientWidth}`);
}
