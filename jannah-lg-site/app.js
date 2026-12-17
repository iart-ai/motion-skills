(function () {
  const { CATS, P } = window.LG_DATA;
  const { line, lowest, basket } = window.LG_CALC;
  const WA = '60198997187';
  const $ = (s, r = document) => r.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rm = (n) => 'RM' + n.toLocaleString('en-MY');
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const catName = Object.fromEntries(CATS);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  // Ikon ganti bila lg.com tiada gambar
  const PH = {
    fridge: '<path d="M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5ZM5.5 9.5h13M8.5 5.5v2M8.5 12.5v3"/>',
    laundry: '<path d="M5 2.5h14a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 20V4A1.5 1.5 0 0 1 5 2.5ZM3.5 7h17M12 18.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z"/>',
  };
  const pic = (p, cls = '') => p.img
    ? `<img src="img/${p.img}.jpg" alt="${esc(p.name)}" loading="lazy" width="350" height="350"${cls}>`
    : `<span class="ph" role="img" aria-label="${esc(p.name)}"><svg viewBox="0 0 24 24">${PH[p.cat] || PH.fridge}</svg></span>`;

  const state = { cat: 'all', items: [] };

  // ---------- Kad promo hero ----------
  const minPromo = (cat) => Math.min(...P.filter((p) => p.cat === cat).map((p) => lowest(p)).filter((b) => b.l.promo).map((b) => b.price));
  $('#ticketList').innerHTML = [['water', 'Penapis air'], ['air', 'Penulen udara'], ['fridge', 'Peti sejuk'], ['laundry', 'Mesin basuh']]
    .map(([c, n]) => `<li><span>${n} <small>dari</small></span><span><b>${rm(minPromo(c))}</b><small>/bulan</small></span></li>`).join('');

  // ---------- Kategori ----------
  const chips = $('#chips');
  chips.innerHTML = [['all', 'Semua'], ...CATS].map(([id, n]) => {
    const count = id === 'all' ? P.length : P.filter((p) => p.cat === id).length;
    return `<button class="chip" role="tab" type="button" data-cat="${id}" aria-selected="${id === 'all'}">${n}<span>${count}</span></button>`;
  }).join('');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.cat = b.dataset.cat;
    chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-selected', c === b));
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    renderGrid();
  });

  // ---------- Grid produk ----------
  const tagOf = (p) => {
    const pr = p.q.find(Boolean);
    if (!pr) return '';
    return pr.t === 'pct' ? '<span class="card__tag">88% OFF</span>' : `<span class="card__tag is-off">Jimat RM${pr.rm}/bln</span>`;
  };
  const barOf = (l) => {
    if (!l.promo) return '<div class="bar" aria-hidden="true"></div>';
    const w = (l.promo.months / l.n) * 100;
    return `<div class="bar${l.promo.months === l.n ? ' is-off' : ''}" aria-hidden="true"><i style="width:${Math.max(w, 3)}%"></i></div>`;
  };
  const noteOf = (l, y) => {
    if (!l.promo) return `Pelan ${y} tahun`;
    if (l.promo.months === l.n) return `Pelan ${y} tahun, harga sama sepanjang kontrak`;
    return `${l.promo.months} bulan pertama, kemudian ${rm(l.promo.after)}. Pelan ${y} tahun`;
  };
  const inBasket = (id) => state.items.some((it) => it.id === id);
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function renderGrid() {
    const list = P.filter((p) => state.cat === 'all' || p.cat === state.cat);
    $('#grid').innerHTML = list.map((p) => {
      const b = lowest(p), l = b.l, on = inBasket(p.id);
      return `<li class="card">
        ${tagOf(p)}
        <button class="card__add${on ? ' is-in' : ''}" type="button" data-add="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Buang' : 'Tambah'} ${esc(p.name)} ${on ? 'dari' : 'ke'} kombo">${on ? TICK : PLUS}</button>
        <button class="card__open" type="button" data-open="${p.id}">
          <span class="card__img">${pic(p)}</span>
          <span class="card__body">
            <span class="card__name">${esc(p.name)}</span>
            <span class="card__price${l.promo ? ' is-promo' : ''}"><small>${b.price === l.o ? '' : 'dari'}</small><b>${rm(b.price)}</b><small>/bulan</small></span>
            ${barOf(l)}
            <span class="card__note">${noteOf(l, b.y)}</span>
          </span>
        </button>
      </li>`;
    }).join('');
  }

  $('#grid').addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = byId[add.dataset.add];
      if (inBasket(p.id)) { removeItem(p.id); toast(`${p.name} dibuang dari kombo`); }
      else { const b = lowest(p); addItem({ id: p.id, si: b.si, y: b.y, ci: 0 }, add); }
      return;
    }
    const open = e.target.closest('[data-open]');
    if (open) openProduct(byId[open.dataset.open]);
  });

  // ---------- Dialog ----------
  function openDlg(d) {
    d.showModal();
    if (reduced) return d.classList.add('open');
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('open')));
  }
  function closeDlg(d) {
    d.classList.remove('open');
    setTimeout(() => d.close(), reduced ? 0 : 320);
  }
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) closeDlg(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeDlg(d); });
  });

  // ---------- Butiran produk ----------
  const sheet = $('#sheet');
  let cur = null;

  function openProduct(p, preset) {
    const b = lowest(p);
    cur = { p, si: b.si, y: b.y, ci: 0, ...preset };
    renderProduct(true);
    openDlg(sheet);
  }

  function renderProduct(full) {
    const { p, si, y, ci } = cur;
    const l = line(p, si, y);
    const body = $('#sheetBody');
    if (full) {
      const yOk = (yy) => p.s.some((s, i) => line(p, i, yy));
      body.innerHTML = `<div class="pd">
        <div class="pd__img">${pic(p)}</div>
        <div>
          <h2 id="sheetName">${esc(p.name)}</h2>
          <p class="pd__desc">${esc(p.desc)}</p>
          <p class="pd__model" id="pdModel"></p>
          ${p.colours.length > 1 ? `<fieldset class="fs"><legend>Pilihan</legend><div class="seg">${p.colours.map(([n], i) =>
            `<label><input type="radio" name="ci" value="${i}"${i === ci ? ' checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>` : ''}
          <fieldset class="fs"><legend>Tempoh kontrak</legend><div class="seg">${[5, 7].map((yy) =>
            `<label><input type="radio" name="y" value="${yy}"${yy === y ? ' checked' : ''}${yOk(yy) ? '' : ' disabled'}><span>${yy} tahun</span></label>`).join('')}</div></fieldset>
          <fieldset class="fs"><legend>Jenis servis</legend><div class="opts" id="opts"></div></fieldset>
          <div class="quote" id="quote" aria-live="polite"></div>
          <div class="acts">
            <button class="btn btn--ink" type="button" id="pdAdd"></button>
            <a class="btn btn--wa" id="pdWa" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-wa"/></svg><span>Tanya Jannah</span></a>
          </div>
          <a class="lglink" href="${p.url}" target="_blank" rel="noopener">Lihat spesifikasi di lg.com</a>
        </div>
      </div>`;
      body.onchange = (e) => {
        const t = e.target;
        if (t.name === 'ci') cur.ci = +t.value;
        if (t.name === 'si') cur.si = +t.value;
        if (t.name === 'y') {
          cur.y = +t.value;
          if (!line(p, cur.si, cur.y)) cur.si = p.s.findIndex((s, i) => line(p, i, cur.y));
        }
        renderProduct(false);
      };
      $('#pdAdd').onclick = (e) => {
        const item = { id: p.id, si: cur.si, y: cur.y, ci: cur.ci };
        addItem(item, e.currentTarget);
        renderProduct(false);
      };
    }

    $('#pdModel').textContent = `Model ${p.colours[ci][1]}`;
    $('#opts').innerHTML = p.s.map((s, i) => {
      const li = line(p, i, y);
      if (!li) return '';
      const price = li.promo ? li.promo.now : li.o;
      return `<label><input type="radio" name="si" value="${i}"${i === si ? ' checked' : ''}><span>${esc(s.n)}</span><b>${rm(price)}</b></label>`;
    }).join('');

    const q = $('#quote');
    if (l.promo) {
      const off = l.promo.months === l.n;
      q.innerHTML = `<p class="quote__label${off ? ' is-off' : ''}">Promo Q1: ${esc(l.promo.label)}</p>
        <p class="quote__now"><b data-num="${l.promo.now}">${rm(l.promo.now)}</b><span>/bulan</span><s>${rm(l.o)}</s></p>
        ${barOf(l)}
        <div class="quote__legend">${off ? `<span>Bulan 1 hingga ${l.n}: <b>${rm(l.promo.now)}</b></span>` :
          `<span>Bulan 1 hingga ${l.promo.months}: <b>${rm(l.promo.now)}</b></span><span>Bulan ${l.promo.months + 1} hingga ${l.n}: <b>${rm(l.promo.after)}</b></span>`}</div>
        <dl>
          <dt>Jumlah sepanjang ${y} tahun</dt><dd>${rm(l.promo.total)}</dd>
          <dt>Jimat berbanding harga biasa</dt><dd class="save">${rm(l.normal - l.promo.total)}</dd>
          ${l.combo ? `<dt>Atau harga kombo (2 produk ke atas)</dt><dd>${rm(l.combo.now)}/bulan</dd>` : ''}
        </dl>`;
    } else {
      q.innerHTML = `<p class="quote__now is-plain"><b>${rm(l.o)}</b><span>/bulan</span></p>
        <dl>
          <dt>Jumlah sepanjang ${y} tahun</dt><dd>${rm(l.normal)}</dd>
          ${l.combo ? `<dt>Harga kombo (2 produk ke atas)</dt><dd class="save">${rm(l.combo.now)}/bulan</dd>` : ''}
        </dl>`;
    }
    const sameIn = state.items.some((it) => it.id === p.id && it.si === si && it.y === y && it.ci === ci);
    const btn = $('#pdAdd');
    btn.textContent = sameIn ? 'Sudah dalam kombo' : inBasket(p.id) ? 'Kemas kini dalam kombo' : 'Tambah ke kombo';
    btn.disabled = sameIn;
    $('#pdWa').href = waLink(`Hai Jannah! Saya berminat dengan LG Subscribe:\n${describe({ id: p.id, si, y, ci })}\n\nBoleh terangkan lebih lanjut?`);
  }

  // ---------- Kombo ----------
  const tray = $('#tray');

  function describe(it) {
    const p = byId[it.id], l = line(p, it.si, it.y);
    const price = l.promo ? `${rm(l.promo.now)}/bulan (${l.promo.label}${l.promo.months < l.n ? `, kemudian ${rm(l.promo.after)}` : ''})` : `${rm(l.o)}/bulan`;
    return `• ${p.name} (${p.colours[it.ci][1]})\n  ${p.s[it.si].n}, pelan ${it.y} tahun: ${price}`;
  }

  function addItem(item, from) {
    const i = state.items.findIndex((it) => it.id === item.id);
    const isNew = i < 0;
    if (isNew) state.items.push(item); else state.items[i] = item;
    fly(from);
    updateTray(isNew);
    renderGrid();
    toast(isNew ? `${byId[item.id].name} ditambah ke kombo` : 'Pilihan dalam kombo dikemas kini');
  }
  function removeItem(id) {
    state.items = state.items.filter((it) => it.id !== id);
    updateTray(false);
    renderGrid();
    if ($('#combo').open) renderCombo();
  }

  function fly(from) {
    if (reduced || !from) return;
    const a = from.getBoundingClientRect(), t = $('#trayCount').getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'fly';
    document.body.appendChild(dot);
    const x0 = a.left + a.width / 2 - 8, y0 = a.top + a.height / 2 - 8;
    const x1 = (t.left || innerWidth / 2) + 10, y1 = (t.top || innerHeight - 50) + 10;
    dot.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 80}px) scale(1.2)`, offset: 0.5 },
      { transform: `translate(${x1}px, ${y1}px) scale(.5)`, opacity: 0.6 },
    ], { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => dot.remove();
  }

  function updateTray(bump) {
    const n = state.items.length;
    if (!n) { tray.hidden = true; return; }
    if (tray.hidden) {
      tray.hidden = false;
      tray.setAttribute('data-enter', '');
      requestAnimationFrame(() => requestAnimationFrame(() => tray.removeAttribute('data-enter')));
    }
    const b = basket(state.items.map(toLine));
    const best = b.best === 'combo' ? b.combo : b.promo;
    const c = $('#trayCount');
    c.textContent = n;
    if (bump && !reduced) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    $('#trayNote').textContent = n < 2 ? 'Tambah 1 lagi untuk harga kombo' : (b.best === 'combo' ? 'Harga kombo paling jimat' : b.ls.some((l) => l.promo) ? 'Promo Q1 paling jimat' : '');
    $('#traySum').textContent = `${rm(best.now)}/bln`;
  }
  const toLine = (it) => ({ p: byId[it.id], si: it.si, y: it.y });

  $('#trayOpen').addEventListener('click', () => { renderCombo(); openDlg($('#combo')); });

  function renderCombo() {
    const body = $('#comboBody');
    if (!state.items.length) {
      body.innerHTML = `<div class="cb"><h2 id="comboH">Kombo saya</h2><div class="empty"><p>Belum ada produk. Tekan + pada produk untuk mula kira.</p>
        <button class="btn btn--ink" type="button" data-close>Pilih produk</button></div></div>`;
      return;
    }
    const b = basket(state.items.map(toLine));
    const two = state.items.length >= 2;
    const pName = b.ls.some((l) => l.promo) ? 'promo Q1' : 'harga biasa';
    const promoCard = `<div class="${b.best === 'promo' ? 'best' : ''}">${b.best === 'promo' && two ? '<span class="badge">Paling jimat</span>' : ''}
        <h3>Guna ${pName}</h3><p class="big">${rm(b.promo.now)}<small>/bulan</small></p>
        <p>${b.promo.after !== b.promo.now ? `Selepas promo tamat: ${rm(b.promo.after)}/bulan.` : 'Harga sama sepanjang kontrak.'} Jumlah: ${rm(b.promo.total)}</p></div>`;
    const comboCard = two ? `<div class="${b.best === 'combo' ? 'best' : ''}">${b.best === 'combo' ? '<span class="badge">Paling jimat</span>' : ''}
        <h3>Guna harga kombo</h3><p class="big">${rm(b.combo.now)}<small>/bulan</small></p>
        <p>RM10 OFF setiap produk sepanjang kontrak. Jumlah: ${rm(b.combo.total)}</p></div>`
      : `<div><h3>Harga kombo</h3><p class="big">2+ produk</p><p>Tambah 1 produk lagi untuk dapat RM10 OFF sebulan bagi setiap produk.</p></div>`;
    body.innerHTML = `<div class="cb">
      <h2 id="comboH">Kombo saya</h2>
      <p class="cb__lead">${state.items.length} produk. Tekan produk untuk tukar pelan.</p>
      <ul class="cb__list">${state.items.map((it, i) => {
        const p = byId[it.id], l = b.ls[i];
        return `<li>${pic(p)}<button type="button" class="linkish" data-edit="${it.id}" style="all:unset;cursor:pointer"><strong>${esc(p.name)}</strong>
          <small>${esc(p.s[it.si].n)}, ${it.y} tahun</small><small>${l.promo ? `${rm(l.promo.now)}/bulan promo, biasa ${rm(l.o)}` : `${rm(l.o)}/bulan`}</small></button>
          <button class="cb__rm" type="button" data-rm="${it.id}" aria-label="Buang ${esc(p.name)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`;
      }).join('')}</ul>
      <div class="cmp">${promoCard}${comboCard}</div>
      <p class="cb__note">Promo Q1 dan harga kombo dikira berasingan. Jannah akan sahkan kelayakan dan pilihan paling jimat untuk anda.</p>
      <div class="acts">
        <a class="btn btn--wa" id="cbWa" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-wa"/></svg><span>Hantar senarai ke WhatsApp</span></a>
        <button class="btn btn--ghost" type="button" data-close>Tambah produk lain</button>
      </div></div>`;
    $('#cbWa').href = waLink(`Hai Jannah! Ini senarai LG Subscribe saya:\n\n${state.items.map(describe).join('\n')}\n\nAnggaran ${pName}: ${rm(b.promo.now)}/bulan${b.promo.after !== b.promo.now ? ` (selepas promo ${rm(b.promo.after)}/bulan)` : ''}.${two ? `\nAnggaran harga kombo: ${rm(b.combo.now)}/bulan.` : ''}\nBoleh semak pilihan paling jimat dan bantu saya mohon?`);
    body.onclick = (e) => {
      const r = e.target.closest('[data-rm]');
      if (r) return removeItem(r.dataset.rm);
      const ed = e.target.closest('[data-edit]');
      if (ed) {
        const it = state.items.find((x) => x.id === ed.dataset.edit);
        closeDlg($('#combo'));
        setTimeout(() => openProduct(byId[it.id], { si: it.si, y: it.y, ci: it.ci }), reduced ? 0 : 330);
      }
    };
  }

  // ---------- Lain-lain ----------
  let tt;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('show'), 1800);
  }

  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waLink('Hai Jannah! Saya nak tahu tentang promo LG Subscribe.'); });
  renderGrid();
})();
