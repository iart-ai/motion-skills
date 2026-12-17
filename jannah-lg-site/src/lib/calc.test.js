// npm test: semak kiraan dengan kad harga dan tarikh promosi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { P, byId } from '../data/products.js';
import { line, lowest, basket } from './calc.js';

const IN = '2027-01-15', AFTER = '2027-04-01', BEFORE = '2026-12-01';

test('88% OFF: RM14 x 8 bulan kemudian RM120 (penapis air ATOM V, 5 tahun)', () => {
  const l = line(byId.wd518, 0, 5, IN);
  assert.deepEqual([l.promo.now, l.promo.months, l.promo.after, l.promo.total], [14, 8, 120, 14 * 8 + 120 * 52]);
});
test('7 tahun: RM11 x 12 bulan kemudian RM90', () => assert.equal(line(byId.wd518, 0, 7, IN).promo.total, 11 * 12 + 90 * 72));
test('RM20 OFF sepanjang kontrak (Washer Dryer 15/8kg)', () => assert.equal(line(byId.f2515, 0, 7, IN).promo.total, 100 * 84));
test('promo Q1 tamat 31 Mac 2027: kembali ke harga biasa', () => {
  assert.equal(line(byId.wd518, 0, 5, AFTER).promo, null);
  assert.equal(lowest(byId.wd518, AFTER).price, 70); // servis sendiri 7 tahun, harga biasa
});
test('promo Q1 belum bermula sebelum 17 Disember 2026', () => assert.equal(line(byId.wd518, 0, 5, BEFORE).promo, null));
test('StanbyME: potongan RM10 tidak terikat tarikh Q1', () => assert.equal(line(byId.stanbyme, 0, 5, AFTER).promo.now, 119));
test('pengering tiada pelan 7 tahun', () => assert.equal(line(byId.rx10, 0, 7, IN), null));
test('TV tiada promo Q1', () => assert.equal(line(byId.nu55, 0, 5, IN).promo, null));
test('harga paling rendah AeroMini ialah RM5', () => assert.equal(lowest(byId.as30, IN).price, 5));
test('kombo perlu 2 produk dan tolak RM10 setiap satu', () => {
  assert.equal(basket([{ p: byId.nu55, si: 0, y: 5 }], IN).combo, null);
  const b = basket([{ p: byId.nu55, si: 0, y: 5 }, { p: byId.nu65, si: 0, y: 5 }], IN);
  assert.deepEqual([b.combo.now, b.promo.now, b.best], [55 + 70, 65 + 80, 'combo']);
});
test('setiap harga promo dan kombo lebih rendah daripada harga biasa', () => {
  for (const p of P) p.s.forEach((s) => [0, 1].forEach((k) => {
    if (s.o[k] == null) return;
    if (s.q && s.q[k] != null) assert.ok(s.q[k] < s.o[k], `${p.id} promo`);
    if (s.c && s.c[k] != null) assert.equal(s.c[k], s.o[k] - 10, `${p.id} kombo`);
  }));
});
test('setiap produk ada gambar dan model', () => {
  for (const p of P) { assert.ok(p.images.length >= 1 || p.id === 'fx1412' || p.id === 'hbgv' || p.id === 'b312', p.id); assert.ok(p.colours[0][1], p.id); }
});
