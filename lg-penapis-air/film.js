// The whole film is one function of time: seek(t). Paper is thrown on from below, settles with a little overshoot and
// sways on 3-frame holds. Scene changes are torn sheets. All timings are the voice-over's own word times (+ LEAD).
const DUR = 50, LEAD = .15, TEMPO = 1.07, $ = i => document.getElementById(i);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p, P = (t, a, d) => cl((t - a) / d);
const io = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, si = p => .5 - Math.cos(Math.PI * p) / 2, out = p => 1 - Math.pow(1 - p, 3), inn = p => p * p * p;
const back = (p, s = 1.15) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const hold = t => Math.floor(t * 10 + 1e-6) / 10, sway = (t, k, a = .6, f = .5) => a * Math.sin(2 * Math.PI * f * hold(t) + k * 1.7);
const cues = { whooshes: [], pops: [], bounces: [], snaps: [], dings: [], splashes: [], stamps: [], typing: [], coins: [] };
const cue = (k, t) => cues[k].push(+(LEAD + (t - LEAD) / TEMPO).toFixed(3));   // t is voice time

// ---------------------------------------------------------------- markup
const img = (id, src, w, h) => `<img class="pc" id="${id}" src="${src}" data-w="${w}" data-h="${h}" alt="">`;
const bg = (src, style = '') => `<img class="bg" src="assets/skill/${src}" style="${style}" alt="">`;
const sheet = (id, name, h) => img(id, `assets/skill/${name}.webp`, 1400, h);
const letters = s => [...s].map(c => `<i>${c}</i>`).join('');
const tag = (id, text, w, h, size, c = '') => `<div class="pc tag ${c}" id="${id}" data-w="${w}" data-h="${h}" style="font-size:${size}px">${letters(text)}</div>`;
const card = (id, w, h, inner) => `<div class="pc card" id="${id}" data-w="${w}" data-h="${h}">${inner}</div>`;
const svg = (id, w, h, inner) => `<svg class="pc" id="${id}" data-w="${w}" data-h="${h}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
const cap = (id, a, big, line) => `<div class="cap" id="${id}"><div class="cs"><span>${a}</span></div><div class="cb" style="font-size:${Math.min(140, Math.floor(900 / (.61 * big.length)))}px">${letters(big)}</div><div class="cl"><span>${line}</span></div></div>`;
const EDGE = 'stroke="#f7f3e9" stroke-width="14" stroke-linejoin="round" paint-order="stroke"';
const star = id => { let p = []; for (let i = 0; i < 22; i++) { const a = Math.PI * i / 11, r = i % 2 ? 62 : 118; p.push(`${130 + Math.sin(a) * r},${130 - Math.cos(a) * r}`); } return svg(id, 260, 260, `<polygon points="${p.join(' ')}" fill="#ff6a1f" ${EDGE}/>`); };
const ring = (id, label, fill, icon) => svg(id, 420, 420,
  `<circle cx="210" cy="210" r="190" fill="#17181d" ${EDGE}/><circle cx="210" cy="210" r="150" fill="${fill}" class="face"/>` +
  `<circle cx="210" cy="210" r="170" fill="none" stroke="#ffd84a" stroke-width="20" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" transform="rotate(-90 210 210)" class="arc"/>` +
  `<g fill="#fff">${icon}</g><text x="210" y="300" text-anchor="middle" font-family="InterT" font-weight="800" font-size="66" fill="#fff">${label}</text>`);
const cartridge = (id, fill, a, b) => svg(id, 330, 560,
  `<rect x="95" y="4" width="140" height="70" rx="18" fill="#cfd6dd" ${EDGE}/><rect x="25" y="60" width="280" height="490" rx="54" fill="#fbf8f1" ${EDGE}/>` +
  `<rect x="25" y="170" width="280" height="260" fill="${fill}"/><g text-anchor="middle" fill="#fff" font-family="InterT" font-weight="800"><text x="165" y="270" font-size="92">${a}</text><text x="165" y="360" font-size="44">${b}</text></g>`);
const cup = (id, water) => svg(id, 300, 320,
  `<path d="M230 110 C300 100 310 210 222 222" fill="none" stroke="#fbf8f1" stroke-width="30"/><path d="M40 70 H240 L218 300 H62 Z" fill="#fbf8f1" ${EDGE}/>` +
  `<path d="M54 120 H226 L210 284 H70 Z" fill="${water}"/>`);
const steam = id => svg(id, 220, 220, [40, 110, 180].map(x => `<path d="M${x} 210 C ${x - 40} 160, ${x + 40} 120, ${x} 70 S ${x + 20} 20, ${x} 4" fill="none" stroke="#fbf8f1" stroke-width="18" stroke-linecap="round"/>`).join(''));

