const W = 1080, H = 1920, $ = (p, cls, html = '', style = '') => {
  const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = style; p.appendChild(e); return e;
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const out = x => 1 - (1 - clamp(x)) ** 3;
const back = x => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };

function build(F) {
  const T = v => F.lead + v + F.pauses.reduce((s, [at, p]) => s + (v >= at ? p : 0), 0);
  const words = F.words.split(' ').map(s => { const [w, a, b] = s.split('|'); return { w, a: T(+a), b: T(+b) }; });
  const DUR = words.at(-1).b + F.hold;
  const start = {}; F.scenes.forEach(([id, v], i) => start[id] = i ? T(v) : 0);
  const stage = document.getElementById('stage');
  const cam = document.getElementById('cam');
  const anim = [], cardPops = [];        // anim: (t) => void
  const scenes = F.scenes.map(([id], i) => ({ id, a: start[id], b: i + 1 < F.scenes.length ? start[F.scenes[i + 1][0]] : DUR, el: $(cam, 'scene') }));
  const S = Object.fromEntries(scenes.map(s => [s.id, s]));
  const at = v => T(v);                  // VO seconds -> film seconds

  // generic entrance: el pops in at time t0
  const pop = (el, t0, { from = 'up', d = .35, base = '' } = {}) => anim.push(t => {
    const p = (t - t0) / d, k = back(p), o = out(p * 1.6);
    const move = { up: `translateY(${(1 - k) * 120}px)`, scale: `scale(${.3 + .7 * k})`, left: `translateX(${(k - 1) * 500}px)`, right: `translateX(${(1 - k) * 500}px)` }[from];
    el.style.opacity = o; el.style.transform = `${base} ${move}`;
  });

  // a product inside its own glass display: doors slide open, product swings in 3D
  function product(sc, name, label, x, y, w, h, t0, { tag = true } = {}) {
    cardPops.push(t0 + .06);
    const box = $(sc.el, 'card', '', `left:${x}px;top:${y}px;width:${w}px;height:${h}px`);
    const glass = $(box, 'glass pane');
    const holder = $(glass, 'holder');
    holder.innerHTML = `<img class="prod" src="assets/cut/${name}.png"><img class="refl" src="assets/cut/${name}.png">`;
    const sweep = $(glass, 'sweep'), L = $(glass, 'door l'), R = $(glass, 'door r');
    if (tag) $(box, 'tag', label);
    const [img, refl] = holder.querySelectorAll('img');
    anim.push(t => {
      const p = t - t0, k = back(p / .4), open = out((p - .06) / .28);
      box.style.opacity = out(p / .15);
      box.style.transform = `translateY(${(1 - k) * 90 + Math.sin(t * 1.7 + x) * 6}px) scale(${.8 + .2 * k})`;
      const ry = -38 * (1 - out(p / 1.1)) + Math.sin((t - t0) * 1.5) * 9;
      holder.style.transform = `perspective(1300px) rotateY(${ry}deg) scale(${.72 + .28 * back((p - .08) / .5)})`;
      img.style.filter = `drop-shadow(${-ry * .9}px 22px 20px rgba(20,24,40,.35))`;
      L.style.transform = `translateX(${-100 * open}%)`; R.style.transform = `translateX(${100 * open}%)`;
      sweep.style.transform = `translateX(${-260 + ((p - .25) / .7) * (w + 500)}px) skewX(-18deg)`;
    });
  }

  function presenter(sc, pose, x, h, t0, from = 'up') {
    const el = $(sc.el, 'presenter', `<img src="assets/cut/p-${pose}.png" style="height:${h}px">`, `left:${x}px;top:${H + 15 - h}px`);
    const img = el.firstChild;
    pop(el, t0, { from });
    anim.push(t => img.style.transform = `translateY(${Math.sin(t * 2.4) * 7}px) rotate(${Math.sin(t * 1.3) * .7}deg)`);
  }

  const title = (sc, text, sub, t0, y = 150) => pop($(sc.el, 'title', `<b>${text}</b>${sub ? `<span>${sub}</span>` : ''}`, `top:${y}px`), t0, { from: 'scale', base: '' });
  const foot = (sc, text, y = 1545) => $(sc.el, 'foot', text, `top:${y}px`);

  // ---- extruded "RM8" ----
  function price(sc, y, size, t0) {
    const wrap = $(sc.el, 'price', '', `top:${y}px;font-size:${size}px`);
    const stack = $(wrap, 'stack');
    for (let i = 22; i >= 0; i--) $(stack, i ? 'ext' : 'face', '<i>RM</i>8', `transform:translate(${i * 1.3}px,${i * 1.9}px)`);
    anim.push(t => {
      const p = (t - t0) / .55, k = back(p);
      wrap.style.opacity = out(p * 2);
      wrap.style.transform = `perspective(1400px) scale(${.15 + .85 * k}) rotateY(${-55 * (1 - out(p)) + Math.sin(t * 1.6) * 7}deg)`;
      stack.style.filter = `drop-shadow(0 0 ${22 + 14 * Math.sin(t * 7)}px rgba(214,0,66,.85))`;
    });
  }
  const floaters = (sc, names, t0) => names.forEach(([n, x, y, h], i) => {
    const im = $(sc.el, 'floater', `<img src="assets/cut/${n}.png" style="height:${h}px">`, `left:${x}px;top:${y}px`);
    anim.push(t => {
      const p = (t - t0 - i * .07) / .5, k = back(p);
      im.style.opacity = out(p);
      im.style.transform = `translate(${(1 - k) * (540 - x) * .6}px,${(1 - k) * (800 - y) * .6 + Math.sin(t * 1.8 + i * 1.9) * 16}px) perspective(900px) rotateY(${Math.sin(t * 1.2 + i) * 24}deg) scale(${.4 + .6 * k})`;
    });
  });

  // ---- 1 hook ----
  let s = S.hook;
  floaters(s, [['sbs', 40, 300, 390], ['washtower', 870, 290, 430], ['tankless', 70, 880, 270], ['puricare', 900, 900, 300], ['qned', 330, 250, 230]], -.8);
  price(s, 610, 290, -.4);
  const h1 = $(s.el, 'title', '<b>EH, TUNGGU DULU!</b>', 'top:130px');
  anim.push(t => h1.style.transform = `scale(${1 + .25 * (1 - out(t / .3))})`);
  const nb = $(s.el, 'chip', 'BARANG LG BAHARU…', 'top:950px'); pop(nb, at(1.36), { from: 'scale' }); anim.push(t => { if (t >= at(3.68)) nb.style.opacity = 0; });
  pop($(s.el, 'chip red', 'BERMULA DARI', 'top:540px'), -.3, { from: 'scale' });
  pop($(s.el, 'big', 'SEBULAN?', 'top:980px'), at(3.68), { from: 'up' });
  presenter(s, 'wow', 250, 640, -.4);

  // ---- 2 intro ----
  s = S.intro;
  floaters(s, [['frontload', 30, 250, 230], ['aeromini', 900, 260, 230], ['dualcool', 370, 200, 110]], s.a);
  presenter(s, 'welcome', 80, 1360, s.a, 'scale');
  pop($(s.el, 'name glass', '<b>NURUL JANNAH</b><span>LG Subscribe Manager</span>', 'top:1420px'), at(5.12), { from: 'left' });

  // ---- 3 promo 88 ----
  s = S.p88;
  title(s, 'PROMOSI', '', at(7.68), 250);
  const big88 = $(s.el, 'glass hero88', '<b>88<small>%</small></b><span>OFF*</span>', 'top:430px');
  pop(big88, at(8.4), { from: 'scale', d: .5 });
  presenter(s, 'thumb', 270, 700, at(8.96));
  foot(s, '*Sehingga 88% OFF yuran bulanan bagi produk terpilih, untuk beberapa bulan pertama. Tertakluk kepada terma & syarat.', 1570);

  // ---- categories ----
  const three = (sc, names, y = 300) => {
    product(sc, names[0][0], names[0][1], 50, y, 480, 560, sc.a + .02);
    product(sc, names[1][0], names[1][1], 550, y, 480, 560, sc.a + .16);
    product(sc, names[2][0], names[2][1], 300, y + 580, 480, 520, sc.a + .3);
  };
  title(S.fridge, 'PETI SEJUK', 'LG Refrigerator', S.fridge.a);
  three(S.fridge, [['sbs', 'Side-by-Side'], ['french', 'French Door'], ['instaview', 'InstaView™']]);
  presenter(S.fridge, 'present', -10, 440, S.fridge.a);
  title(S.washer, 'MESIN BASUH', 'LG Washing Machine', S.washer.a);
  three(S.washer, [['topload', 'Top Load'], ['frontload', 'Front Load'], ['washtower', 'WashTower™ 25/20KG']]);
  presenter(S.washer, 'thumb', 640, 440, S.washer.a, 'right');
  title(S.dryer, 'WASHER DRYER', 'LG Washer Dryer', S.dryer.a);
  product(S.dryer, 'combo', 'Washer Dryer Combo', 240, 310, 600, 600, S.dryer.a + .02);
  product(S.dryer, 'frontload', 'Washer', 60, 940, 470, 520, S.dryer.a + .2);
  product(S.dryer, 'dryer', 'Dryer', 550, 940, 470, 520, S.dryer.a + .32);
  presenter(S.dryer, 'idea', -10, 420, S.dryer.a);

  // "semua ada": quick wall of everything
  title(S.all, 'SEMUA ADA!', '', S.all.a, 190);
  floaters(S.all, [['sbs', 60, 360, 420], ['washtower', 440, 330, 480], ['instaview', 760, 360, 420], ['combo', 70, 870, 320], ['tankless', 500, 880, 330], ['puricare', 850, 850, 370]], S.all.a);
  presenter(S.all, 'wow', 280, 650, S.all.a);

  title(S.aircond, 'AIRCOND', 'LG Air Conditioner', S.aircond.a);
  product(S.aircond, 'dualcool', 'LG DUALCOOL™', 90, 340, 900, 480, S.aircond.a + .02);
  product(S.aircond, 'aidualcool', 'LG AI DUALCOOL™', 90, 880, 900, 480, S.aircond.a + .2);
  presenter(S.aircond, 'thumb', 640, 420, S.aircond.a, 'right');
  title(S.water, 'PENAPIS AIR', 'LG Water Purifier', S.water.a);
  product(S.water, 'tankless', 'Tankless', 50, 420, 480, 850, S.water.a + .02);
  product(S.water, 'tabletop', 'Tabletop', 550, 420, 480, 850, S.water.a + .18);
  presenter(S.water, 'present', -10, 440, S.water.a);
  title(S.air, 'PENULEN UDARA', 'LG Air Purifier', S.air.a);
  product(S.air, 'puricare', 'LG PuriCare™ 360°', 50, 420, 480, 850, S.air.a + .02);
  product(S.air, 'aeromini', 'LG AeroMini', 550, 420, 480, 850, S.air.a + .18);
  presenter(S.air, 'point', 650, 440, S.air.a, 'right');
  title(S.tv, 'SMART TV', 'LG Smart TV', S.tv.a);
  product(S.tv, 'oled', 'LG OLED', 140, 310, 800, 480, S.tv.a + .02);
  product(S.tv, 'qned', 'LG QNED', 40, 850, 495, 400, at(18.16));
  product(S.tv, 'nano', 'LG NANO 4K UHD', 545, 850, 495, 400, at(18.64));
  presenter(S.tv, 'point', 300, 560, S.tv.a);

  // ---- benefits ----
  s = S.benefits;
  title(s, 'KENAPA LG SUBSCRIBE?', '', s.a, 160);
  [['PROMOSI 88%*', s.a + .1], ['TANPA DEPOSIT*', at(19.76)], ['PELAN LANGGANAN BULANAN', at(20.72)], ['PERCUMA PENGHANTARAN*', at(21.84)],
   ['PERCUMA PEMASANGAN*', at(22.32)], ['FREE SERVICE / MAINTENANCE*', at(22.75)], ['WARRANTY MENGIKUT MODEL', at(23.16)], ['PELBAGAI PILIHAN PRODUK LG', at(23.6)]]
    .forEach(([txt, t0], i) => pop($(s.el, 'glass row' + (i < 2 ? ' red' : ''), `<em>✓</em>${txt}`, `top:${300 + i * 118}px`), t0, { from: i % 2 ? 'right' : 'left' }));
  presenter(s, 'idea', 350, 430, s.a);
  foot(s, '*Tertakluk kepada produk, pelan langganan, kelulusan dan terma LG Subscribe.', 1790);

  // ---- RM8 ----
  const RM8FOOT = '*RM8/bulan: penapis air terpilih, pelan 7 tahun (self-service), 12 bulan pertama; selepas itu RM70/bulan. Sah hingga 31 Mac 2027. Harga sebenar bergantung pada model dan pelan.';
  s = S.rm8;
  floaters(s, [['sbs', 30, 300, 360], ['washtower', 900, 280, 400], ['tankless', 50, 930, 280], ['puricare', 920, 930, 310]], s.a);
  pop($(s.el, 'title', '<b>SEBUT HARGA<br>SERENDAH</b>', 'top:90px'), s.a + .1, { from: 'scale' });
  const slab = $(s.el, 'glass slab', '', 'top:540px');
  pop(slab, s.a + .1, { from: 'scale' });
  const tease = $(s.el, 'big', 'DAN PALING<br>MENARIK…', 'top:720px'); pop(tease, s.a + .2, { from: 'scale' });
  anim.push(t => { if (t >= at(26.24)) tease.style.opacity = 0; });
  pop($(s.el, 'chip red', 'BERMULA DARI', 'top:512px'), at(26.24), { from: 'scale' });
  price(s, 620, 310, at(26.68) - .12);
  pop($(s.el, 'big', '/ BULAN SAHAJA!', 'top:1025px'), at(27.44), { from: 'up' });
  presenter(s, 'wow', 40, 560, s.a);
  presenter(s, 'thumb', 550, 560, at(28.88), 'right');
  foot(s, RM8FOOT, 1600);

  // ---- choose ----
  s = S.choose;
  title(s, 'PILIH IKUT<br>KEPERLUAN & BAJET', '', s.a, 110);
  pop($(s.el, 'chip red', 'BERMULA DARI RM8/BULAN*', 'top:365px'), s.a + .1, { from: 'scale' });
  [['instaview', 'Peti Sejuk'], ['washtower', 'WashTower'], ['dualcool', 'Aircond'], ['tankless', 'Penapis Air'], ['puricare', 'Penulen Udara'], ['oled', 'Smart TV']]
    .forEach(([n, l], i) => product(s, n, l, 50 + (i % 3) * 335, 480 + Math.floor(i / 3) * 420, 310, 390, s.a + .15 + i * .22));
  presenter(s, 'present', 300, 570, s.a);
  foot(s, RM8FOOT, 1600);

  // ---- CTA ----
  s = S.cta;
  floaters(s, [['qned', 40, 440, 180], ['oled', 700, 440, 180], ['dualcool', 370, 430, 115], ['sbs', 20, 640, 400], ['french', 220, 600, 420], ['washtower', 455, 540, 520], ['instaview', 660, 600, 420], ['combo', 860, 760, 230],
    ['topload', 40, 1070, 220], ['frontload', 870, 1030, 220], ['dryer', 250, 1070, 200], ['tabletop', 690, 1080, 210], ['tankless', 560, 1080, 220], ['puricare', 440, 1070, 240], ['aeromini', 930, 1280, 150]], s.a);
  pop($(s.el, 'brand', 'LG SUBSCRIBE MALAYSIA', 'top:100px'), s.a, { from: 'scale' });
  pop($(s.el, 'title xl', '<b>PROMOSI 88%*</b>', 'top:185px'), s.a + .25, { from: 'up' });
  pop($(s.el, 'chip red', 'TANPA DEPOSIT*', 'top:318px'), s.a + .5, { from: 'scale' });
  const btn = $(s.el, 'cta', 'TEKAN WHATSAPP<br>SEKARANG!', 'top:1330px');
  anim.push(t => {
    const p = (t - at(37.2)) / .4, k = back(p), pulse = Math.sin(t * 6);
    btn.style.opacity = out(p); btn.style.transform = `scale(${(.3 + .7 * k) * (1 + .03 * pulse)})`;
    btn.style.boxShadow = `0 0 ${60 + 35 * pulse}px ${12 + 8 * pulse}px rgba(214,0,66,.75), inset 0 4px 0 rgba(255,255,255,.45)`;
  });
  presenter(s, 'phone', -20, 450, s.a);
  foot(s, '*Sehingga 88% OFF produk terpilih. RM8/bulan: penapis air terpilih, 12 bulan pertama (pelan 7 tahun self-service), kemudian RM70. Tertakluk T&C.', 1560);
  S.cta.el.querySelector('.foot').style.left = '440px';

  // ---- captions (word-synced) ----
  const cap = $(stage, 'cap'), chunks = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (/[.,!?]$/.test(w.w) || cur.length === 4) { chunks.push(cur); cur = []; }
  }
  let shown = -1;
  const caption = t => {
    let i = chunks.findLastIndex(c => t >= c[0].a - .04);
    // hidden where big type already says the same words
    const sc = scenes.findLast(x => t >= x.a).id;
    const c = chunks[i];
    if (!c || t > c.at(-1).b + .35 || ['hook', 'cta', 'benefits', 'rm8'].includes(sc) && t < at(43.2)) { cap.style.opacity = 0; return; }
    if (i !== shown) { shown = i; cap.innerHTML = c.map(w => `<span>${w.w}</span>`).join(' '); }
    cap.style.opacity = sc === 'cta' ? 0 : 1;
    [...cap.children].forEach((e, j) => e.className = t >= c[j].a && (j + 1 === c.length || t < c[j + 1].a) ? 'on' : '');
    cap.style.transform = `scale(${1 + .06 * (1 - out((t - c[0].a) / .15))})`;
    cap.style.top = sc === 'intro' ? '1660px' : sc === 'choose' ? '1335px' : sc === 'water' || sc === 'air' ? '1350px' : '1455px';
  };

  // background: floor grid drift + bokeh
  const grid = document.querySelector('.grid');
  const bokeh = [...Array(16)].map((_, i) => $(document.getElementById('bg'), 'dot', '', `left:${(i * 397) % 1060}px;width:${10 + i % 5 * 9}px;height:${10 + i % 5 * 9}px`));
  const flash = $(stage, 'flash');
  const hits = [at(2.72) - .1, at(8.4), at(26.68) - .12, at(37.2)];          // punch-in + flash
  const WHIP = new Set(['fridge', 'aircond', 'benefits', 'choose']);

  window.FILM = { DUR, cuts: scenes.slice(1).map(x => x.a), whips: scenes.filter(x => WHIP.has(x.id)).map(x => x.a), hits, rm8: at(26.68) - .12,
    pops: [...new Set([...cardPops, at(1.36), at(3.68), at(5.12), at(19.76), at(20.72), at(21.84), at(22.32), at(22.75), at(23.16), at(23.6)])] };
  window.seek = t => {
    scenes.forEach(x => {
      const on = t >= x.a && t < x.b || x.b === DUR && t >= x.a;
      x.el.style.display = on ? 'block' : 'none';
      if (!on) return;
      const inP = out((t - x.a) / .27), len = x.b - x.a;
      const push = 1 + .055 * clamp((t - x.a) / len);                        // slow push-in
      const whip = WHIP.has(x.id);
      const zin = x.a && !whip ? 1 + .12 * (1 - inP) : 1;
      x.el.style.transform = `translateX(${whip ? (1 - inP) * 700 : 0}px) scale(${push * zin})`;
      x.el.style.filter = inP < 1 && x.a ? `blur(${(1 - inP) * (whip ? 26 : 9)}px)` : 'none';
    });
    const h = hits.findLast(v => t >= v), dt = h === undefined ? 9 : t - h;
    cam.style.transform = `scale(${dt < 1.1 ? 1 + .07 * (1 - ease((dt - .7) / .4)) : 1})`;
    flash.style.opacity = dt < .25 ? .75 * (1 - dt / .25) : 0;
    grid.style.backgroundPositionY = `${t * 70}px`;
    bokeh.forEach((d, i) => d.style.top = `${((i * 263 - t * (25 + i * 5)) % 2000 + 2000) % 2000 - 40}px`);
    anim.forEach(f => f(t));
    caption(t);
  };
}
