// node calc.test.js — semak kiraan dengan kad harga.
const assert = require('assert');
const { P } = require('./data.js');
const { line, lowest, basket } = require('./calc.js');
const get = (id) => P.find((p) => p.id === id);

// Penapis air ATOM V, servis berkala, 5 tahun: RM14 x 8 bulan, kemudian RM120 x 52.
const wd = line(get('wd518'), 0, 5);
assert.deepStrictEqual([wd.promo.now, wd.promo.months, wd.promo.after, wd.promo.total], [14, 8, 120, 14 * 8 + 120 * 52]);
// 7 tahun: RM11 x 12 bulan, kemudian RM90.
assert.strictEqual(line(get('wd518'), 0, 7).promo.total, 11 * 12 + 90 * 72);
// Washer dryer 15/8kg: RM20 OFF sepanjang kontrak.
assert.strictEqual(line(get('f2515'), 0, 7).promo.total, 100 * 84);
// FX1412: 5 tahun RM20 OFF, 7 tahun RM14 OFF.
assert.strictEqual(line(get('fx1412'), 1, 7).promo.now, 56);
// Tiada pelan 7 tahun untuk pengering.
assert.strictEqual(line(get('rx10'), 0, 7), null);
// TV tiada promo Q1.
assert.strictEqual(line(get('nu55'), 0, 5).promo, null);
// Harga "dari" untuk AeroMini = RM5 (servis sendiri, 7 tahun).
assert.deepStrictEqual([lowest(get('as30')).price, lowest(get('as30')).y], [5, 7]);
// Kombo perlu 2 produk; RM10 OFF setiap satu.
assert.strictEqual(basket([{ p: get('nu55'), si: 0, y: 5 }]).combo, null);
const b = basket([{ p: get('nu55'), si: 0, y: 5 }, { p: get('nu65'), si: 0, y: 5 }]);
assert.deepStrictEqual([b.combo.now, b.promo.now, b.best], [55 + 70, 65 + 80, 'combo']);
// Setiap harga promo/kombo mesti lebih rendah daripada harga biasa.
for (const p of P) p.s.forEach((s, si) => [0, 1].forEach((k) => {
  if (s.o[k] == null) return;
  if (s.q && s.q[k] != null) assert.ok(s.q[k] < s.o[k], `${p.id} promo`);
  if (s.c && s.c[k] != null) assert.strictEqual(s.c[k], s.o[k] - 10, `${p.id} kombo`);
}));
console.log('OK', P.length, 'produk');