const cells = (id, color) => svg(id, 370, 170, `<rect x="0" y="0" width="370" height="170" rx="20" fill="#fbf8f1" ${EDGE}/>`
  + Array.from({ length: 12 }, (_, i) => `<rect class="c" x="${20 + i * 27.8}" y="22" width="22" height="52" rx="6" fill="#d9d4c7" data-on="${color}"/>`).join('')
  + '<text x="185" y="142" text-anchor="middle" font-family="Mono" font-size="60" fill="#1c2a4e">0 BULAN</text>');
const thermo = id => svg(id, 190, 560, `<rect x="55" y="6" width="80" height="450" rx="40" fill="#fbf8f1" ${EDGE}/><circle cx="95" cy="460" r="86" fill="#fbf8f1" ${EDGE}/>`
  + '<circle cx="95" cy="460" r="58" class="liq" fill="#c8102e"/><rect class="liq col" x="75" y="80" width="40" height="360" rx="20" fill="#c8102e"/>'
  + [0, 1, 2, 3, 4].map(i => `<path d="M135 ${100 + i * 65} h34" stroke="#26241f" stroke-width="9"/>`).join(''));
const jug = id => svg(id, 450, 560, `<path d="M330 150 C440 140 450 370 325 390" fill="none" stroke="#fbf8f1" stroke-width="40"/><path d="M40 40 H340 L322 540 H62 Z" fill="#fbf8f1" ${EDGE}/>`
  + '<clipPath id="jc"><path d="M62 70 H320 L305 522 H78 Z"/></clipPath><rect class="fill" clip-path="url(#jc)" x="40" y="522" width="300" height="420" fill="#f08a3a"/>'
  + [['2 L', 130], ['1.5', 228], ['1 L', 326], ['0.5', 424]].map(([l, y]) => `<path d="M62 ${y} h60" stroke="#1c2a4e" stroke-width="10"/><text x="136" y="${y + 16}" font-family="InterT" font-weight="800" font-size="46" fill="#1c2a4e">${l}</text>`).join(''));
const step = (id, n, label, icon) => svg(id, 280, 320, `<circle cx="140" cy="130" r="118" fill="#17181d" ${EDGE}/><g fill="#fff">${icon}</g>`
  + `<circle cx="42" cy="44" r="40" fill="#ffd84a" ${EDGE}/><text x="42" y="62" text-anchor="middle" font-family="InterT" font-weight="900" font-size="50" fill="#15130f">${n}</text>`
  + `<rect x="30" y="248" width="220" height="68" rx="12" fill="#fbf8f1" ${EDGE}/><text x="140" y="298" text-anchor="middle" font-family="Mono" font-size="48" fill="#c8102e">${label}</text>`);
const map = id => svg(id, 960, 460, `<rect width="960" height="460" rx="30" fill="#e9e2cf" ${EDGE}/>`
  + '<path d="M-10 330 C200 300 330 380 560 320 S860 190 970 230" fill="none" stroke="#fff" stroke-width="60"/><path d="M270 -10 C300 140 440 250 420 470 M700 -10 C660 120 720 300 690 470" fill="none" stroke="#fff" stroke-width="40"/>'
  + '<g fill="#b7d3a8"><rect x="40" y="40" width="180" height="120" rx="20"/><rect x="760" y="300" width="160" height="120" rx="20"/></g>'
  + '<path class="route" d="M80 420 C230 350 350 400 420 340 S480 260 480 230" fill="none" stroke="#c8102e" stroke-width="16" stroke-linecap="round" stroke-dasharray="4 34"/>'
  + '<ellipse class="pulse" cx="480" cy="236" rx="90" ry="30" fill="none" stroke="#c8102e" stroke-width="10"/>');
const pin = id => svg(id, 200, 270, `<path d="M100 262 C40 170 10 140 10 95 a90 90 0 0 1 180 0 C190 140 160 170 100 262 Z" fill="#c8102e" ${EDGE}/><circle cx="100" cy="94" r="36" fill="#fff"/>`);
const tick = (id, text) => `<div class="pc card" id="${id}" data-w="820" data-h="130" style="flex-direction:row;justify-content:flex-start;gap:34px;padding:0 40px"><b style="width:80px;height:80px;border-radius:50%;background:#1f8a4c;color:#fff;font:900 54px/80px InterT">✓</b><p style="font-size:52px">${text}</p></div>`;

const S = {};
S.s1 = bg('sky.jpg', 'filter:brightness(.8) saturate(1.15)') + sheet('bt1', 'black_top', 1200) + sheet('bb1', 'black_bot', 2000)
  + '<div class="title" id="t1">' + ['PENAPIS', 'AIR LG'].map(w => [...w].map(c => `<i>${c}</i>`).join('')).join('<br>') + '</div>'
  + img('h516', 'assets/st/wd516.webp', 0, 0) + img('h518', 'assets/st/wd518.webp', 0, 0)
  + tag('q1', 'SLOW?', 420, 150, 96) + tag('q2', 'TAK SEJUK?', 560, 140, 76, 'cream') + tag('q3', 'TAK PANAS?', 620, 150, 84, 'red');
