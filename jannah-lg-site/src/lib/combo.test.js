// npm test: kiraan kombo dan mesej WhatsApp.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcCombo, saving, comboMessage } from './combo.js';

const IN = '2027-01-15', AFTER = '2027-04-01';
const two = [{ id: 'nu55', si: 0, y: 5 }, { id: 'nu65', si: 0, y: 5 }];

test('kombo 2 TV: RM10 OFF setiap produk, jimat berbanding harga biasa', () => {
  const c = calcCombo(two, IN);
  assert.equal(c.best, 'combo');
  assert.deepEqual([c.normal.now, c.opts.combo.now], [145, 125]);
  assert.deepEqual(saving(c, 'combo'), { total: 10 * 2 * 60, month: 20 });
});
test('1 produk: tiada kombo, promo Q1 dikira', () => {
  const c = calcCombo([{ id: 'wd518', si: 0, y: 5 }], IN);
  assert.equal(c.opts.combo, null);
  assert.equal(c.best, 'q1');
  assert.equal(saving(c, 'q1').total, c.normal.total - (14 * 8 + 120 * 52));
});
test('selepas Q1 tamat: tiada pilihan promo', () => assert.equal(calcCombo(two, AFTER).opts.q1, null));
test('mesej WhatsApp ada semua produk, harga dan penjimatan', () => {
  const m = comboMessage(calcCombo(two, IN), 'combo', 'en');
  assert.match(m, /^Hello, I am interested in LG Subscribe\./);
  assert.match(m, /1\. .*\n.*Model: .*\n.*Plan: 5 years/);
  assert.match(m, /2\. /);
  assert.match(m, /Total monthly payment: RM125\/month/);
  assert.match(m, /Estimated saving: RM1,200 over the contract \(RM20\/month\)/);
});

test('2 unit aircond 1.0HP: RM65 seunit (promo − RM10), 1.5HP RM75', () => {
  const c = calcCombo([{ id: 'ac09', si: 1, y: 5, qty: 2 }], IN);
  assert.equal(c.best, 'combo');
  assert.deepEqual([c.units, c.normal.now, c.opts.q1.now, c.opts.combo.now], [2, 160, 150, 130]);
  assert.equal(c.opts.combo.total, 130 * 60);
  assert.equal(calcCombo([{ id: 'ac12', si: 1, y: 5, qty: 3 }], IN).opts.combo.now, 3 * 75);
  assert.equal(calcCombo([{ id: 'ac09', si: 1, y: 5, qty: 2 }], AFTER).opts.combo.now, 140);
  assert.match(comboMessage(c, 'combo', 'en'), /× 2 unit[\s\S]*RM65\/month each[\s\S]*Total monthly payment: RM130\/month/);
});
test('1 unit aircond: tiada kombo, harga promo kekal', () => {
  const c = calcCombo([{ id: 'ac09', si: 1, y: 5 }], IN);
  assert.deepEqual([c.opts.combo, c.opts.q1.now], [null, 75]);
});
test('produk lain: kombo dari harga biasa, termasuk WashTower 7 tahun', () => {
  const c = calcCombo([{ id: 'wt2520', si: 0, y: 7, qty: 2 }], IN);
  assert.equal(c.opts.combo.now, 2 * (c.rows[0].l.o - 10));
});
