// Room combos from the owner's website data and Kira Combo maths, so no number is typed twice -> prices.js
import assert from 'node:assert';
import { readFileSync, writeFileSync } from 'node:fs';
import { calcCombo, planInfo } from '../web/combo-calc.mjs';

const { items } = JSON.parse(readFileSync(new URL('../web/promo.json', import.meta.url)));
// the website's default plan: lowest promo price, then lowest normal price
const best = (m) => [...items[m].plans].sort((a, b) => planInfo(a).promo - planInfo(b).promo || planInfo(a).normal - planInfo(b).normal)[0];
const PICK = { ac: 'S3-Q09JAYPP', tv: '55NU865BPSA', fridge: 'GC-B257KLJR', tower: 'WT1410NHB', water: 'WD516AN', air: 'AS30GGW10' };
const P = Object.fromEntries(Object.entries(PICK).map(([k, m]) => [k, { model: m, ...planInfo(best(m)) }]));
const combo = (...keys) => calcCombo(keys.map((k) => ({ model: PICK[k], plan: best(PICK[k]), qty: 1 }))).segments.map((s) => [s.from, s.to, s.after]);
// The TV's 50% offer ends 31/12/2026, so the living-room headline is the price that stays true after it.
const C = { living: combo('ac', 'tv'), kitchen: combo('fridge'), laundry: combo('tower'), water: combo('water', 'air'), bedroom: combo('ac', 'air') };
const living2027 = P.ac.promo + P.tv.normal;

assert.deepStrictEqual([C.living[0][2], living2027, C.kitchen[0][2], C.laundry[0][2], C.water[0][2], C.bedroom[0][2]], [108, 140, 10, 20, 13, 80]);
// The complete home: exactly the units shown room by room. TV at the price that stays true after 31/12/2026.
const SET = [['ac', 2], ['tv', 1], ['fridge', 1], ['tower', 1], ['water', 1], ['air', 2]];
const plan = (k) => (k === 'tv' ? [...best(PICK.tv).slice(0, 2), P.tv.normal, 0, P.tv.normal] : best(PICK[k]));
const all = calcCombo(SET.map(([k, qty]) => ({ model: PICK[k], plan: plan(k), qty })));
const H = { units: SET.map(([k, qty]) => ({ k, qty, monthly: planInfo(plan(k)).promo * qty })),
  segments: all.segments.map((s) => [s.from, s.to, s.after]), total: all.totalAfter, save: all.savings };
assert.deepStrictEqual(H.segments, [[1, 8, 263], [9, 12, 482], [13, 60, 619], [61, 84, 404]]);
assert.strictEqual(H.total, 8 * 263 + 4 * 482 + 48 * 619 + 24 * 404);
assert.strictEqual(H.save, 600 + 900 + 1192 + 744 + 560);
writeFileSync(new URL('../prices.js', import.meta.url), `const PRICE = ${JSON.stringify(P)};\nconst COMBO = ${JSON.stringify(C)};\nconst HOME = ${JSON.stringify(H)};\n`);
console.log(C, H);
