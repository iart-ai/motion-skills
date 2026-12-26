// seek(t) draws the frame at t seconds. Everything is a pure function of t; VO word timings come from film.json.
const $ = (p, cls, html = '', style = '') => {
  const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = style; p.appendChild(e); return e;
};
const clamp = x => Math.min(1, Math.max(0, x));
const out = x => 1 - (1 - clamp(x)) ** 3;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
const spring = x => x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(13 * x);
const svgEl = (p, w, h, inner, style = '') => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', w); s.setAttribute('height', h); s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  s.style.cssText = style; s.innerHTML = inner; p.appendChild(s); return s;
};

function build(F) {
  const stage = document.getElementById('stage');
  const S = F.scenes, ids = Object.keys(S), DUR = F.dur, at = v => v + F.lead;
  const words = F.words.map(([w, a, b]) => ({ w, a: at(a), b: at(b) }));
  const anim = [], cues = { pops: [], bounces: [], whooshes: [], dings: [], splashes: [], stamps: [], coins: [], typing: [] };
  let uid = 0;

  // ---------- scenes: each new one opens through a washer-door iris ----------
  const scenes = {};
  const centers = [[540, 960], [540, 900], [180, 1500], [900, 1400], [540, 900], [160, 1000], [920, 1100], [320, 900], [540, 1000], [180, 1400], [540, 900]];
  ids.forEach((id, i) => {
    scenes[id] = { a: S[id], b: i + 1 < ids.length ? S[ids[i + 1]] : DUR, el: $(stage, 'scene', '', `z-index:${i + 1}`) };
  });
  const iris = $(stage, '', ''); iris.id = 'iris';
  anim.push(t => {
    iris.style.display = 'none';
    ids.forEach((id, i) => {
      const s = scenes[id], next = scenes[ids[i + 1]];
      const on = t >= s.a - (i ? .22 : 0) && t < (next ? next.a + .22 : DUR + 1);
      s.el.style.display = on ? '' : 'none';
      if (!on || !i) return;
      const p = clamp((t - (s.a - .22)) / .44), [x, y] = centers[i], R = Math.hypot(Math.max(x, 1080 - x), Math.max(y, 1920 - y)) + 60;
      const r = R * ease(p);
      s.el.style.clipPath = p < 1 ? `circle(${r}px at ${x}px ${y}px)` : 'none';
      if (p > 0 && p < 1) { iris.style.display = ''; iris.style.cssText = `left:${x - r - 26}px;top:${y - r - 26}px;width:${2 * r + 52}px;height:${2 * r + 52}px;z-index:20`; }
    });
  });
  ids.slice(1).forEach(id => cues.whooshes.push(S[id]));

  // ---------- backgrounds ----------
  function background(sc, c1, c2, ray = '#fff') {
    $(sc.el, 'bg', '', `background:radial-gradient(120% 80% at 50% 30%,${c1},${c2})`);
    const rays = $(sc.el, 'rays', '', `background:repeating-conic-gradient(${ray} 0 8deg,transparent 8deg 22deg)`);
    const bubbles = [...Array(14)].map((_, i) => {
      const d = 26 + (i * 37) % 90;
      return { el: $(sc.el, 'bub', '', `width:${d}px;height:${d}px;left:${(i * 271) % 1040}px;top:0;opacity:.5`), d, y: (i * 433) % 2100, v: 60 + (i * 53) % 110 };
    });
    anim.push(t => {
      rays.style.transform = `rotate(${t * 6}deg)`;
      bubbles.forEach((b, i) => b.el.style.transform = `translate(${Math.sin(t * 1.3 + i) * 22}px,${((b.y - t * b.v) % 2100 + 2100) % 2100 - 130}px)`);
    });
  }

  // ---------- entrances ----------
  const pop = (el, t0, { from = 'up', t1 = 1e9, sfx = 'pops', rot = 0, d = .55 } = {}) => {
    if (sfx) cues[sfx].push(t0 + .05);
    anim.push(t => {
      const p = (t - t0) / d, k = spring(p * .75), q = clamp((t - t1) / .18);
      el.style.visibility = t >= t0 && q < 1 ? 'visible' : 'hidden';
      const move = { up: `translate(0,${(1 - k) * 160}px)`, down: `translate(0,${(k - 1) * 160}px)`, left: `translate(${(k - 1) * 900}px,0)`, right: `translate(${(1 - k) * 900}px,0)`, scale: '' }[from];
      const s = (from === 'scale' ? k : .7 + .3 * k) * (1 - q);
      el.style.transform = `${move} scale(${s}) rotate(${rot + (1 - k) * 6}deg)`;
    });
    return el;
  };

  // ---------- 3D bouncing text: every letter is a stack of layers in real perspective ----------
  function text3d(sc, text, y, t0, { size = 130, face = '#fff', side = '#a50034', edge = '#3d0014', depth = 14, t1 = 1e9, stagger = .035, wobble = 1, sfx = true } = {}) {
    const box = $(sc.el, 't3', '', `top:${y}px`), word = $(box, 'word', '', `font-size:${size}px`);
    const chars = [...text].map(c => {
      const ch = $(word, 'ch');
      for (let i = depth; i > 0; i--) {
        const l = document.createElement('i'); l.textContent = c === ' ' ? '\u00a0' : c;
        l.style.cssText = `color:${i > depth - 3 ? edge : side};-webkit-text-stroke:${i === depth ? 12 : 3}px ${i === depth ? edge : i > depth - 3 ? edge : side};transform:translateZ(${-i * 2.6}px)`;
        ch.appendChild(l);
      }
      const f = document.createElement('i'); f.className = 'face'; f.textContent = c === ' ' ? '\u00a0' : c;
      f.style.cssText = `color:${face}`; ch.appendChild(f);
      return ch;
    });
    const fit = () => word.offsetWidth && Math.min(1, 940 / word.offsetWidth);      // 0 while the scene is hidden
    let k = 0;
    if (sfx) cues.bounces.push(t0 + .12);
    anim.push(t => {
      k ||= fit();
      const q = ease((t - t1) / .2);
      box.style.visibility = t >= t0 && q < 1 ? 'visible' : 'hidden';
      const age = t - t0;
      word.style.transform = `scale(${(k || 1) * (1 - q)}) rotateX(${12 + Math.sin(age * 2.1) * 4 * wobble}deg) rotateY(${Math.sin(age * 1.7) * 13 * wobble}deg)`;
      chars.forEach((ch, i) => {
        const p = age - i * stagger;
        if (p < 0) { ch.style.visibility = 'hidden'; return; }
        ch.style.visibility = 'inherit';
        const fall = .2, land = p - fall;
        let ty, sx = 1, sy = 1, rz = 0;
        if (land < 0) { const u = p / fall; ty = -330 * (1 - u * u); sy = 1.18; sx = .88; rz = (i % 2 ? 1 : -1) * 18 * (1 - u); }
        else {
          const damp = Math.exp(-land * 6.5);
          ty = -Math.abs(Math.sin(land * 11)) * 70 * damp;
          const squash = Math.exp(-land * 18) * .32; sy = 1 - squash; sx = 1 + squash * .8;
          ty += Math.sin(t * 4.2 - i * .55) * 5;                           // idle wave
          const beat = (p - 1.6) % 2.6; if (p > 1.6 && beat < .42) ty -= Math.sin(beat / .42 * Math.PI) * 26;
        }
        ch.style.transform = `translateY(${ty}px) rotate(${rz}deg) scale(${sx},${sy})`;
      });
    });
    return box;
  }

  // ---------- mascot ----------
  function mascot(sc, pose, t0, { x = 0, h = 560, from = 'up', t1 = 1e9, flip = false, y = 1920 } = {}) {
    const box = $(sc.el, 'mascot', '', `left:${x}px;bottom:${1920 - y - 8}px`);
    const im = new Image(); im.src = `assets/cut/p-${pose}.png`; im.style.height = h + 'px'; box.appendChild(im);
    pop(box, t0, { from, t1, sfx: null });
    anim.push(t => {
      const w = words.findLast(w => w.a <= t), talk = w && t < w.b ? Math.sin(clamp((t - w.a) / Math.max(.08, w.b - w.a)) * Math.PI) : 0;
      const land = t - t0 - .12, sq = land > 0 ? Math.exp(-land * 9) * Math.sin(land * 26) * .09 : 0;
      im.style.transform = `translateY(${-talk * 12}px) rotate(${Math.sin(t * 2.2) * 2}deg) scale(${(flip ? -1 : 1) * (1 + sq - talk * .008)},${1 - sq + talk * .022 + Math.sin(t * 3) * .006})`;
    });
    return box;
  }

  // ---------- washing machines, drawn and animated in SVG ----------
  const shirt = (c, s = 1) => `<path transform="scale(${s})" d="M-30-34 L-12-42 Q0-30 12-42 L30-34 L48-14 L32 0 L24-8 L24 40 L-24 40 L-24-8 L-32 0 L-48-14Z" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="3" stroke-linejoin="round"/>`;
  function washer(parent, x, y, w, { type = 'front', speed = 2.6, shake = null, dirty = false } = {}) {
    const id = 'w' + uid++, H = 500;
    const panel = `<rect x="34" y="28" width="120" height="46" rx="10" fill="#dfe3ea"/><rect x="178" y="30" width="84" height="42" rx="8" fill="#10223a"/>
      <text x="220" y="60" font-family="D" font-size="24" fill="#62e6ff" text-anchor="middle" class="lcd">0:45</text>
      <g transform="translate(330 51)"><circle r="33" fill="#c9ced8"/><circle r="25" fill="#f4f6f9"/><rect class="knob" x="-4" y="-24" width="8" height="20" rx="4" fill="#a50034"/></g>`;
    const body = `<ellipse cx="200" cy="492" rx="200" ry="20" fill="rgba(30,0,10,.3)"/>
      <rect x="6" y="6" width="388" height="478" rx="34" fill="#fdfdfe" stroke="#aeb6c4" stroke-width="6"/>`;
    const clothes = ['#2f7de1', '#ffc21c', '#e3124f', '#22b07d', '#8a5cf6', '#ff8a3d'];
    const drum = (cy, r) => `<clipPath id="${id}c"><circle cx="200" cy="${cy}" r="${r}"/></clipPath>
      <circle cx="200" cy="${cy}" r="${r + 28}" fill="#c5ccd8"/><circle cx="200" cy="${cy}" r="${r + 16}" fill="#eef1f6"/><circle cx="200" cy="${cy}" r="${r + 4}" fill="#6d7787"/>
      <circle cx="200" cy="${cy}" r="${r}" fill="#1c2b44"/>
      <g clip-path="url(#${id}c)"><g class="spin">${clothes.map((c, i) => `<g transform="rotate(${i * 60} 200 ${cy}) translate(200 ${cy + r * .56}) rotate(${i * 47})">${shirt(c, r / 110)}</g>`).join('')}</g>
        <path class="water" fill="rgba(90,190,255,.55)"/>${[...Array(9)].map((_, i) => `<circle class="fizz" r="${5 + i % 4 * 3}" fill="rgba(255,255,255,.8)"/>`).join('')}</g>
      <path d="M${200 - r * .75} ${cy - r * .3} A ${r * .82} ${r * .82} 0 0 1 ${200 - r * .1} ${cy - r * .8}" stroke="rgba(255,255,255,.6)" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    let inner;
    if (type === 'top') {
      inner = `${body}<rect x="6" y="6" width="388" height="132" rx="34" fill="#e9ecf2"/>
        <ellipse cx="200" cy="132" rx="150" ry="46" fill="#1c2b44" stroke="#8d97a8" stroke-width="10"/>
        <g class="spin2">${[0, 1, 2, 3, 4].map(i => `<g class="topc">${shirt(clothes[i], .62)}</g>`).join('')}</g>
        <g class="lid"><path d="M48 128 Q200 190 352 128 Q200 66 48 128Z" fill="rgba(170,215,255,.55)" stroke="#f7f9fc" stroke-width="12"/></g>
        <rect x="40" y="220" width="320" height="200" rx="22" fill="#f0f3f8"/><text x="200" y="300" font-family="D" font-size="46" fill="#a50034" text-anchor="middle">TOP</text><text x="200" y="356" font-family="D" font-size="46" fill="#a50034" text-anchor="middle">LOAD</text>
        <rect x="120" y="440" width="160" height="24" rx="12" fill="#c9ced8"/>`;
    } else {
      inner = `${body}<path d="M6 100 H394" stroke="#d5dae3" stroke-width="5"/>${panel}${drum(292, 128)}<rect x="30" y="448" width="340" height="14" rx="7" fill="#e3e7ee"/>`;
    }
    const s = svgEl(parent, 400, H, inner, `left:${x}px;top:${y}px;width:${w}px;height:${w * H / 400}px`);
    const q = sel => s.querySelector(sel), qa = sel => [...s.querySelectorAll(sel)];
    anim.push(t => {
      const sh = shake ? shake(t) : 0;
      s.style.translate = `${Math.sin(t * 71) * sh * 9}px ${Math.abs(Math.sin(t * 53)) * -sh * 10}px`;
      s.style.rotate = `${Math.sin(t * 47) * sh * 1.8}deg`;
      if (type === 'top') {
        const open = .5 - .5 * Math.cos(t * 2.4);
        q('.lid').setAttribute('transform', `translate(0 ${-open * 96}) translate(200 128) scale(1 ${1 - open * .45}) translate(-200 -128)`);
        qa('.topc').forEach((g, i) => { const a = t * speed + i * 1.26; g.setAttribute('transform', `translate(${200 + Math.cos(a) * 92} ${132 + Math.sin(a) * 24}) rotate(${a * 57}) scale(.8 .55)`); });
      } else {
        q('.spin').setAttribute('transform', `rotate(${t * speed * 57 + Math.sin(t * 2) * 20} 200 292)`);
        const lv = 322 + Math.sin(t * 2.3) * 8;
        let d = `M60 ${lv}`;
        for (let px = 60; px <= 340; px += 20) d += ` L${px} ${lv + Math.sin(px * .045 + t * 6) * 9}`;
        q('.water').setAttribute('d', d + ' L340 440 L60 440Z');
        qa('.fizz').forEach((c, i) => { const p = (t * (.35 + i * .04) + i * .13) % 1; c.setAttribute('cx', 110 + (i * 67) % 185 + Math.sin(t * 3 + i) * 9); c.setAttribute('cy', 410 - p * 170); c.setAttribute('opacity', 1 - p); });
        q('.knob').setAttribute('transform', `rotate(${Math.floor(t * 1.4) * 40})`);
        if (dirty) q('.lcd').textContent = Math.floor(t * 4) % 2 ? '!!' : '0:45';
      }
    });
    return s;
  }

  const person = (c, s) => `<svg width="${40 * s}" height="${62 * s}" viewBox="0 0 40 62" style="position:static"><circle cx="20" cy="13" r="12" fill="${c}"/><path d="M2 62 V44 Q2 28 20 28 Q38 28 38 44 V62Z" fill="${c}"/></svg>`;

  // ============ 1 hook: the problem ============
  let s = scenes.hook;
  background(s, '#ff5a72', '#8d0030');
  text3d(s, 'BAJU TAK', 190, -.15, { size: 168 });
  text3d(s, 'BERSIH?', 370, at(.66), { size: 196, face: '#ffd21e' });
  const wm1 = washer(s.el, 275, 590, 530, { speed: 5, shake: t => t > at(1.5) ? 1 : .25, dirty: true });
  pop(wm1, -.3, { from: 'scale', sfx: null });
  [[at(1.55), 1], [at(2.15), 2], [at(2.85), 3]].forEach(([t0, n], i, all) => {
    const b = $(s.el, 'badge', `<div style="font-size:30px;letter-spacing:3px">BASUH</div><div style="font-size:92px;line-height:1">${n}×</div>`,
      'left:750px;top:590px;width:270px;padding:12px;background:#ffd21e;color:#4a0018;z-index:6');
    pop(b, t0, { from: 'scale', sfx: 'dings', t1: all[i + 1]?.[0] ?? 1e9, rot: 8 });
  });
  [[150, 650, '#d7c7a0', -18], [930, 960, '#b9d2e8', 20], [130, 1060, '#f0c4cf', 12]].forEach(([x, y, c, r], i) => {
    const g = svgEl(s.el, 160, 150, `<g transform="translate(80 75)">${shirt(c, 1.55)}<circle cx="-8" cy="4" r="14" fill="#7a5a2a" opacity=".75"/><circle cx="16" cy="28" r="10" fill="#6b4a20" opacity=".7"/><circle cx="12" cy="-10" r="7" fill="#7a5a2a" opacity=".7"/></g>`, `left:${x - 80}px;top:${y}px`);
    pop(g, at(.3 + i * .35), { from: 'scale', rot: r });
    anim.push(t => g.style.translate = `0 ${Math.sin(t * 3 + i * 2) * 18}px`);
  });
  mascot(s, 'wow', at(.1), { x: -30, h: 560, from: 'left' });

  // ============ 2 the cause ============
  s = scenes.padan;
  background(s, '#3b4a78', '#10142c', '#8fb4ff');
  text3d(s, 'MESIN TAK', 190, at(3.9), { size: 150 });
  text3d(s, 'PADAN?', 355, at(4.95), { size: 196, face: '#ff4d6d', side: '#ffffff', edge: '#7a8099' });
  const fam = $(s.el, 'card', '', 'left:60px;top:620px;width:960px;height:190px;display:flex;align-items:flex-end;justify-content:center;gap:34px;padding-bottom:22px');
  pop(fam, at(4.3), { from: 'left' });
  ['#a50034', '#e3124f', '#2f7de1', '#22b07d', '#ff8a3d', '#8a5cf6'].forEach((c, i) => {
    const h = $(fam, '', person(c, i < 2 ? 2.4 : 1.7)); pop(h, at(4.5 + i * .12), { from: 'down', sfx: null });
  });
  const small = washer(s.el, 610, 900, 310, { speed: 7, shake: t => 1 });
  pop(small, at(4.7), { from: 'right', sfx: null });
  const pile = svgEl(s.el, 480, 420, '', 'left:70px;top:860px');
  const cols = ['#2f7de1', '#ffc21c', '#e3124f', '#22b07d', '#8a5cf6', '#ff8a3d', '#4fd0e0', '#f06292'];
  const items = [...Array(22)].map((_, i) => {
    const row = i < 7 ? 0 : i < 13 ? 1 : i < 18 ? 2 : i < 21 ? 3 : 4, col = i - [0, 7, 13, 18, 21][row];
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = shirt(cols[i % 8], 1.15); pile.appendChild(g);
    return { g, x: 60 + col * 60 + row * 30, y: 370 - row * 62, r: ((i * 73) % 90) - 45, t0: at(4.5) + i * .075 };
  });
  anim.push(t => items.forEach(o => {
    const p = clamp((t - o.t0) / .35);
    o.g.style.display = t >= o.t0 ? '' : 'none';
    o.g.setAttribute('transform', `translate(${o.x} ${o.y - (1 - p * p) * 560}) rotate(${o.r + (1 - p) * 200})`);
  }));
  pop($(s.el, 'badge', '✕', 'left:850px;top:880px;width:170px;height:170px;border-radius:50%;background:#e3124f;color:#fff;font-size:110px;line-height:150px;z-index:6'), at(5.45), { from: 'scale', sfx: 'stamps' });
  mascot(s, 'think', at(4.1), { x: 640, h: 540, from: 'right' });

  // ============ 3 three tips ============
  s = scenes.tiga;
  background(s, '#ffe15a', '#ff9d00');
  text3d(s, '3 TIP', 200, at(7.05), { size: 300, face: '#a50034', side: '#ffffff', edge: '#8a4b00', depth: 18 });
  text3d(s, 'PILIH MESIN BASUH', 570, at(8.25), { size: 100, face: '#ffffff' });
  [['1', 'Ahli keluarga', person('#a50034', 1.25) + person('#e3124f', 1.25) + person('#2f7de1', .95)],
   ['2', 'Jenis mesin', `<svg width="90" height="90" viewBox="0 0 90 90" style="position:static"><rect x="8" y="4" width="74" height="82" rx="12" fill="#a50034"/><circle cx="45" cy="52" r="24" fill="#fff"/><circle cx="45" cy="52" r="15" fill="#2f7de1"/><rect x="18" y="12" width="26" height="9" rx="4" fill="#fff"/></svg>`],
   ['3', 'Ukur ruang', `<svg width="96" height="80" viewBox="0 0 96 80" style="position:static"><rect x="4" y="22" width="88" height="36" rx="8" fill="#a50034"/><path d="M16 22v16M30 22v10M44 22v16M58 22v10M72 22v16" stroke="#fff" stroke-width="5"/></svg>`]
  ].forEach(([n, label, icon], i) => {
    const c = $(s.el, 'card', `<b style="flex:none;width:100px;height:100px;border-radius:50%;background:#111318;color:#fff;font:900 60px D;display:grid;place-items:center">${n}</b>
      <span style="font:900 58px D;flex:1">${label}</span><div style="display:flex;align-items:flex-end;gap:4px">${icon}</div>`,
      `left:70px;top:${760 + i * 175}px;width:940px;height:148px;display:flex;align-items:center;gap:34px;padding:0 36px`);
    pop(c, at(7.6 + i * .38), { from: i % 2 ? 'right' : 'left', sfx: 'dings' });
  });
  mascot(s, 'tips', at(7.2), { x: 300, h: 500 });

  // ============ 4 tip 1: capacity by family size ============
  s = scenes.keluarga;
  background(s, '#e3124f', '#5a0020');
  pop($(s.el, 'pill', 'TIP 1 / 3', 'top:175px'), s.a + .1, { from: 'down' });
  text3d(s, 'KIRA AHLI', 250, at(9.75), { size: 140 });
  text3d(s, 'KELUARGA', 395, at(10.95), { size: 140, face: '#ffd21e' });
  const tiers = [['1–2 orang', '≤ 7.5', 2, .34, 12.08], ['3–4 orang', '8–9.5', 4, .52, 14.64], ['5–6 orang', '10–11', 6, .72, 17.84], ['7+ orang', '12+', 8, 1, 20.8]];
  tiers.forEach(([label, kg, n, fill, v], i) => {
    const t0 = at(v), t1 = i < 3 ? at(tiers[i + 1][4]) : 1e9;
    const wrap = $(s.el, '', '', `left:50px;top:${600 + i * 160}px;width:980px;height:142px`);
    const c = $(wrap, 'card abs', `<div style="width:250px;display:flex;flex-wrap:wrap;gap:4px;align-content:center;align-items:flex-end">${[...Array(n)].map((_, k) => person(k % 2 ? '#e3124f' : '#a50034', n > 4 ? .82 : 1.15)).join('')}</div>
      <div style="width:330px"><div style="font:900 40px D">${label}</div><div style="margin-top:12px;height:24px;border-radius:12px;background:#f1d5dd;overflow:hidden"><i class="bar" style="display:block;height:100%;background:linear-gradient(90deg,#ff6b8b,#a50034)"></i></div></div>
      <div style="flex:1;text-align:right;white-space:nowrap;font:900 74px D;color:#a50034">${kg}<span style="font-size:36px"> kg</span></div>`,
      'inset:0;display:flex;align-items:center;gap:26px;padding:0 30px');
    const bar = c.querySelector('.bar'), sil = $(wrap, 'card abs', `<div style="font:900 44px D;color:#fff;opacity:.55;text-align:center;line-height:142px">?</div>`, 'inset:0;background:rgba(255,255,255,.14);box-shadow:none');
    pop(c, t0 - .1, { from: 'left', sfx: 'dings' });
    anim.push(t => {
      sil.style.visibility = t < t0 - .1 ? 'visible' : 'hidden';
      bar.style.width = `${fill * 100 * out((t - t0) / .8)}%`;
      const on = t >= t0 - .1 && t < t1 - .1 && t < at(23.4);
      wrap.style.scale = 1 + .035 * ease((t - t0) / .2) * (1 - ease((t - t1) / .2));
      wrap.style.zIndex = on ? 3 : 1;
      c.style.background = on ? '#ffe566' : '#fff';
    });
  });
  mascot(s, 'present', s.a + .2, { x: -20, h: 500, from: 'left', t1: at(17.7) });
  mascot(s, 'thumb', at(17.85), { x: -20, h: 500 });
  const tee = $(s.el, 'card', `${`<svg width="120" height="112" viewBox="-55 -48 110 96" style="position:static">${shirt('#2f7de1', 1)}</svg>`}<div style="font:900 40px D;line-height:1.25">5 helai T-shirt<br><span style="color:#a50034;font-size:52px">≈ 1 kg</span></div>`,
    'left:520px;top:1530px;width:510px;padding:26px 28px;display:flex;align-items:center;gap:24px;z-index:6');
  pop(tee, at(12.6), { from: 'right' });
  pop($(s.el, 'foot', 'Anggaran ikut panduan saiz LG Malaysia. Selimut tebal perlukan kapasiti lebih besar.', 'top:1760px;left:500px;right:40px;font-size:24px'), at(13), { sfx: null });

  // ============ 5 tip 2: type ============
  s = scenes.jenis;
  background(s, '#21b6c9', '#064a6b');
  pop($(s.el, 'pill', 'TIP 2 / 3', 'top:175px'), s.a + .1, { from: 'down' });
  text3d(s, 'PILIH JENIS', 270, at(23.7), { size: 156, face: '#ffffff', side: '#063a55', edge: '#02202f' });
  [['front', 'FRONT LOAD', 'Jimat air<br>Lembut pada kain', 25.52, 28.32], ['top', 'TOP LOAD', 'Senang nak<br>tambah baju', 28.32, 30.4], ['combo', 'WASHER DRYER', 'Takde tempat sidai?<br>Basuh + kering', 30.4, 99]]
    .forEach(([type, name, sub, v, next], i) => {
      const c = $(s.el, 'card', `<div style="position:absolute;left:300px;top:44px;right:16px"><div style="font:900 ${i === 2 ? 50 : 60}px D;color:#a50034">${name}</div><div class="sub" style="font:700 38px U;line-height:1.3;margin-top:10px">${sub}</div></div>`,
        `left:50px;top:${520 + i * 270}px;width:980px;height:248px`);
      const hold = $(s.el, 'card', '<div style="font:900 64px D;color:#fff;opacity:.65;text-align:center;line-height:248px">?</div>', `left:50px;top:${520 + i * 270}px;width:980px;height:248px;background:rgba(255,255,255,.14);box-shadow:none`);
      pop(hold, s.a + .25 + i * .18, { from: 'scale', sfx: null, t1: at(v) - .12 });
      s.el.appendChild(c);
      pop(c, at(v) - .1, { from: i % 2 ? 'right' : 'left', sfx: 'splashes' });
      washer(c, 52, 8, 184, { type: type === 'top' ? 'top' : 'front', speed: type === 'combo' ? 6 : 3 });
      if (type === 'combo') {
        const heat = svgEl(c, 90, 150, [0, 1, 2].map(k => `<path class="h" d="M${18 + k * 28} 140 q-18 -26 0 -52 q18 -26 0 -52" stroke="#ff8a3d" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="40 26"/>`).join(''), 'left:850px;top:66px;opacity:.9');
        anim.push(t => heat.querySelectorAll('.h').forEach((p, k) => p.setAttribute('stroke-dashoffset', t * 90 + k * 20)));
      }
      anim.push(t => { const on = t >= at(v) - .1 && t < at(next) - .1 && t < at(32.7); c.style.background = on ? '#ffe566' : '#fff'; c.style.scale = 1 + (on ? .03 * ease((t - at(v)) / .2) : 0); });
    });
  mascot(s, 'dengar', s.a + .2, { x: 690, h: 470, from: 'right', t1: at(28.2) });
  mascot(s, 'ok', at(28.35), { x: 700, h: 480, from: 'right' });

  // ============ 6 tip 3: space ============
  s = scenes.ruang;
  background(s, '#2fbf8f', '#0a4a39');
  pop($(s.el, 'pill', 'TIP 3 / 3', 'top:175px'), s.a + .1, { from: 'down' });
  text3d(s, 'UKUR RUANG', 270, at(33.1), { size: 148, face: '#ffffff', side: '#07553f', edge: '#032e22' });
  const plan = $(s.el, 'card', '', 'left:70px;top:520px;width:940px;height:700px;background:#f6faf8');
  pop(plan, at(33.35), { from: 'up' });
  const d = svgEl(plan, 940, 700, `
    <defs><pattern id="hatch" width="22" height="22" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="11" height="22" fill="#8b97a5"/></pattern></defs>
    <text x="470" y="52" font-family="D" font-size="34" text-anchor="middle" fill="#5b6675">PANDANGAN ATAS</text>
    <path d="M110 70 H830 V600 H776 V124 H164 V600 H110Z" fill="url(#hatch)" stroke="#5b6675" stroke-width="5"/>
    <text x="470" y="107" font-family="D" font-size="28" text-anchor="middle" fill="#fff" stroke="#46505e" stroke-width="8" paint-order="stroke">DINDING</text>
    <g class="box"><rect x="226" y="236" width="488" height="360" rx="30" fill="#fff" stroke="#a50034" stroke-width="10"/>
      <rect x="260" y="538" width="420" height="34" rx="12" fill="#e3e7ee"/><circle cx="470" cy="390" r="104" fill="#e9ecf2" stroke="#c5ccd8" stroke-width="14"/><circle class="rot" cx="470" cy="390" r="70" fill="none" stroke="#2f7de1" stroke-width="22" stroke-dasharray="80 60"/>
      <text x="470" y="510" font-family="D" font-size="34" text-anchor="middle" fill="#a50034">MESIN BASUH</text></g>
    <g class="gap back" stroke="#e3124f" stroke-width="9" fill="none"><path d="M330 128 V232 M312 148 L330 128 L348 148 M312 212 L330 232 L348 212"/></g>
    <g class="gap sides" stroke="#e3124f" stroke-width="9" fill="none"><path d="M166 420 H224 M180 408 L166 420 L180 432 M210 408 L224 420 L210 432"/><path d="M716 420 H774 M730 408 L716 420 L730 432 M760 408 L774 420 L760 432"/></g>
    <g class="tape"><rect x="110" y="630" width="720" height="44" rx="8" fill="#ffd21e"/>${[...Array(37)].map((_, i) => `<path d="M${116 + i * 19.6} 630 v${i % 5 ? 12 : 24}" stroke="#4a3b00" stroke-width="3"/>`).join('')}</g>`);
  const box = d.querySelector('.box'), rot = d.querySelector('.rot'), tape = d.querySelector('.tape'), gb = d.querySelector('.back'), gs = d.querySelector('.sides');
  anim.push(t => {
    box.setAttribute('transform', `translate(0 ${(1 - spring((t - at(33.7)) * .8)) * 300})`);
    rot.setAttribute('transform', `rotate(${t * 140} 470 390)`);
    tape.setAttribute('transform', `translate(110 0) scale(${out((t - at(33.9)) / .9) || .001} 1) translate(-110 0)`);
    gb.style.opacity = t >= at(35.2) ? .6 + .4 * Math.abs(Math.sin(t * 6)) : 0;
    gs.style.opacity = t >= at(36.72) ? .6 + .4 * Math.abs(Math.sin(t * 6)) : 0;
  });
  const gap = (text, x, y, v, rotd) => pop($(s.el, 'badge', text, `left:${x}px;top:${y}px;padding:8px 24px;background:#e3124f;color:#fff;font-size:52px;z-index:6`), at(v), { from: 'scale', sfx: 'dings', rot: rotd });
  gap('10 cm', 470, 655, 35.2, -4);
  gap('2 cm', 50, 815, 36.72, -8);
  gap('2 cm', 840, 815, 36.95, 8);
  pop($(s.el, 'foot', 'Check juga lebar, tinggi &amp; dalam mesin, paip dan laluan pintu rumah.', 'top:1470px;left:540px;right:24px;font-size:29px'), at(36.2), { from: 'right', sfx: null });
  mascot(s, 'think', s.a + .2, { x: -20, h: 500, from: 'left', t1: at(36.6) });
  mascot(s, 'yakin', at(36.75), { x: 10, h: 500 });

  // ============ the dobi problem ============
  const inDobi = v => at(38.36 + v), inPromo = v => at(53.66 + v), inSub = v => at(v + 11.34), inCta = v => at(v + 28.94);
  const photo = (parent, src, css) => { const i = new Image(); i.src = 'assets/' + src; i.style.cssText = 'position:absolute;' + css; parent.appendChild(i); return i; };
  s = scenes.dobi;
  background(s, '#5d6470', '#1d2027', '#c9d2e0');
  text3d(s, 'ASYIK PERGI', 190, inDobi(-.05), { size: 142 });
  text3d(s, 'DOBI?', 345, inDobi(.55), { size: 205, face: '#ffd21e' });
  const shop = $(s.el, 'card', '', 'left:60px;top:590px;width:960px;height:600px;background:#d9dee8');
  pop(shop, s.a + .1, { from: 'up', sfx: null });
  [0, 1, 2, 3, 4, 5].forEach(i => washer(shop, 70 + (i % 3) * 295, 25 + Math.floor(i / 3) * 285, 228, { speed: 3 + i % 3, shake: t => .12 }));
  [['ANGKUT BAJU', 40, 640, 1.44, -7], ['TUNGGU MESIN', 480, 860, 2.61, 6], ['BUANG MASA!', 230, 1060, 3.76, -4]].forEach(([text, x, y, v, rot]) =>
    pop($(s.el, 'badge', text, `left:${x}px;top:${y}px;padding:10px 30px;background:#e3124f;color:#fff;font-size:60px;z-index:6`), inDobi(v), { from: 'scale', sfx: 'stamps', rot }));
  const clock = svgEl(s.el, 200, 200, '<circle cx="100" cy="100" r="92" fill="#fff" stroke="#111318" stroke-width="12"/><path class="h" d="M100 100 V48" stroke="#111318" stroke-width="12" stroke-linecap="round"/><path class="m" d="M100 100 V28" stroke="#e3124f" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="100" r="9" fill="#111318"/>', 'left:830px;top:520px;z-index:6');
  pop(clock, inDobi(2.5), { from: 'scale', sfx: null });
  anim.push(t => { clock.querySelector('.m').setAttribute('transform', `rotate(${t * 520} 100 100)`); clock.querySelector('.h').setAttribute('transform', `rotate(${t * 45} 100 100)`); });
  const queue = $(s.el, '', '', 'left:520px;top:1500px;display:flex;align-items:flex-end;gap:22px');
  ['#62b6ff', '#ffd21e', '#2fe0c0', '#ffb0c8', '#fff'].forEach((c, i) => {
    const h = $(queue, '', person(c, 2.3 - i * .12)); pop(h, inDobi(1.5 + i * .25), { from: 'right', sfx: null });
  });
  mascot(s, 'wow', s.a + .15, { x: -30, h: 540, from: 'left' });

  // ============ WashTower ============
  s = scenes.tower;
  background(s, '#c0134a', '#3a0016', '#ffd21e');
  text3d(s, 'LG WASHTOWER', 200, inDobi(5.25), { size: 130 });
  const unit = $(s.el, 'card', '', 'left:60px;top:420px;width:520px;height:800px;overflow:hidden');
  photo(unit, 'g-wt25.jpg', 'left:-382px;top:-25px;height:850px');
  pop(unit, s.a + .15, { from: 'up', sfx: 'splashes' });
  const rings = svgEl(s.el, 1080, 1920, '<circle class="low" cx="318" cy="987" r="112" fill="none" stroke="#2fb6ff" stroke-width="16" stroke-dasharray="90 55"/><circle class="up" cx="318" cy="594" r="112" fill="none" stroke="#ff8a3d" stroke-width="16" stroke-dasharray="90 55"/>', 'left:0;top:0;z-index:4');
  anim.push(t => [['.low', 6.88, 987, 220], ['.up', 7.96, 594, -160]].forEach(([q, v, cy, speed]) => {
    const c = rings.querySelector(q); c.style.opacity = ease((t - inDobi(v)) / .25); c.setAttribute('transform', `rotate(${t * speed} 318 ${cy})`);
  }));
  [['KERING<br><span style="font-size:36px">kat atas</span>', 505, 7.96, '#ff8a3d'], ['BASUH<br><span style="font-size:36px">kat bawah</span>', 965, 6.88, '#1d7fd1']].forEach(([text, y, v, c]) =>
    pop($(s.el, 'badge', text, `left:615px;top:${y}px;width:420px;padding:12px;background:${c};color:#fff;font-size:72px;line-height:1.05;z-index:6`), inDobi(v), { from: 'right', sfx: 'dings' }));
  pop($(s.el, 'badge', 'SATU MENARA<br>JIMAT RUANG', 'left:615px;top:735px;width:420px;padding:16px;background:#ffd21e;color:#4a0018;font-size:48px;line-height:1.2;z-index:6'), inDobi(9.12), { from: 'scale', sfx: 'stamps', rot: 3 });
  pop($(s.el, 'foot', 'Gambar: LG WashTower WT2520NHEGR (25kg basuh / 20kg kering)', 'top:1650px;left:520px;right:50px;font-size:28px'), s.a + .6, { sfx: null });
  mascot(s, 'present', s.a + .2, { x: -20, h: 520, from: 'left' });

  // ============ 7 LG Subscribe ============
  s = scenes.subscribe;
  background(s, '#c0134a', '#3a0016', '#ffd21e');
  text3d(s, 'LG Subscribe', 200, inSub(38.45), { size: 164, face: '#ffffff', side: '#ff5c86', edge: '#4a0018' });
  const big = $(s.el, 'card', '<div style="font:900 100px D;color:#a50034;line-height:1.05">BAYAR<br>BULANAN</div><div style="font:900 46px D;margin-top:14px">tanpa modal besar</div>',
    'left:110px;top:470px;width:860px;padding:44px 20px;text-align:center;z-index:3');
  pop(big, inSub(39.7), { from: 'scale', sfx: 'stamps', rot: -2 });
  [['Tanpa deposit*', 40.15], ['Percuma hantar &amp; pasang*', 40.4], ['Servis berkala*', 40.65]].forEach(([text, v], i) => {
    const r = $(s.el, 'card', `<b style="flex:none;width:66px;height:66px;border-radius:50%;background:#22b07d;color:#fff;font:900 44px D;display:grid;place-items:center">✓</b><span style="font:900 46px D">${text}</span>`,
      `left:110px;top:${870 + i * 116}px;width:860px;height:100px;display:flex;align-items:center;gap:28px;padding:0 26px;z-index:3`);
    pop(r, inSub(v), { from: i % 2 ? 'left' : 'right', sfx: 'dings' });
  });
  const coins = [...Array(16)].map((_, i) => ({ el: $(s.el, '', 'RM', `left:${30 + (i * 397) % 960}px;top:0;width:84px;height:84px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3a6,#ffc21c 55%,#c98a00);border:5px solid #a86f00;font:900 34px/74px D;text-align:center;color:#7a4c00;z-index:2;opacity:.9`), t0: inSub(39.7) + i * .11, v: 620 + (i * 71) % 300 }));
  anim.push(t => coins.forEach((c, i) => {
    const p = t - c.t0;
    c.el.style.visibility = p > 0 ? 'visible' : 'hidden';
    c.el.style.transform = `translateY(${-100 + p * c.v}px) rotateY(${p * 420 + i * 40}deg)`;
  }));
  cues.coins.push(inSub(39.75));
  const wm7 = washer(s.el, 285, 500, 510, { speed: 4 });
  pop(wm7, s.a + .1, { from: 'up', sfx: null, t1: inSub(39.6) });
  mascot(s, 'semangat', s.a + .15, { x: 40, h: 500, from: 'left' });
  pop($(s.el, 'foot', '*Tertakluk pada pelan, promosi semasa &amp; terma LG Subscribe.', 'top:1650px;left:520px;right:50px;font-size:28px'), s.a + .5, { sfx: null });

  // ============ promo prices ============
  s = scenes.harga;
  background(s, '#ffe15a', '#ff9d00');
  text3d(s, 'HARGA PROMO', 190, inPromo(.05), { size: 145, face: '#a50034', side: '#ffffff', edge: '#8a4b00' });
  pop($(s.el, 'pill', 'LG SUBSCRIBE · Q1 2027', 'top:390px'), inPromo(.9), { from: 'down' });
  [['g-wd11.jpg', 'Washer Dryer 11/7kg', 'RM9', 'RM75', 1.84], ['g-wt14.jpg', 'WashTower 14/10kg', 'RM20', 'RM169', 5.8], ['g-wt25.jpg', 'WashTower 25/20kg', 'RM30', 'RM250', 8.52]].forEach(([img, name, now, later, v], i) => {
    const c = $(s.el, 'card', `<div style="position:absolute;left:270px;top:20px;right:14px">
      <div style="font:900 42px D">${name}</div>
      <div style="font:900 104px D;color:#a50034;line-height:1.08">${now}<span style="font-size:36px;color:#1a1d24">/bulan*</span></div>
      <div class="then" style="display:inline-block;font:700 30px U;padding:4px 12px;margin-left:-12px;border-radius:12px">8 bulan pertama · lepas tu <b>${later}</b>/bln</div></div>`,
      `left:50px;top:${500 + i * 250}px;width:980px;height:230px;overflow:hidden`);
    const hold = $(s.el, 'card', '<div style="font:900 70px D;color:#a50034;opacity:.45;text-align:center;line-height:230px">RM ?</div>', `left:50px;top:${500 + i * 250}px;width:980px;height:230px;background:rgba(255,255,255,.4);box-shadow:none`);
    pop(hold, s.a + .2 + i * .15, { from: 'scale', sfx: null, t1: inPromo(v) - .05 });
    s.el.appendChild(c);
    photo(c, img, `left:30px;top:8px;width:215px;height:215px;object-fit:${i === 2 ? 'cover' : 'contain'}`);
    pop(c, inPromo(v), { from: i % 2 ? 'right' : 'left', sfx: 'dings' });
    const then = c.querySelector('.then');
    anim.push(t => then.style.background = t >= inPromo(11.48) ? '#ffd21e' : 'transparent');
  });
  pop($(s.el, 'badge', 'PROMO SAMPAI<br>31 MAC 2027', 'left:520px;top:1450px;width:510px;padding:14px;background:#e3124f;color:#fff;font-size:54px;line-height:1.2;z-index:6'), inPromo(15.04), { from: 'scale', sfx: 'stamps', rot: -4 });
  pop($(s.el, 'foot', '*Pelan 7 tahun, Combine Maintenance. 17 Dis 2026 – 31 Mac 2027. Tertakluk pada terma &amp; kelulusan LG.', 'top:1650px;left:520px;right:40px;font-size:27px'), inPromo(1.84), { sfx: null });
  mascot(s, 'mega', s.a + .15, { x: -30, h: 520, from: 'left', t1: inPromo(11.3) });
  mascot(s, 'ok', inPromo(11.45), { x: -10, h: 500 });

  // ============ 8 CTA ============
  s = scenes.cta;
  background(s, '#ff3d68', '#7c0029', '#fff');
  text3d(s, 'KOMEN', 180, inCta(42.2), { size: 176 });
  text3d(s, '“BASUH”', 370, inCta(42.6), { size: 210, face: '#ffd21e', depth: 18 });
  const cm = $(s.el, 'card', `<div style="flex:none;width:96px;height:96px;border-radius:50%;background:#e3124f;display:grid;place-items:end center;overflow:hidden">${person('#fff', 1.3)}</div>
    <div class="type" style="flex:1;font:900 70px D;white-space:pre"></div><div style="flex:none;background:#a50034;color:#fff;font:900 38px D;padding:18px 30px;border-radius:40px" class="send">Hantar</div>`,
    'left:80px;top:650px;width:920px;height:150px;display:flex;align-items:center;gap:30px;padding:0 30px');
  pop(cm, inCta(42.75), { from: 'left' });
  const typed = cm.querySelector('.type'), send = cm.querySelector('.send');
  [...'BASUH'].forEach((_, i) => cues.typing.push(inCta(43.05) + i * .13));
  anim.push(t => {
    const n = Math.max(0, Math.min(5, Math.floor((t - inCta(43.05)) / .13) + 1));
    typed.textContent = 'BASUH'.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ' ');
    send.style.scale = 1 + (t > inCta(43.8) ? Math.max(0, Math.sin((t - inCta(43.8)) * 7)) * .12 : 0);
  });
  pop($(s.el, 'badge', 'saya bantu pilih ikut family anda', 'left:110px;top:840px;width:860px;padding:14px;font-size:40px;background:#111318;color:#fff'), inCta(43.5), { from: 'up' });
  const url = $(s.el, 'card', '<div style="font:700 34px U;color:#5b6675">ATAU LAYARI</div><div style="font:900 74px D;color:#a50034;white-space:nowrap">lgsubscribe4u.my</div>', 'left:80px;top:975px;width:920px;padding:22px 0;text-align:center');
  pop(url, inCta(44.56), { from: 'right', sfx: 'stamps' });
  const follow = $(s.el, 'badge', '❤ Follow &amp; share dengan family', 'left:150px;top:1162px;width:780px;padding:12px;font-size:40px;background:#ffd21e;color:#4a0018');
  pop(follow, inCta(46.6), { from: 'up', sfx: 'dings' });
  mascot(s, 'ajak', s.a + .15, { x: 30, h: 520, from: 'left', t1: inCta(44.4) });
  mascot(s, 'whatsapp', inCta(44.55), { x: 30, h: 520, t1: inCta(47.6) });
  mascot(s, 'love', inCta(47.75), { x: 260, h: 580 });
  const confetti = [...Array(70)].map((_, i) => ({ el: $(s.el, '', '', `left:${(i * 157) % 1070}px;top:0;width:${14 + i % 3 * 6}px;height:${30 + i % 4 * 6}px;background:${['#ffd21e', '#fff', '#2fe0c0', '#62b6ff', '#ffb0c8'][i % 5]};border-radius:4px;z-index:4`), t0: inCta(42.6) + (i % 23) * .04, v: 300 + (i * 89) % 380 }));
  anim.push(t => confetti.forEach((c, i) => {
    const p = t - c.t0, y = -80 + p * c.v;
    c.el.style.visibility = p > 0 && y < 2000 ? 'visible' : 'hidden';
    c.el.style.transform = `translate(${Math.sin(p * 4 + i) * 40}px,${y}px) rotate(${p * 260 + i * 33}deg) rotateX(${p * 400}deg)`;
  }));

  // ---------- word-by-word captions ----------
  const capY = { hook: 1290, padan: 1315, tiga: 1295, keluarga: 1262, jenis: 1330, ruang: 1262, dobi: 1255, tower: 1262, subscribe: 1230, harga: 1262, cta: 1280 };
  const lines = [[]];
  const ends = w => !w || /[.,?!]$/.test(w.w);
  words.forEach((w, i) => {
    lines.at(-1).push(w);
    const len = lines.at(-1).map(x => x.w).join(' ').length;
    if (ends(w) || (len > 15 && !ends(words[i + 1])) || words[i + 1]?.w === 'lgsubscribe4u.my') lines.push([]);
  });
  lines.filter(l => l.length && l[0].w !== 'lgsubscribe4u.my').forEach(     // the URL card already shows it
    (ws, i, all) => {
    const boxc = $(stage, 'cap'), p = document.createElement('p'); boxc.appendChild(p);
    const spans = ws.map(w => { const e = document.createElement('span'); e.textContent = w.w.replace(/[.,]$/, ''); p.append(e, ' '); return e; });
    const a = ws[0].a - .05, b = i + 1 < all.length ? Math.min(all[i + 1][0].a - .05, ws.at(-1).b + .6) : DUR;
    const scene = ids.findLast(id => S[id] <= ws[0].a + .15);
    boxc.style.top = capY[scene] + 'px';
    anim.push(t => {
      boxc.style.display = t >= a && t < b ? '' : 'none';
      p.style.transform = `scale(${.7 + .3 * back((t - a) / .2)})`;
      ws.forEach((w, j) => {
        const on = t >= w.a - .03 && t < (ws[j + 1]?.a ?? b) - .03;
        spans[j].classList.toggle('on', on);
        spans[j].style.translate = `0 ${on ? -10 * out((t - w.a) / .12) : 0}px`;
      });
    });
  });

  // ---------- progress bar + flash on the first frame ----------
  const bar = $(stage, '', '', 'position:absolute;left:0;top:0;height:14px;background:#ffd21e;z-index:35');
  const flash = $(stage, 'flash');
  anim.push(t => { bar.style.width = 1080 * t / DUR + 'px'; flash.style.opacity = t < .2 ? .5 * (1 - t / .2) : 0; });

  window.FILM = { DUR, S, cues };
  window.seek = t => anim.forEach(a => a(t));
}