S.s2 = bg('watercolor.jpg') + img('sun2', 'assets/skill/sun.webp', 600, 600) + img('m516', 'assets/st/wd516s.webp', 0, 0) + img('m518', 'assets/st/wd518s.webp', 0, 0) + '<div class="foot"></div>'
  + tag('n516', 'WD516AN', 440, 130, 76, 'ink') + tag('n518', 'WD518AN', 440, 130, 76, 'ink') + step('n1', 1, 'SLOW', '<path d="M140 55 C140 55 90 120 90 155 a50 50 0 0 0 100 0 C190 120 140 55 140 55 Z"/>')
  + step('n2', 2, 'SEJUK', '<path d="M140 62 V198 M81 96 L199 164 M199 96 L81 164" stroke="#8fd0ff" stroke-width="16" stroke-linecap="round"/>')
  + step('n3', 3, 'PANAS', '<path d="M140 55 C150 100 200 110 190 160 a50 52 0 0 1 -100 0 C88 130 108 118 112 98 C130 110 128 120 132 126 C150 108 146 85 140 55 Z" fill="#ff8a2a"/>') + cap('k2', 'penapis air anda', 'CHECK DULU', '3 benda ni, sebelum call servis');
S.s3 = bg('bluepaper.jpg') + img('c31', 'assets/skill/cloud1.webp', 702, 419) + img('c32', 'assets/skill/cloud3.webp', 705, 369) + '<div class="foot"></div>'
  + tag('h3', 'AIR SLOW?', 640, 160, 92)
  + svg('valve', 800, 520, `<rect x="0" y="270" width="800" height="120" rx="14" fill="#b9c2cb" ${EDGE}/><rect x="300" y="240" width="200" height="180" rx="34" fill="#8e99a5" ${EDGE}/>`
    + `<path class="turn" d="M560 150 C 520 30, 300 20, 232 130" fill="none" stroke="#ffd84a" stroke-width="22" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2"/><path class="head" d="M196 108 L232 170 L282 120 Z" fill="#ffd84a"/>`
    + `<g class="handle"><rect x="376" y="70" width="48" height="190" rx="22" fill="#c8102e" ${EDGE}/></g><circle cx="400" cy="250" r="44" fill="#fbf8f1"/>`)
  + svg('hose', 820, 420, `<path class="h0" fill="none" stroke="#f7f3e9" stroke-width="86" stroke-linecap="round" stroke-linejoin="round"/><path class="h1" fill="none" stroke="#e8eef4" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><path class="h2" fill="none" stroke="#3aa0e8" stroke-width="22" stroke-linecap="round" stroke-dasharray="40 46"/><g class="x"><circle cx="410" cy="70" r="62" fill="#c8102e" ${EDGE}/><path d="M386 46 L434 94 M434 46 L386 94" stroke="#fff" stroke-width="16" stroke-linecap="round"/></g>`)
  + cap('k3a', 'satu,', 'BUKA INJAP', 'pusing lawan jam, sampai habis') + cap('k3b', 'dua,', 'CHECK HOS', 'jangan tersepit atau terlipat');
S.s4 = bg('desk.jpg') + '<div class="foot"></div>'
  + tag('h4', 'TUKAR PENAPIS', 800, 160, 86)
  + ring('dsp', '', '#1677d2', '<path d="M210 100 C210 100 140 190 140 235 A70 70 0 0 0 280 235 C280 190 210 100 210 100 Z"/>')
  + cartridge('fa', '#117a78', 'A1', 'KARBON') + cartridge('fb', '#1c2a4e', 'B', 'UF') + cells('ma', '#117a78') + cells('mb', '#1c2a4e')
  + ring('cold', 'Cold', '#1677d2', '<path d="M210 110 V220 M162 137 L258 193 M258 137 L162 193" stroke="#fff" stroke-width="16" stroke-linecap="round"/>')
  + tag('ok4', 'RESET ✓', 420, 130, 70, 'cream') + tag('vc', 'Visit Care? Juruteknik yang tukar', 760, 92, 36, 'ink flat')
  + cap('k4a', 'lampu butang jadi', 'OREN?', 'masa tukar penapis') + cap('k4b', 'ikut jadual', 'TUKAR', 'karbon 6 bulan · UF 12 bulan') + cap('k4c', 'lepas tukar', 'TEKAN COLD', 'tahan 3 saat untuk reset');
