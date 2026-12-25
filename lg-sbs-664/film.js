// seek(t) draws the frame at t seconds. Timings and camera come from film.json; the fridge is out/fridge (Blender).
const $ = (p, cls, html = '', style = '') => {
  const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = style; p.appendChild(e); return e;
};
const clamp = x => Math.min(1, Math.max(0, x));
const out = x => 1 - (1 - clamp(x)) ** 3;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
const img = (p, src, cls = '', style = '') => { const i = new Image(); i.src = src; i.className = cls; i.style.cssText = style; p.appendChild(i); return i; };

function build(F, frames) {
  const stage = document.getElementById('stage');
  const S = F.scenes, ids = Object.keys(S), DUR = F.dur, at = v => v + F.lead;
  const anim = [], cues = { cuts: [], whips: [], pops: [] };

  // ---- world: kitchen + Blender fridge, pushed/punched together ----
  const cam = $(stage, 'layer'); cam.id = 'cam';
  const kitchen = img(cam, 'assets/kitchen.jpg', 'full'); kitchen.id = 'kitchen';
  const shade = $(cam, 'shade');
  const fridge = img(cam, 'out/fridge/' + frames[0], 'full');
  const air = $(cam, 'layer');

  // ---- problem photos ----
  const probA = img(stage, 'assets/family.jpg', 'full'), probB = img(stage, 'assets/crowded.jpg', 'full');

  const scenes = {};
  ids.forEach((id, i) => scenes[id] = { a: S[id], b: i + 1 < ids.length ? S[ids[i + 1]] : DUR, el: $(stage, 'scene') });
  anim.push(t => Object.values(scenes).forEach(s => s.el.style.display = t >= s.a && t < s.b ? '' : 'none'));

  // entrance at t0, exit at t1
  const pop = (el, t0, { from = 'up', d = .4, t1 = 1e9, sfx = true } = {}) => {
    if (sfx) cues.pops.push(t0 + .08);
    anim.push(t => {
      const p = (t - t0) / d, k = back(p);
      el.style.opacity = out(p * 1.8) * (1 - clamp((t - t1) / .15));
      el.style.transform = { up: `translateY(${(1 - k) * 90}px)`, left: `translateX(${(k - 1) * 70}px)`, right: `translateX(${(1 - k) * 70}px)`, scale: `scale(${.4 + .6 * k})` }[from];
    });
    return el;
  };
  const title = (sc, b, span, t0, o) => pop($(sc.el, 'title glass', `<b>${b}</b><span>${span}</span>`), t0, { from: 'scale', ...o });
  const panel = (sc, b, span, css, t0, o = {}) => pop($(sc.el, 'panel ' + (o.dark ? 'dark' : 'glass'), `<b>${b}</b><span>${span}</span>`, css), t0, o);
  function presenter(sc, pose, t0, t1, { x = -20, h = 500, from = 'left' } = {}) {
    const el = $(sc.el, 'presenter', '', `left:${x}px;bottom:-6px;z-index:2`), im = img(el, `assets/cut/p-${pose}.png`, '', `height:${h}px`);
    pop(el, t0, { from, t1, sfx: false });
    anim.push(t => im.style.transform = `translateY(${Math.sin(t * 2.6) * 5}px) rotate(${Math.sin(t * 1.5) * .9}deg)`);
  }

  // ---- 1 intro ----
  let s = scenes.intro;
  title(s, '664L SIDE BY SIDE', 'Ruang besar untuk seisi keluarga', -.6, { t1: 6.3 });
  title(s, 'UNTUK KELUARGA ANDA', 'Lebih banyak ruang · hidup lebih mudah', 6.4);
  presenter(s, 'salam', -.5, 4.6);
  presenter(s, 'present', 4.6, 9.3, { from: 'up' });
  presenter(s, 'love', 9.3, 1e9, { from: 'up' });
  pop($(s.el, 'name', '<b>MUSLIMIN</b><span>LG Subscribe Manager · Kipmall Bangi</span>', 'right:30px;top:1590px'), 1.0, { from: 'right' });

  // ---- 2 problem ----
  s = scenes.problem;
  const tag = (text, y, t0, t1) => pop($(s.el, 'tag', text, `top:${y}px`), t0, { from: 'scale', t1 });
  tag('PETI SEJUK PENUH?', 190, at(13.45), at(16.6));
  tag('TAK CUKUP RUANG!', 340, at(15.7), at(16.6));
  tag('SUSAH NAK SUSUN!', 190, at(16.75), at(18));
  tag('NAK LETAK MANA?', 190, at(18.7));
  presenter(s, 'think', s.a + .2, 1e9, { h: 440 });

  // ---- 3 reveal ----
  s = scenes.reveal;
  title(s, 'LG SIDE BY SIDE 664L', 'Prime Silver · Model GC-B257KLJR', s.a + .25);
  presenter(s, 'present', s.a + .3, 1e9);
  panel(s, '664L', 'Kapasiti luas', 'left:30px;top:520px', at(22.7), { from: 'left' });
  panel(s, 'KEMAS', '&amp; teratur', 'right:30px;top:860px', at(25.45), { from: 'right' });

  // ---- 4 capacity ----
  s = scenes.capacity;
  title(s, '664L KAPASITI BESAR', 'Muat stok barang dapur satu keluarga', s.a + .05);
  panel(s, 'Sayur &amp; buah', 'Laci khas di bahagian bawah', 'right:30px;top:1010px', at(28.1), { from: 'right' });
  presenter(s, 'thumb', s.a, 1e9, { h: 480 });

  // ---- 5 cooling ----
  s = scenes.cooling;
  title(s, 'KEKAL SEGAR', 'Teknologi penyejukan LG', s.a + .05);
  panel(s, 'LinearCooling™', 'Suhu lebih stabil, turun naik dalam ±0.5°C*', 'left:30px;top:640px', at(29.95), { from: 'left' });
  panel(s, 'Door Cooling+™', 'Angin sejuk sampai ke rak pintu', 'right:30px;top:960px', at(30.9), { from: 'right' });
  pop($(s.el, 'foot', '*Ujian dalaman LG pada ruang makanan segar. Keputusan sebenar bergantung pada penggunaan.', 'top:1172px'), s.a + .6, { sfx: false });
  presenter(s, 'present', s.a, 1e9, { h: 400 });
  // airflow: dashed blue streams flowing down both compartments (screen space of the zoomed interior)
  const cool = s, NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', 1080); svg.setAttribute('height', 1920); air.appendChild(svg);
  const streams = [];
  for (const [x, y, dx] of [[320, 430, -60], [430, 430, 50], [590, 430, -40], [690, 430, 30], [770, 430, 80], [240, 420, -70], [850, 420, 70]])
    for (let j = 0; j < 2; j++) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${x} ${y} C ${x + dx} ${y + 190} ${x - dx} ${y + 370} ${x + dx * .5} ${y + 620}`);
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', j ? '#e8f8ff' : '#5cc4ff'); p.setAttribute('stroke-width', j ? 4 : 26); p.setAttribute('stroke-opacity', j ? .95 : .35);
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-dasharray', j ? '150 110' : '150 110');
      p.style.filter = j ? 'drop-shadow(0 0 6px #35b6ff)' : 'blur(7px)';
      svg.appendChild(p); streams.push(p);
    }
  anim.push(t => {
    air.style.opacity = .85 * ease((t - at(30.0)) / .5) * (1 - ease((t - cool.b + .4) / .4));
    streams.forEach((p, i) => p.setAttribute('stroke-dashoffset', -t * 300 - (i >> 1) * 67));
  });

  // ---- 6 storage ----
  s = scenes.storage;
  title(s, 'SIMPANAN PINTAR', 'Rak, laci &amp; rak pintu tersusun', s.a + .05);
  panel(s, 'Rak pintu', 'Botol &amp; sos senang dicapai', 'right:30px;top:390px', s.a + .35, { from: 'right' });
  panel(s, 'Laci berasingan', 'Sayur, buah, daging &amp; ikan', 'left:30px;top:1030px', at(35.0), { from: 'left' });
  presenter(s, 'ok', s.a, 1e9, { h: 400 });

  // ---- 7 tech ----
  s = scenes.tech;
  title(s, 'JIMAT &amp; PINTAR', 'Smart Inverter + LG ThinQ™', s.a + .05);
  const inv = panel(s, 'Smart Inverter Compressor™', 'Laju ikut keperluan, jimat tenaga<br>Waranti kompresor 10 tahun*', 'left:30px;top:400px', s.a + .25, { from: 'left', dark: true });
  const bars = [...Array(16)].map(() => $($(inv, '', '', 'display:inline-block;margin-right:8px;vertical-align:bottom'), '', '', 'width:20px;border-radius:6px;background:linear-gradient(#ff5c8a,#c8003c);margin-top:14px'));
  anim.push(t => bars.forEach((b, i) => b.style.height = `${22 + 26 * (1 + Math.sin(t * 5 - i * .55)) / 2 * (i < 10 ? 1 : .55)}px`));
  panel(s, 'LG ThinQ™ (Wi-Fi)', 'Ubah suhu dari telefon · Smart Diagnosis', 'right:30px;top:960px', at(39.7), { from: 'right' });
  pop($(s.el, 'foot', '*Waranti kompresor tertakluk pada terma LG.', 'top:1190px'), s.a + .7, { sfx: false });
  presenter(s, 'jemput', s.a, 1e9, { h: 440 });

  // ---- 8 subscribe ----
  s = scenes.subscribe;
  title(s, 'LG <span style="display:inline;color:#111318;font:inherit">Subscribe</span>', 'Miliki tanpa modal besar', s.a + .05);
  [['TANPA<br>DEPOSIT*', 18, 420, 46.25], ['BAYARAN<br>BULANAN', 748, 540, 45.3], ['PERCUMA<br>PENGHANTARAN*', 18, 700, 47.35], ['PERCUMA<br>PEMASANGAN*', 748, 840, 48.1], ['SERVIS<br>BERKALA*', 18, 990, 48.55]]
    .forEach(([text, x, y, v]) => pop($(s.el, 'row glass', `<i>✓</i>${text}`, `left:${x}px;top:${y}px`), at(v), { from: x < 500 ? 'left' : 'right' }));
  pop($(s.el, 'foot', '*Tertakluk pada pelan, promosi semasa &amp; terma LG Subscribe.', 'top:1205px'), s.a + .8, { sfx: false });
  presenter(s, 'ajak', s.a, 1e9, { x: 640, h: 480, from: 'right' });

  // ---- 9 CTA ----
  s = scenes.cta;
  title(s, 'NAK MILIKI?', 'LG SIDE BY SIDE 664L?', s.a + .05);
  const c1 = pop($(s.el, 'cta', '<small>JOM RAMAI-RAMAI DATANG KE:</small><b>LG SUBSCRIBE KIPMALL BANGI</b>', 'top:1016px'), at(50.0), { from: 'up' });
  const c2 = pop($(s.el, 'cta', '<small>ATAU LAYARI WEBSITE KAMI:</small><b>https://lgsubscribe4u.my/</b>', 'top:1178px'), at(52.5), { from: 'up' });
  [c1, c2].forEach((c, i) => { const w = $(c, 'sweep'); anim.push(t => w.style.left = `${((t * .6 + i * .5) % 1.6) * 1400 - 300}px`); });
  pop($(s.el, 'brand', '<em>LG</em> Subscribe', 'left:40px;top:1560px'), at(54.0), { from: 'left' });
  presenter(s, 'jemput', s.a, at(55.7), { x: 500, h: 450, from: 'right' });
  presenter(s, 'thumb', at(55.7), 1e9, { x: 530, h: 455, from: 'up' });

  // ---- captions ----
  const lines = F.captions.split('|').map(l => l.trim().split(/\s+/).map(w => {
    const [, text, key, a, b] = w.match(/^(.*?)(\*?)(\d+\.\d\d)(?:-(\d+\.\d\d))?$/);
    return { text, key, a: at(+a), b: at(+(b || a)) };
  }));
  lines.forEach((ws, i) => {
    const box = $(stage, 'cap', '', ws[0].a >= S.cta ? 'top:1326px' : ''), p = document.createElement('p'); box.appendChild(p);
    const spans = ws.map(w => { const e = document.createElement('span'); e.textContent = w.text; if (w.key) e.className = 'key'; p.append(e, ' '); return e; });
    const a = ws[0].a - .05, b = i + 1 < lines.length ? Math.min(lines[i + 1][0].a - .05, ws.at(-1).b + .5) : DUR;
    anim.push(t => {
      box.style.display = t >= a && t < b ? '' : 'none';
      p.style.transform = `scale(${.86 + .14 * back((t - a) / .22)})`;
      ws.forEach((w, j) => { spans[j].classList.toggle('said', t >= w.a); spans[j].style.transform = `translateY(${-9 * Math.max(0, 1 - Math.abs(t - w.a - .1) / .14)}px)`; });
    });
  });

  // ---- camera: slow push + instant punch-ins on the words; whips and flashes between scenes ----
  const punches = [[0, 1], [at(1.76), 1.09], [at(3.92), 1], [at(5.84), 1.1], [at(7.8), 1], [at(10.24), 1.08], [at(11.84), 1], [S.reveal, 1],
    [at(24.72), 1.05], [S.capacity, 1], [at(28.72), 1.06], [S.cooling, 1], [S.storage, 1], [at(35.8), 1.04], [S.tech, 1], [at(38.56), 1.07], [at(40.3), 1], [S.subscribe, 1], [at(45.3), 1.06], [S.cta, 1], [at(53.9), 1.05], [at(55.75), 1]];
  cues.cuts = [...punches.slice(1).map(p => p[0]), ...ids.slice(1).map(id => S[id]), at(15.1), at(16.7), at(18.0)];
  cues.whips = [S.problem, S.reveal, S.subscribe, S.cta];
  const flash = $(stage, 'flash');
  const window_ = (t, a, b) => t >= a && t < b;
  anim.push(t => {
    const i = punches.findLastIndex(p => p[0] <= t), [a, z] = punches[Math.max(0, i)], b = punches[i + 1]?.[0] ?? DUR;
    let whip = 0, blur = 0;
    for (const w of cues.whips) { const d = t - w; if (Math.abs(d) < .17) { const k = (1 - Math.abs(d) / .17) ** 2; whip = k; blur = k * 20; } }
    const tf = `scale(${z * (1 + .035 * (t - a) / Math.max(1, b - a)) * (1 + .3 * whip)})`, fl = `blur(${blur}px)`;
    cam.style.transform = tf; cam.style.filter = fl;
    // problem photos: ken burns, three cuts
    const cuts = [[S.problem, at(15.1), probA, 1.05, '50% 45%'], [at(15.1), at(16.7), probB, 1.04, '60% 45%'], [at(16.7), at(18.0), probA, 1.45, '55% 30%'], [at(18.0), S.reveal, probB, 1.3, '55% 40%']];
    probA.style.display = probB.style.display = 'none';
    for (const [c0, c1, el, zz, origin] of cuts) if (window_(t, c0, c1)) {
      el.style.display = ''; el.style.transformOrigin = origin; el.style.filter = fl;
      el.style.transform = `scale(${(zz + .09 * (t - c0) / (c1 - c0)) * (1 + .3 * whip)})`;
    }
    flash.style.opacity = t < .25 ? .3 * (1 - t / .25) : Math.max(0, .3 - Math.abs(t - S.reveal) / .5);
  });

  anim.push(t => { const k = ease((t - at(49.1)) / 1.2); shade.style.transform = `translateY(${-228 * k}px) scale(${1 - .25 * k})`; });

  window.FILM = { DUR, S, cues };
  window.seek = async t => {
    const i = Math.min(frames.length - 1, Math.round(t * F.fps)), f = frames[i];
    fridge.style.display = shade.style.display = f ? '' : 'none';
    if (f && !fridge.src.endsWith(f)) { fridge.src = 'out/fridge/' + f; await fridge.decode(); }
    // the contact shadow follows the camera while the whole fridge is in frame
    shade.style.opacity = 1 - ease((t - S.capacity) / 1) + ease((t - S.tech) / .4);
    anim.forEach(a => a(t));
  };
}
