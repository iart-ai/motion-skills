// Kiraan kombo untuk poster dan mesej WhatsApp. Promo Q1 dan kombo tidak digabung.
import { line, basket } from './calc.js';
import { byId } from '../data/products.js';
import { planEn, modelOf } from './format.js';
import { langNote } from './whatsapp.js';

export const MODES = ['combo', 'q1', 'plain'];
const rm = (n) => 'RM' + n.toLocaleString('en-MY');

// Harga sebulan satu produk mengikut pilihan harga.
export const monthly = (l, mode) => (mode === 'combo' && l.combo ? l.combo.now : mode === 'q1' && l.promo ? l.promo.now : l.o);
const totalOf = (l, mode) => (mode === 'combo' && l.combo ? l.combo.total : mode === 'q1' && l.promo ? l.promo.total : l.normal);

// items: [{id, si, y}]. Pilihan yang tiada (contoh kombo untuk 1 produk) ialah null.
export function calcCombo(items, today) {
  const rows = items.map((it) => ({ ...it, p: byId[it.id] })).map((r) => ({ ...r, l: line(r.p, r.si, r.y, today) }));
  const b = basket(rows.map((r) => ({ p: r.p, si: r.si, y: r.y })), today);
  const normal = { now: rows.reduce((a, r) => a + r.l.o, 0), total: b.normal };
  const q1 = rows.some((r) => r.l.promo) ? { ...b.promo } : null;
  const opts = { plain: normal, q1, combo: b.combo };
  const avail = MODES.filter((m) => opts[m]);
  const best = avail.reduce((a, m) => (opts[m].total < opts[a].total ? m : a), 'plain');
  return { rows, opts, best, normal };
}

export const saving = (c, mode) => { const o = c.opts[mode]; return { total: c.normal.total - o.total, month: c.normal.now - o.now }; };

const MODE_EN = { combo: 'Combo price (RM10 OFF each product)', q1: 'Q1 promotion', plain: 'Regular price' };

export function comboMessage(c, mode, lang) {
  const o = c.opts[mode], s = saving(c, mode);
  const lines = c.rows.map((r, i) => {
    const l = r.l, price = monthly(l, mode);
    const first = mode === 'q1' && l.promo && l.promo.months !== l.n ? ` for the first ${l.promo.months} months, then ${rm(l.promo.after)}/month` : '';
    return `${i + 1}. ${r.p.name}\n   Model: ${modelOf(r.p)}\n   Plan: ${planEn(r.p, r.si, r.y)}\n   ${rm(price)}/month${first}`;
  });
  return [
    'Hello, I am interested in LG Subscribe.',
    '',
    `My combo (${c.rows.length} products):`,
    ...lines,
    '',
    `Pricing: ${MODE_EN[mode]}`,
    `Total monthly payment: ${rm(o.now)}/month`,
    s.total > 0 ? `Estimated saving: ${rm(s.total)} over the contract${s.month > 0 ? ` (${rm(s.month)}/month)` : ''} compared with the regular price` : null,
    '',
    'Please confirm the best option and eligibility for me.',
    'I would like to know more about the subscription and application process.',
  ].filter((x) => x !== null).join('\n') + langNote(lang);
}