S.s5 = bg('watercolor.jpg', 'filter:hue-rotate(160deg) saturate(.7) brightness(.95)') + '<div class="foot"></div>'
  + tag('h5', 'TAK SEJUK?', 700, 160, 92, 'cream')
  + svg('wall', 190, 900, `<rect x="0" y="0" width="190" height="900" fill="#c56a4b" ${EDGE}/>` + Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 75} H190 M${i % 2 ? 60 : 130} ${i * 75} v75" stroke="#f7e6d8" stroke-width="7"/>`).join(''))
  + img('p5', 'assets/st/wd518s.webp', 0, 0)
  + svg('gap', 250, 130, '<path d="M14 90 H236 M14 90 l34 -26 M14 90 l34 26 M236 90 l-34 -26 M236 90 l-34 26" stroke="#15130f" stroke-width="16" fill="none" stroke-linecap="round"/>') + tag('cm', '10 cm', 260, 100, 60) + thermo('th')
  + img('sun5', 'assets/skill/sun.webp', 600, 600) + svg('no', 260, 260, '<path d="M40 40 L220 220 M220 40 L40 220" stroke="#c8102e" stroke-width="42" stroke-linecap="round"/>')
  + svg('clock', 500, 500, `<circle cx="250" cy="250" r="225" fill="#fbf8f1" ${EDGE}/>` + Array.from({ length: 12 }, (_, i) => `<path d="M250 50 v34" stroke="#26241f" stroke-width="12" transform="rotate(${i * 30} 250 250)"/>`).join('') + '<path class="hh" d="M250 250 V130" stroke="#26241f" stroke-width="24" stroke-linecap="round"/><path class="mh" d="M250 250 V80" stroke="#1677d2" stroke-width="14" stroke-linecap="round"/><circle cx="250" cy="250" r="20" fill="#c8102e"/>')
  + cap('k5a', 'jarakkan', '10 CM', 'belakang & tepi · elak matahari') + cap('k5b', 'lepas sterilize,', 'TUNGGU', 'air sejuk balik, sampai 2 jam');
S.s6 = bg('desk.jpg', 'filter:sepia(.65) saturate(1.8) hue-rotate(-18deg) brightness(.93)') + '<div class="foot"></div>'
  + tag('h6', 'TAK PANAS?', 700, 160, 92, 'red')
  + ring('hot', 'Hot', '#c8102e', '<path d="M160 215 c-30 -35 30 -55 0 -95 M210 215 c-30 -35 30 -55 0 -95 M260 215 c-30 -35 30 -55 0 -95" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/>')
  + svg('lock', 190, 210, `<g class="shackle"><path d="M52 100 V62 a43 43 0 0 1 86 0 V100" fill="none" stroke="#cfd6dd" stroke-width="24"/></g><rect x="20" y="92" width="150" height="112" rx="18" fill="#ffd84a" ${EDGE}/><circle cx="95" cy="140" r="16" fill="#26241f"/><path d="M95 145 v30" stroke="#26241f" stroke-width="14"/>`)
  + cup('cup1', '#d8c3a0') + cup('cup2', '#e8862c') + steam('stm') + tag('l1', 'suam', 230, 90, 50, 'cream') + tag('l2', 'PANAS ✓', 320, 96, 54)
  + jug('jug') + ring('tmr', 'minit', '#1c2a4e', '<text class="num" x="210" y="230" text-anchor="middle" font-family="Mono" font-size="120">0</text>') + tag('l3', '2 L+', 300, 130, 90, 'cream') + tag('l4', '10–15 MINIT', 520, 110, 62)
  + cap('k6a', 'tahan 3 saat', 'UNLOCK', 'butang Hot') + cap('k6b', 'cawan pertama suam?', 'BUANG', 'guna cawan kedua') + cap('k6c', 'ambil banyak air panas?', 'REHAT DULU', 'tunggu 10–15 minit');
S.s7 = bg('sky.jpg', 'filter:brightness(.8) saturate(1.15)') + sheet('bt7', 'black_top2', 1300) + sheet('bb7', 'black_bot2', 2000) + img('b1', 'assets/skill/bird1.webp', 289, 270) + img('b4', 'assets/skill/bird4.webp', 288, 299)
  + tick('v1', 'Injap buka, hos tak lipat') + tick('v2', 'Penapis: 6 & 12 bulan') + tick('v3', 'Jarak 10 cm dari dinding') + tick('v4', 'Tahan butang Hot 3 saat')
  + tag('ms', 'MASIH SAMA?', 700, 150, 88, 'red') + card('svc', 860, 250, '<h4 style="font-size:70px">Hubungi servis LG</h4><p>jangan buka mesin sendiri</p>');
S.s8 = bg('bluepaper.jpg') + img('c81', 'assets/skill/cloud1.webp', 702, 419) + img('c82', 'assets/skill/cloud3.webp', 705, 369)
  + '<div class="title" id="t8" style="font-size:104px">' + ['NAK CARI', 'PENAPIS AIR'].map(letters).join('<br>') + '</div>'
  + tag('tn', 'TAK NEKAN-NEKAN?', 980, 160, 88)
  + map('mp') + img('e516', 'assets/st/wd516.webp', 0, 0) + img('e518', 'assets/st/wd518.webp', 0, 0) + pin('pn')
  + tag('wi', 'BOLEH WALK IN', 700, 110, 62, 'cream') + tag('km', 'KIPMALL BANGI', 1000, 180, 112, 'red') + tag('jm', 'JUMPA ANDA DI SANA!', 960, 130, 66, 'ink') + star('st8');

