// Kiraan bayaran. y = 5 atau 7 (tahun), si = indeks jenis servis.
(function (root) {
  function line(p, si, y) {
    const s = p.s[si], k = y === 5 ? 0 : 1, n = y * 12, o = s.o[k];
    if (o == null) return null;
    const pr = p.q[k], q = s.q ? s.q[k] : null;
    let promo = null;
    if (pr && q != null) {
      promo = pr.t === 'pct'
        ? { now: q, months: pr.m, after: o, total: q * pr.m + o * (n - pr.m), label: `88% OFF ${pr.m} bulan pertama` }
        : { now: q, months: n, after: q, total: q * n, label: `Jimat RM${pr.rm} sebulan sepanjang kontrak` };
    }
    const c = s.c ? s.c[k] : null;
    return { n, o, normal: o * n, promo, combo: c != null ? { now: c, total: c * n } : null };
  }

  // Harga paling rendah untuk paparan kad: { price, y, si, note }
  function lowest(p) {
    let best = null;
    p.s.forEach((s, si) => [5, 7].forEach((y) => {
      const l = line(p, si, y);
      if (!l) return;
      const price = l.promo ? l.promo.now : l.o;
      if (!best || price < best.price) best = { price, y, si, l };
    }));
    return best;
  }

  // Bakul kombo: items = [{ p, si, y }]. Promo Q1 dan kombo dikira berasingan (tidak digabung).
  function basket(items) {
    const ls = items.map((it) => line(it.p, it.si, it.y));
    const sum = (f) => ls.reduce((a, l) => a + f(l), 0);
    const promo = {
      now: sum((l) => (l.promo ? l.promo.now : l.o)),
      after: sum((l) => (l.promo ? l.promo.after : l.o)),
      total: sum((l) => (l.promo ? l.promo.total : l.normal)),
    };
    const comboOk = items.length >= 2;
    const combo = comboOk ? { now: sum((l) => (l.combo ? l.combo.now : l.o)), total: sum((l) => (l.combo ? l.combo.total : l.normal)) } : null;
    const normal = sum((l) => l.normal);
    return { ls, promo, combo, normal, best: combo && combo.total < promo.total ? 'combo' : 'promo' };
  }

  root.LG_CALC = { line, lowest, basket };
  if (typeof module !== 'undefined') module.exports = root.LG_CALC;
})(typeof window !== 'undefined' ? window : globalThis);
