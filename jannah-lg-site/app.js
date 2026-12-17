(function () {
  const { CATS, P } = window.LG_DATA;
  const { line, lowest, basket } = window.LG_CALC;
  const I = window.LG_I18N;
  const WA = '60198997187';
  const $ = (s, r = document) => r.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rm = (n) => 'RM' + n.toLocaleString('en-MY');
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const HTML_LANG = { ms: 'ms', en: 'en', zh: 'zh-Hans', ta: 'ta' };

  // Bahasa: simpan pilihan, jika tiada ikut bahasa peranti.
  const store = { get() { try { return localStorage.getItem('lang'); } catch (e) { return null; } }, set(v) { try { localStorage.setItem('lang', v); } catch (e) { /* peranti tidak benarkan */ } } };
  const guess = () => { const n = (navigator.language || '').toLowerCase(); return n.startsWith('zh') ? 'zh' : n.startsWith('ta') ? 'ta' : 'ms'; };
  let lang = I.LANGS.includes(store.get()) ? store.get() : guess();
  const t = (k, a) => I.t(k, a, lang);

  const PH = {
    fridge: '<path d="M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5ZM5.5 9.5h13M8.5 5.5v2M8.5 12.5v3"/>',
    laundry: '<path d="M5 2.5h14a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 20V4A1.5 1.5 0 0 1 5 2.5ZM3.5 7h17M12 18.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z"/>',
  };
  const pic = (p) => p.img
    ? `<img src="img/${p.img}.jpg" alt="${esc(p.name)}" loading="lazy" width="350" height="350">`
    : `<span class="ph" role="img" aria-label="${esc(p.name)}"><svg viewBox="0 0 24 24">${PH[p.cat] || PH.fridge}</svg></span>`;

  const state = { cat: 'all', items: [] };
  let cur = null;

  // ---------- Teks tetap ----------
  function applyStatic() {
    document.documentElement.lang = HTML_LANG[lang];
    document.querySelectorAll('[data-i]').forEach((e) => { e.textContent = t(e.dataset.i); });
    $('#metaDesc').content = t('meta.desc');
    document.querySelectorAll('[data-close][aria-label]').forEach((b) => b.setAttribute('aria-label', t('close')));
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    renderTicket();
    renderChips();
  }

  function renderTicket() {
    const min = (c) => Math.min(...P.filter((p) => p.cat === c).map((p) => lowest(p)).filter((b) => b.l.promo).map((b) => b.price));
    $('#ticketList').innerHTML = ['water', 'air', 'fridge', 'laundry']
      .map((c) => `<li><span>${t('cat.' + c)} <small>${t('from')}</small></span><span><b>${rm(min(c))}</b><small>${t('per')}</small></span></li>`).join('');
  }

  function renderChips() {
    $('#chips').innerHTML = ['all', ...CATS].map((id) => {
      const n = id === 'all' ? P.length : P.filter((p) => p.cat === id).length;
      return `<button class="chip" role="tab" type="button" data-cat="${id}" aria-selected="${id === state.cat}">${t('cat.' + id)}<span>${n}</span></button>`;
    }).join('');
  }

  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.cat = b.dataset.cat;
    $('#chips').querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-selected', c === b));
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    renderGrid();
  });

  // ---------- Grid produk ----------
  const tagOf = (p) => {
    const pr = p.q.find(Boolean);
    if (!pr) return '';
    return pr.t === 'pct' ? '<span class="card__tag">88% OFF</span>' : `<span class="card__tag is-off">${t('tag.off', [pr.rm])}</span>`;
  };
  const barOf = (l) => {
    if (!l.promo) return '<div class="bar" aria-hidden="true"></div>';
    const w = (l.promo.months / l.n) * 100;
    return `<div class="bar${l.promo.months === l.n ? ' is-off' : ''}" aria-hidden="true"><i style="width:${Math.max(w, 3)}%"></i></div>`;
  };
  const noteOf = (l, y) => {
    if (!l.promo) return t('note.plain', [y]);
    if (l.promo.months === l.n) return t('note.flat', [y]);
    return t('note.pct', [l.promo.months, rm(l.promo.after), y]);
  };
  const promoLabel = (pr) => (pr.t === 'pct' ? t('promo.pct', [pr.m]) : t('promo.off', [pr.rm]));
  const sizeLine = (p) => {
    const g = (k) => (p.sz.find((x) => x[0] === k) || [])[1];
    const wd = g('wash') && g('dry') ? `${g('wash').replace(' kg', '')} / ${g('dry')}` : g('wash') || g('dry');
    return g('cap') || g('scr') || g('hp') || wd || g('area') || g('dim') || '';
  };
  const inBasket = (id) => state.items.some((it) => it.id === id);
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function renderGrid() {
    const list = P.filter((p) => state.cat === 'all' || p.cat === state.cat);
    $('#grid').innerHTML = list.map((p) => {
      const b = lowest(p), l = b.l, on = inBasket(p.id), sz = sizeLine(p);
      return `<li class="card">
        ${tagOf(p)}
        <button class="card__add${on ? ' is-in' : ''}" type="button" data-add="${p.id}" aria-pressed="${on}" aria-label="${esc(on ? t('rm.aria', [p.name]) : t('add.aria', [p.name]))}">${on ? TICK : PLUS}</button>
        <button class="card__open" type="button" data-open="${p.id}">
          <span class="card__img">${pic(p)}</span>
          <span class="card__body">
            <span class="card__name">${esc(p.name)}</span>
            ${sz ? `<span class="card__size">${esc(sz)}</span>` : ''}
            <span class="card__price${l.promo ? ' is-promo' : ''}"><small>${b.price === l.o ? '' : t('from')}</small><b>${rm(b.price)}</b><small>${t('per')}</small></span>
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
      if (inBasket(p.id)) { removeItem(p.id); toast(t('toast.rm', [p.name])); }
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

  function openProduct(p, preset) {
    const b = lowest(p);
    cur = { p, si: b.si, y: b.y, ci: 0, ...preset };
    renderProduct(true);
    openDlg(sheet);
  }

  function infoBlocks(p) {
    if (!p.sz.length && !p.u.length) return `<p class="pd__none">${t('sh.none')}</p>`;
    return `${p.sz.length ? `<h3 class="pd__h">${t('sh.size')}</h3><dl class="specs">${p.sz.map(([k, v]) => `<div><dt>${t('sz.' + k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${p.u.length ? `<h3 class="pd__h">${t('sh.usp')}</h3><ul class="usp">${p.u.map((u) => `<li>${esc(t('u.' + u))}</li>`).join('')}</ul>` : ''}`;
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
          <p class="pd__model" id="pdModel"></p>
          ${p.colours.length > 1 ? `<fieldset class="fs"><legend>${t('sh.opts')}</legend><div class="seg">${p.colours.map(([n], i) =>
            `<label><input type="radio" name="ci" value="${i}"${i === ci ? ' checked' : ''}><span>${esc(I.colour(n, lang))}</span></label>`).join('')}</div></fieldset>` : ''}
          <fieldset class="fs"><legend>${t('sh.term')}</legend><div class="seg">${[5, 7].map((yy) =>
            `<label><input type="radio" name="y" value="${yy}"${yy === y ? ' checked' : ''}${yOk(yy) ? '' : ' disabled'}><span>${t('yr', [yy])}</span></label>`).join('')}</div></fieldset>
          <fieldset class="fs"><legend>${t('sh.svc')}</legend><div class="opts" id="opts"></div></fieldset>
          <div class="quote" id="quote" aria-live="polite"></div>
          <div class="acts">
            <button class="btn btn--ink" type="button" id="pdAdd"></button>
            <a class="btn btn--wa" id="pdWa" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-wa"/></svg><span>${t('sh.ask')}</span></a>
          </div>
          ${infoBlocks(p)}
          <a class="lglink" href="${p.url}" target="_blank" rel="noopener">${t('sh.lg')}</a>
        </div>
      </div>`;
      body.onchange = (e) => {
        const x = e.target;
        if (x.name === 'ci') cur.ci = +x.value;
        if (x.name === 'si') cur.si = +x.value;
        if (x.name === 'y') {
          cur.y = +x.value;
          if (!line(p, cur.si, cur.y)) cur.si = p.s.findIndex((s, i) => line(p, i, cur.y));
        }
        renderProduct(false);
      };
      $('#pdAdd').onclick = (e) => {
        addItem({ id: p.id, si: cur.si, y: cur.y, ci: cur.ci }, e.currentTarget);
        renderProduct(false);
      };
    }

    $('#pdModel').textContent = t('sh.model', [p.colours[ci][1]]);
    $('#opts').innerHTML = p.s.map((s, i) => {
      const li = line(p, i, y);
      if (!li) return '';
      return `<label><input type="radio" name="si" value="${i}"${i === si ? ' checked' : ''}><span>${esc(t(s.n))}</span><b>${rm(li.promo ? li.promo.now : li.o)}</b></label>`;
    }).join('');

    const q = $('#quote');
    if (l.promo) {
      const off = l.promo.months === l.n;
      q.innerHTML = `<p class="quote__label${off ? ' is-off' : ''}">${t('sh.promo', [promoLabel(p.q[y === 5 ? 0 : 1])])}</p>
        <p class="quote__now"><b>${rm(l.promo.now)}</b><span>${t('per')}</span><s>${rm(l.o)}</s></p>
        ${barOf(l)}
        <div class="quote__legend">${off ? `<span>${t('sh.m1', [l.n])}<b>${rm(l.promo.now)}</b></span>` :
          `<span>${t('sh.m1', [l.promo.months])}<b>${rm(l.promo.now)}</b></span><span>${t('sh.m2', [l.promo.months + 1, l.n])}<b>${rm(l.promo.after)}</b></span>`}</div>
        <dl>
          <dt>${t('sh.total', [y])}</dt><dd>${rm(l.promo.total)}</dd>
          <dt>${t('sh.save')}</dt><dd class="save">${rm(l.normal - l.promo.total)}</dd>
          ${l.combo ? `<dt>${t('sh.comboAlt')}</dt><dd>${rm(l.combo.now)}${t('per')}</dd>` : ''}
        </dl>`;
    } else {
      q.innerHTML = `<p class="quote__now is-plain"><b>${rm(l.o)}</b><span>${t('per')}</span></p>
        <dl>
          <dt>${t('sh.total', [y])}</dt><dd>${rm(l.normal)}</dd>
          ${l.combo ? `<dt>${t('sh.combo')}</dt><dd class="save">${rm(l.combo.now)}${t('per')}</dd>` : ''}
        </dl>`;
    }
    const sameIn = state.items.some((it) => it.id === p.id && it.si === si && it.y === y && it.ci === ci);
    const btn = $('#pdAdd');
    btn.textContent = sameIn ? t('sh.in') : inBasket(p.id) ? t('sh.upd') : t('sh.add');
    btn.disabled = sameIn;
    $('#pdWa').href = waLink(`Hai Jannah! Saya berminat dengan LG Subscribe:\n${describe({ id: p.id, si, y, ci })}\n\nBoleh terangkan lebih lanjut?${langNote()}`);
  }

  // ---------- Kombo ----------
  const tray = $('#tray');
  const toLine = (it) => ({ p: byId[it.id], si: it.si, y: it.y });
  const LANG_NAME = { ms: '', en: 'English', zh: '中文 (Chinese)', ta: 'தமிழ் (Tamil)' };

  // Mesej WhatsApp sentiasa dalam Bahasa Melayu supaya Jannah boleh baca, dengan nota bahasa pelanggan.
  const langNote = () => (lang === 'ms' ? '' : `\n\n(Bahasa pilihan saya: ${LANG_NAME[lang]})`);
  function describe(it) {
    const p = byId[it.id], l = line(p, it.si, it.y);
    const pr = p.q[it.y === 5 ? 0 : 1];
    const label = l.promo ? I.t(pr.t === 'pct' ? 'promo.pct' : 'promo.off', [pr.t === 'pct' ? pr.m : pr.rm], 'ms') : '';
    const price = l.promo ? `${rm(l.promo.now)}/bulan (${label}${l.promo.months < l.n ? `, kemudian ${rm(l.promo.after)}` : ''})` : `${rm(l.o)}/bulan`;
    return `• ${p.name} (${p.colours[it.ci][1]})\n  ${I.t(p.s[it.si].n, [], 'ms')}, pelan ${it.y} tahun: ${price}`;
  }

  function addItem(item, from) {
    const i = state.items.findIndex((it) => it.id === item.id);
    const isNew = i < 0;
    if (isNew) state.items.push(item); else state.items[i] = item;
    fly(from);
    updateTray(isNew);
    renderGrid();
    toast(isNew ? t('toast.add', [byId[item.id].name]) : t('toast.upd'));
  }
  function removeItem(id) {
    state.items = state.items.filter((it) => it.id !== id);
    updateTray(false);
    renderGrid();
    if ($('#combo').open) renderCombo();
  }

  function fly(from) {
    if (reduced || !from) return;
    const a = from.getBoundingClientRect(), tr = $('#trayCount').getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'fly';
    document.body.appendChild(dot);
    const x0 = a.left + a.width / 2 - 8, y0 = a.top + a.height / 2 - 8;
    const x1 = (tr.left || innerWidth / 2) + 10, y1 = (tr.top || innerHeight - 50) + 10;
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
    $('#trayNote').textContent = n < 2 ? t('tray.more') : (b.best === 'combo' ? t('tray.combo') : b.ls.some((l) => l.promo) ? t('tray.promo') : '');
    $('#traySum').textContent = `${rm(best.now)}${t('perShort')}`;
  }

  $('#trayOpen').addEventListener('click', () => { renderCombo(); openDlg($('#combo')); });

  function renderCombo() {
    const body = $('#comboBody');
    if (!state.items.length) {
      body.innerHTML = `<div class="cb"><h2 id="comboH">${t('tray.title')}</h2><div class="empty"><p>${t('cb.empty')}</p>
        <button class="btn btn--ink" type="button" data-close>${t('cb.pick')}</button></div></div>`;
      return;
    }
    const b = basket(state.items.map(toLine));
    const two = state.items.length >= 2;
    const hasPromo = b.ls.some((l) => l.promo);
    const promoCard = `<div class="${b.best === 'promo' ? 'best' : ''}">${b.best === 'promo' && two ? `<span class="badge">${t('cb.best')}</span>` : ''}
        <h3>${t(hasPromo ? 'cb.useQ1' : 'cb.usePlain')}</h3><p class="big">${rm(b.promo.now)}<small>${t('per')}</small></p>
        <p>${b.promo.after !== b.promo.now ? t('cb.after', [rm(b.promo.after)]) : t('cb.flat')} ${t('cb.sum', [rm(b.promo.total)])}</p></div>`;
    const comboCard = two ? `<div class="${b.best === 'combo' ? 'best' : ''}">${b.best === 'combo' ? `<span class="badge">${t('cb.best')}</span>` : ''}
        <h3>${t('cb.useCombo')}</h3><p class="big">${rm(b.combo.now)}<small>${t('per')}</small></p>
        <p>${t('cb.comboNote')} ${t('cb.sum', [rm(b.combo.total)])}</p></div>`
      : `<div><h3>${t('cb.useCombo')}</h3><p class="big">${t('cb.comboNeed')}</p><p>${t('cb.comboNeedP')}</p></div>`;
    body.innerHTML = `<div class="cb">
      <h2 id="comboH">${t('tray.title')}</h2>
      <p class="cb__lead">${t('cb.lead', [state.items.length])}</p>
      <ul class="cb__list">${state.items.map((it, i) => {
        const p = byId[it.id], l = b.ls[i];
        return `<li>${pic(p)}<button type="button" class="linkish" data-edit="${it.id}"><strong>${esc(p.name)}</strong>
          <small>${esc(t(p.s[it.si].n))}, ${t('yr', [it.y])}</small><small>${rm(l.promo ? l.promo.now : l.o)}${t('per')}${l.promo ? ` <s>${rm(l.o)}</s>` : ''}</small></button>
          <button class="cb__rm" type="button" data-rm="${it.id}" aria-label="${esc(t('rm.aria', [p.name]))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`;
      }).join('')}</ul>
      <div class="cmp">${promoCard}${comboCard}</div>
      <p class="cb__note">${t('cb.note')}</p>
      <div class="acts">
        <a class="btn btn--wa" id="cbWa" target="_blank" rel="noopener"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-wa"/></svg><span>${t('cb.send')}</span></a>
        <button class="btn btn--ghost" type="button" data-close>${t('cb.more')}</button>
      </div></div>`;
    const pn = hasPromo ? 'promo Q1' : 'harga biasa';
    $('#cbWa').href = waLink(`Hai Jannah! Ini senarai LG Subscribe saya:\n\n${state.items.map(describe).join('\n')}\n\nAnggaran ${pn}: ${rm(b.promo.now)}/bulan${b.promo.after !== b.promo.now ? ` (selepas promo ${rm(b.promo.after)}/bulan)` : ''}.${two ? `\nAnggaran harga kombo: ${rm(b.combo.now)}/bulan.` : ''}\nBoleh semak pilihan paling jimat dan bantu saya mohon?${langNote()}`);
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
  let tm;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(tm);
    tm = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function setLang(l) {
    lang = l;
    store.set(l);
    applyStatic();
    renderGrid();
    if (sheet.open && cur) renderProduct(true);
    if ($('#combo').open) renderCombo();
    updateTray(false);
    refreshWa();
  }
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  const refreshWa = () => document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waLink('Hai Jannah! Saya nak tahu tentang promo LG Subscribe.' + langNote()); });

  applyStatic();
  renderGrid();
  refreshWa();
})();