$('root').innerHTML = Object.entries(S).map(([k, v]) => `<div class="scene" id="${k}">${v}</div>`).join('')
  + '<div class="scene" id="top" style="visibility:visible">' + tag('mdl', 'LG PuriCare · WD516AN / WD518AN', 820, 74, 34, 'cream flat') + ['SLOW', 'SEJUK', 'PANAS'].map((l, i) => `<div class="pc" id="pg${i}" data-w="300" data-h="72" style="border-radius:36px;font:800 36px/72px InterT;text-align:center;box-shadow:0 8px 16px rgba(0,0,0,.3)"></div>`).join('') + sheet('shc', 'sheet_cream', 2760) + sheet('shb', 'sheet_blue', 2760) + '</div>';

// ---------------------------------------------------------------- motion
function put(id, x, y, s = 1, r = 0, o = 1) {
  const e = $(id), w = +e.dataset.w, h = +e.dataset.h;
  e.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
  e.style.opacity = o; e.style.visibility = o > .002 && s > .002 ? 'inherit' : 'hidden';
}
const spring = x => x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(13 * x);
function bounce(sel, t, t0, gap = .035, wave = 3) {
  const list = typeof sel === 'string' ? document.querySelectorAll(sel) : sel.querySelectorAll('i');
  list.forEach((e, i) => {
    const x = t - t0 - i * gap, k = spring(x), sq = x > 0 ? .28 * Math.exp(-7 * x) * Math.sin(20 * x) : 0;
    e.style.opacity = x > 0 ? 1 : 0;
    e.style.transform = `translateY(${((1 - k) * -120 + wave * Math.sin(t * 5 - i * .55)).toFixed(2)}px) scale(${(1 + sq).toFixed(3)},${(1 - sq).toFixed(3)})`;
  });
}
// a piece thrown onto the page at t0: from below with a small turn, settling with a little overshoot; gone after t1
const L = {};                                        // id -> [t0, sound]
function land(id, t, t0, x, y, { s = 1, r = 0, t1 = 99, dy = 520, dr = 12, d = .55, sfx = 'pops' } = {}) {
  if (!L[id]) { L[id] = 1; if (sfx) cue(sfx, t0 + .1); }
  const p = P(t, t0, d), b = back(p), q = inn(P(t, t1, .3));
  put(id, x - q * 1100, y + dy * (1 - b), s, r + dr * (1 - b) + sway(t, id.length + x) - 10 * q, p > 0 && q < 1 ? 1 : 0);
  if ($(id).classList.contains('tag')) bounce($(id), t, t0 + .12, .025, 2.5);
}
function caption(id, t, a, e) {                      // script word wipes on, big letters drop in, then the line
  const el = $(id), on = t >= a - .02 && t < e + .25;
  el.style.visibility = on ? 'inherit' : 'hidden'; if (!on) return;
  const s = el.children[0].firstChild, big = el.children[1].children, l = el.children[2].firstChild;
  s.style.clipPath = `inset(-40% ${((1 - io(P(t, a, .4))) * 112 - 12).toFixed(1)}% -40% -12%)`;
  bounce(el.children[1], t, a + .15, .035, 4);
  const w = out(P(t, a + .5, .3)); l.style.opacity = w; l.style.transform = `translateY(${((1 - w) * 18).toFixed(2)}px)`;
  const q = si(P(t, e, .25)); el.style.opacity = 1 - q; el.style.transform = `translateY(${(-q * 22).toFixed(2)}px)`;
}
const arc = (id, p) => { const a = $(id).querySelector('.arc'); a.style.strokeDashoffset = 1 - p; a.style.visibility = p > .002 ? 'inherit' : 'hidden'; };
const size = (id, h) => [id, h];

const CUTS = [4.1, 10.35, 15.55, 26.3, 33.9, 44.75, 46.95];          // voice time + LEAD, in the pause before each new line
const CAPS = { k2: [9.0, 10.3], k3a: [11.4, 13.45], k3b: [13.75, 15.5], k4a: [16.6, 18.95], k4b: [19.05, 22.6], k4c: [23.0, 26.2],
  k5a: [27.45, 30.95], k5b: [31.2, 33.85], k6a: [35.1, 37.7], k6b: [37.85, 40.8], k6c: [40.95, 44.6] };

