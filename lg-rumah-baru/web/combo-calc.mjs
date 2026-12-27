// Copy of https://lgsubscribe4u.my/js/combo-calc.js (the owner's Kira Combo maths), read 2026-12-27.
// Kiraan combo (tiada DOM — boleh diuji terus dengan Node: node tools/semak-combo.mjs)
//
// Satu pelan = [tahun, servis, promo/bln, bulan promo, biasa/bln]
//   bulan promo > 0  → bulan 1..N bayar harga promo, selepas itu harga biasa
//   bulan promo = 0  → harga promo sepanjang kontrak (promo RM20 OFF / RM5 OFF)
// Sebelum  = harga biasa × bulan kontrak
// Selepas  = promo × bulan promo + biasa × baki bulan

export function planInfo(plan) {
  const [years, service, promo, promoMonths, normal] = plan;
  const months = years * 12;
  const flat = promoMonths === 0;
  return { years, service, promo, normal, months, flat, promoMonths: flat ? months : promoMonths };
}

// Harga bulanan untuk bulan ke-m (1-based) bagi satu pelan
export function priceAt(info, m, promoActive = true) {
  if (m > info.months) return 0;
  if (!promoActive) return info.normal;
  return m <= info.promoMonths ? info.promo : info.normal;
}

export function lineTotals(info, qty = 1, promoActive = true) {
  const before = info.normal * info.months * qty;
  const after = promoActive ? (info.promo * info.promoMonths + info.normal * (info.months - info.promoMonths)) * qty : before;
  return { before, after, save: before - after };
}

// lines: [{ model, label, plan, qty }]
export function calcCombo(lines, promoActive = true, freeTvCombos = []) {
  const items = lines.filter(l => l.qty > 0).map(l => {
    const info = planInfo(l.plan);
    return { ...l, info, ...lineTotals(info, l.qty, promoActive) };
  });
  if (!items.length) return { items, segments: [], totalBefore: 0, totalAfter: 0, savings: 0, maxMonths: 0, freeTv: false };

  // Titik pecahan bulan: tamat promo & tamat kontrak setiap item
  const cuts = new Set();
  items.forEach(i => { if (promoActive && !i.info.flat) cuts.add(i.info.promoMonths); cuts.add(i.info.months); });
  const ends = [...cuts].sort((a, b) => a - b);
  const segments = [];
  let start = 1;
  for (const end of ends) {
    if (end < start) continue;
    const before = items.reduce((s, i) => s + (start <= i.info.months ? i.info.normal * i.qty : 0), 0);
    const after = items.reduce((s, i) => s + priceAt(i.info, start, promoActive) * i.qty, 0);
    segments.push({ from: start, to: end, months: end - start + 1, before, after });
    start = end + 1;
  }

  const totalBefore = items.reduce((s, i) => s + i.before, 0);
  const totalAfter = items.reduce((s, i) => s + i.after, 0);
  // Semakan silang: jumlah ikut segmen mesti sama dengan jumlah ikut item
  const segAfter = segments.reduce((s, g) => s + g.after * g.months, 0);
  const segBefore = segments.reduce((s, g) => s + g.before * g.months, 0);
  if (segAfter !== totalAfter || segBefore !== totalBefore) throw new Error("Kiraan combo tidak sepadan");

  return {
    items, segments, totalBefore, totalAfter, savings: totalBefore - totalAfter,
    maxMonths: Math.max(...items.map(i => i.info.months)),
    freeTv: promoActive && hasFreeTv(items, freeTvCombos),
  };
}

// Layak FREE TV jika combo mengandungi salah satu pasangan model yang disenaraikan
export function hasFreeTv(items, combos) {
  const count = {};
  items.forEach(i => { count[i.model] = (count[i.model] || 0) + i.qty; });
  return combos.some(pair => {
    const need = {};
    pair.forEach(m => { need[m] = (need[m] || 0) + 1; });
    return Object.entries(need).every(([m, n]) => (count[m] || 0) >= n);
  });
}
