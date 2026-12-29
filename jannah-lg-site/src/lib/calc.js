// Kiraan bayaran. y = 5 atau 7 (tahun), si = indeks jenis servis dalam p.s.
// Promo Q1 hanya dikira dalam tempohnya; di luar tempoh harga kembali ke harga biasa.
import { promoById, isActive, todayStr } from '../data/promotions.js';

const promoOn = (p, today) => !p.promo || isActive(promoById(p.promo), today);

export function line(p, si, y, today = todayStr()) {
  const s = p.s[si], k = y === 5 ? 0 : 1, n = y * 12, o = s.o[k];
  if (o == null) return null;
  const pr = promoOn(p, today) ? p.q[k] : null, q = s.q ? s.q[k] : null;
  let promo = null;
  if (pr && q != null) {
    promo = pr.t === 'pct'
      ? { now: q, months: pr.m, after: o, total: q * pr.m + o * (n - pr.m), kind: pr }
      : { now: q, months: n, after: q, total: q * n, kind: pr };
  }
  // Kombo: RM10 OFF dari harga biasa. Aircond sahaja: RM10 OFF dari harga promo (RM75 jadi RM65).
  const c = (p.cat === 'ac' && promo ? promo.now : o) - 10;
  return { n, o, normal: o * n, promo, combo: { now: c, total: c * n } };
}

export const plans = (p, today) => p.s.flatMap((s, si) => [5, 7].map((y) => ({ si, y, l: line(p, si, y, today) })).filter((x) => x.l));

// Pelan paling murah sebulan sekarang.
export function lowest(p, today) {
  let best = null;
  for (const x of plans(p, today)) {
    const price = x.l.promo ? x.l.promo.now : x.l.o;
    if (!best || price < best.price) best = { price, y: x.y, si: x.si, l: x.l };
  }
  return best;
}

// Bakul kombo. Promo dan kombo dikira berasingan (tidak digabung).
export function basket(items, today) {
  const ls = items.map((it) => line(it.p, it.si, it.y, today));
  const units = items.reduce((a, it) => a + (it.qty || 1), 0);
  const sum = (f) => ls.reduce((a, l, i) => a + f(l) * (items[i].qty || 1), 0);
  const promo = {
    now: sum((l) => (l.promo ? l.promo.now : l.o)),
    after: sum((l) => (l.promo ? l.promo.after : l.o)),
    total: sum((l) => (l.promo ? l.promo.total : l.normal)),
  };
  const combo = units >= 2 ? { now: sum((l) => l.combo.now), total: sum((l) => l.combo.total) } : null;
  return { ls, units, promo, combo, normal: sum((l) => l.normal), best: combo && combo.total < promo.total ? 'combo' : 'promo' };
}