const scenes = {
  s1(t) {
    const g = lerp(.35, 1, out(P(t, 0, .7)));
    put('bt1', 540, 420 - 190 * g - 600, 1, -3); put('bb1', 540, 1600 + 150 * g + 1000, 1, -3);
    bounce('#t1 i', t, .02, .05, 5);
    land('h516', t, -.15, 345, 960, { r: -3, dy: 700, sfx: 'whooshes' }); land('h518', t, .05, 750, 1040, { r: 3, dy: 700, sfx: null });
    land('q1', t, 1.4, 300, 640, { r: -8, sfx: 'snaps' }); land('q2', t, 2.3, 700, 820, { r: 6, sfx: 'snaps' }); land('q3', t, 3.15, 540, 1420, { r: -4, sfx: 'snaps' });
  },
  s2(t) {
    put('sun2', 220, 330, .62, hold(t) * 4);
    land('m516', t, 4.55, 330, 790, { s: .9, r: -2, sfx: 'bounces' }); land('n516', t, 5.1, 300, 1110, { r: -5 });
    land('m518', t, 6.95, 775, 810, { s: .9, r: 2, sfx: 'bounces' }); land('n518', t, 7.5, 770, 1150, { r: 4 });
    [1, 2, 3].forEach(i => land('n' + i, t, 8.9 + i * .28, 240 + (i - 1) * 300, 295, { s: .85, r: (i - 2) * 4, sfx: 'pops', dy: -420 }));
    caption('k2', t, ...CAPS.k2);
  },
  s3(t) {
    put('c31', 130 + 14 * t, 430, .6); put('c32', 1150 - 12 * t, 1080, .62);
    land('h3', t, 10.5, 540, 400, { r: -3, sfx: 'bounces' });
    land('valve', t, 10.9, 540, 840, { s: 1.2, t1: 13.4, sfx: 'pops' });
    const v = $('valve'), turn = io(P(t, 11.7, 1.3));                 // handle: across the pipe (shut) -> along it (open)
    v.querySelector('.handle').setAttribute('transform', `rotate(${-90 * turn} 400 250)`);
    v.querySelector('.turn').style.strokeDashoffset = 1 - io(P(t, 11.45, .7));
    v.querySelector('.head').style.opacity = P(t, 12.0, .2);
    land('hose', t, 13.55, 540, 850, { s: 1.2, sfx: 'whooshes' });
    const fix = back(P(t, 14.35, .6), 1.6), y = k => lerp(k[0], k[1], fix).toFixed(1), h = $('hose');
    const d = `M20 250 C 200 250, ${y([420, 260])} ${y([250, 250])}, ${y([420, 410])} ${y([120, 250])} S ${y([420, 620])} 250, 800 250`;
    ['.h0', '.h1', '.h2'].forEach(c => h.querySelector(c).setAttribute('d', d));
    h.querySelector('.h2').style.strokeDashoffset = -t * (t > 14.6 ? 260 : 40);
    h.querySelector('.x').style.opacity = t > 14.0 && t < 14.5 ? 1 : 0;
    caption('k3a', t, ...CAPS.k3a); caption('k3b', t, ...CAPS.k3b);
  },
  s4(t) {
    land('h4', t, 15.7, 540, 400, { r: 3, sfx: 'bounces' });
    land('dsp', t, 15.85, 540, 760, { s: 1.15, t1: 18.85 });
    $('dsp').querySelector('.face').setAttribute('fill', t > 17.15 && (t > 17.75 || Math.floor((t - 17.15) * 8) % 2 === 0) ? '#f08a14' : '#1677d2');
    land('fa', t, 19.05, 320, 755, { r: -4, t1: 22.6 }); land('ma', t, 19.45, 320, 1030, { r: -2, t1: 22.6, sfx: 'snaps', dy: 180 }); meter('ma', t, 19.6, 6);
    land('fb', t, 20.7, 760, 755, { r: 4, t1: 22.6 }); land('mb', t, 21.1, 760, 1030, { r: 2, t1: 22.6, sfx: 'snaps', dy: 180 }); meter('mb', t, 21.25, 12);
    land('vc', t, 20.0, 540, 1160, { dy: 180, t1: 22.6, sfx: null });
    land('cold', t, 22.75, 540, 760, { s: 1.2 });
    arc('cold', P(t, 24.0, 1.9));
    land('ok4', t, 26.0 - .1, 540, 1085, { r: -5, sfx: 'dings', d: .3, dy: 200 });
    caption('k4a', t, ...CAPS.k4a); caption('k4b', t, ...CAPS.k4b); caption('k4c', t, ...CAPS.k4c);
  },
  s5(t) {
    land('h5', t, 26.45, 540, 400, { r: -2, sfx: 'bounces' });
    land('wall', t, 26.8, 95, 780, { t1: 30.95, dr: 0, sfx: null });
    land('p5', t, 27.1, 655, 850, { t1: 30.95 });
    land('gap', t, 28.0, 315, 1000, { t1: 30.95, dr: 0 }); land('cm', t, 28.2, 325, 930, { r: -6, t1: 30.95, sfx: 'snaps' });
    $('cm').querySelectorAll('i')[0].textContent = t < 28.9 ? String(Math.min(1, Math.floor(P(t, 28.3, .6) * 2))) : '1';
    $('cm').querySelectorAll('i')[1].textContent = String(t < 28.9 ? Math.floor(P(t, 28.3, .6) * 9.9) : 0);
    land('sun5', t, 29.55, 935, 525, { s: .36, t1: 30.95, sfx: null }); land('no', t, 29.95, 935, 525, { s: .72, t1: 30.95, d: .3, sfx: 'stamps' });
    land('clock', t, 31.15, 390, 800, { sfx: 'whooshes' }); land('th', t, 31.4, 850, 800, { sfx: 'pops' });
    const cool = si(P(t, 32.1, 1.5)), th = $('th'), col = th.querySelector('.col');
    col.setAttribute('y', 80 + 270 * cool); col.setAttribute('height', 360 - 270 * cool);
    th.querySelectorAll('.liq').forEach(e => e.setAttribute('fill', cool < .5 ? '#c8102e' : '#1677d2'));
    const h = io(P(t, 32.1, 1.5)) * 2;                                  // two hours go round
    $('clock').querySelector('.hh').setAttribute('transform', `rotate(${h * 30} 250 250)`);
    $('clock').querySelector('.mh').setAttribute('transform', `rotate(${h * 360} 250 250)`);
    caption('k5a', t, ...CAPS.k5a); caption('k5b', t, ...CAPS.k5b);
  },
  s6(t) {
    land('h6', t, 34.05, 540, 400, { r: 3, sfx: 'bounces' });
    land('hot', t, 34.6, 540, 780, { s: 1.15, t1: 37.6 }); arc('hot', P(t, 35.55, 1.5));
    land('lock', t, 35.0, 800, 970, { r: 8, t1: 37.6, sfx: null });
    $('lock').querySelector('.shackle').setAttribute('transform', `translate(0 ${-34 * back(P(t, 37.05, .3), 2)})`);
    land('cup1', t, 37.8, 300, 830, { s: 1.15, r: t > 39.05 ? -35 * out(P(t, 39.05, .3)) : 0, t1: 39.4 }); land('l1', t, 38.45, 300, 1070, { r: -5, t1: 39.4, dy: 120 });
    land('cup2', t, 39.75, 640, 840, { s: 1.25, t1: 40.8 }); land('l2', t, 40.3, 640, 1090, { r: 4, t1: 40.8, sfx: 'dings', dy: 120 });
    const st = $('stm'); put('stm', 610, 590 - 14 * ((t * 1.6) % 1), 1, sway(t, 1, 3, 1), t > 40.0 && t < 40.85 ? 1 : 0); st.style.opacity = P(t, 40.0, .2);
    land('jug', t, 41.05, 300, 790, { sfx: 'whooshes' }); land('l3', t, 41.9, 300, 1120, { r: -4, sfx: 'snaps', dy: 150 });
    const f = 392 * si(P(t, 41.25, 1.0)), fill = $('jug').querySelector('.fill'); fill.setAttribute('y', 522 - f);
    land('tmr', t, 42.5, 800, 760, { s: .95, sfx: 'pops' }); arc('tmr', P(t, 42.8, 1.4));
    $('tmr').querySelector('.num').textContent = Math.round(15 * P(t, 42.8, 1.4));
    land('l4', t, 43.3, 720, 1090, { r: 4, sfx: 'dings', dy: 150 });
    caption('k6a', t, ...CAPS.k6a); caption('k6b', t, ...CAPS.k6b); caption('k6c', t, ...CAPS.k6c);
  },
  s7(t) {
    put('bt7', 540, 300 - 650, 1, -3); put('bb7', 540, 1760 + 1000, 1, -3);
    put('b1', -150 + 400 * (t - 44.7), 260 + 18 * Math.sin(hold(t) * 6), .6, sway(t, 1, 6, 1.3)); put('b4', 1230 - 320 * (t - 44.7), 1560 + 16 * Math.sin(hold(t) * 5), .5, sway(t, 2, 6, 1.2));
    [1, 2, 3, 4].forEach(i => land('v' + i, t, 44.5 + i * .12, 540, 270 + i * 165, { r: (i % 2 ? -1.5 : 1.5), d: .35, sfx: 'dings', dy: 300 }));
    land('ms', t, 44.9, 540, 1130, { r: -3, sfx: 'stamps', d: .4 });
    land('svc', t, 45.3, 540, 1360, { r: 2, sfx: 'bounces', d: .4 }); bounce($('svc'), t, 45.7, .02, 2);
  },
  s8(t) {
    put('c81', 100 + 14 * (t - 47), 470, .6); put('c82', 1130 - 12 * (t - 47), 1500, .62);
    bounce('#t8 i', t, 46.95, .04, 5);
    land('tn', t, 48.3, 540, 560, { r: -3, sfx: 'bounces' });
    land('mp', t, 49.2, 540, 900, { sfx: 'whooshes' });
    $('mp').querySelector('.route').style.strokeDashoffset = -t * 90;
    const pulse = (t * 1.3) % 1, ring = $('mp').querySelector('.pulse');
    ring.setAttribute('rx', 40 + 100 * pulse); ring.setAttribute('ry', 14 + 34 * pulse); ring.style.opacity = t > 50.6 ? 1 - pulse : 0;
    land('e516', t, 49.45, 180, 880, { s: .5, r: -4 }); land('e518', t, 49.6, 900, 900, { s: .5, r: 4, sfx: null });
    land('pn', t, 50.3, 540, 830 - (t > 51 ? 22 * Math.abs(Math.sin((t - 51) * 4)) : 0), { dy: -700, dr: 0, sfx: 'stamps' });
    land('wi', t, 49.55, 540, 1190, { r: 2, sfx: 'snaps' });
    land('km', t, 50.35, 540, 1335, { r: -2, sfx: 'bounces' });
    land('jm', t, 51.5, 540, 1480, { r: 1.5, sfx: 'dings' });
    land('st8', t, 51.9, 955, 700, { s: .7, sfx: 'coins' });
  }
};
// month meter: cells light one by one up to n
function meter(id, t, t0, n) {
  const e = $(id), k = Math.floor(n * P(t, t0, .9) + 1e-6);
  e.querySelectorAll('.c').forEach((c, i) => c.setAttribute('fill', i < k ? c.dataset.on : '#d9d4c7'));
  e.querySelector('text').textContent = `${k} BULAN`;
}

CUTS.forEach(c => cue('whooshes', c - .2));
Object.values(CAPS).forEach(([a]) => { cue('bounces', a + .2); for (let i = 0; i < 7; i++) cue('typing', a + .2 + i * .056); });
[0, 48.4].forEach(t => cue('bounces', t + .15)); cue('bounces', 47.0);
cue('coins', 25.9);

function seek(film) {
  const t = LEAD + (film - LEAD) * TEMPO;              // voice time: every number above is a word time in the take
  const n = CUTS.filter(c => t >= c).length;
  Object.keys(scenes).forEach((k, i) => { $(k).style.visibility = i === n ? 'visible' : 'hidden'; if (i === n) scenes[k](t); });
  put('mdl', 540, 170, 1, sway(t, 3, .5), n >= 2 && n <= 5 ? 1 : 0);
  const at = [-1, -1, 0, 0, 1, 2][n] ?? 3;              // which problem is on screen: slow (two scenes), cold, hot
  ['SLOW', 'SEJUK', 'PANAS'].forEach((l, i) => {
    const e = $('pg' + i), on = n >= 2 && n <= 5, now = at === i, done = at > i;
    e.textContent = `${done ? '✓' : i + 1}  ${l}`;
    e.style.background = now ? '#ffd84a' : done ? '#1f8a4c' : '#fbf8f1'; e.style.color = done ? '#fff' : '#15130f';
    put('pg' + i, 225 + i * 315, 260, now ? 1.06 + .03 * Math.sin(t * 7) : .92, 0, on ? 1 : 0);
  });
  // torn sheets cover the frame, the scene changes under them, they leave
  [['shc', 0], ['shb', 1]].forEach(([id, odd]) => {
    const c = CUTS.find((c, i) => i % 2 === odd && Math.abs(t - c) < .42);
    if (c === undefined) return put(id, 540, -5000, 1, 0, 0);
    put(id, 540, lerp(odd ? -1420 : 3340, odd ? 3340 : -1420, si(P(t, c - .42, .84))), 1, odd ? -2 : 2);
  });
}

async function build() {
  // sticker sizes come from the files themselves
  await Promise.all([...document.images].map(e => e.decode()));
  document.querySelectorAll('img.pc').forEach(e => { if (!+e.dataset.w) { e.dataset.w = e.naturalWidth; e.dataset.h = e.naturalHeight; } });
  document.querySelectorAll('.pc').forEach(e => { e.style.width = e.dataset.w + 'px'; e.style.height = e.dataset.h + 'px'; });
  await document.fonts.ready;
  for (let t = 0; t < DUR; t += .1) seek(t);          // one dry run collects every sound cue
  seek(0);
  return { DUR, cues };
}
// text check: a caption or tag that spills out of the frame or its own box
function problems() {
  const bad = [];
  document.querySelectorAll('.cb,.cl span,.cs span').forEach(e => { if (e.scrollWidth > 962) bad.push('caption too wide: ' + e.textContent); });
  document.querySelectorAll('.tag,.card').forEach(e => { e.style.visibility = 'visible'; if (e.scrollWidth > +e.dataset.w + 2 || e.scrollHeight > +e.dataset.h + 2) bad.push('text spills: ' + e.id); });
  return bad;
}
