import { lowest, line } from './calc.js';
import { t as tr } from './i18n.js';
export { money } from './whatsapp.js';

// Ringkasan harga untuk kad: pelan paling murah sekarang.
export function summary(p, today) {
  const b = lowest(p, today);
  return { ...b, normal: b.l.o, promo: b.l.promo, saved: b.l.promo ? b.l.normal - b.l.promo.total : 0 };
}

export const sizeLine = (p) => {
  const g = (k) => (p.sz.find((x) => x[0] === k) || [])[1];
  const wd = g('wash') && g('dry') ? `${g('wash').replace(' kg', '')} / ${g('dry')}` : g('wash') || g('dry');
  return g('cap') || g('scr') || g('hp') || wd || g('area') || g('dim') || '';
};

export const modelOf = (p, ci = 0) => p.colours[ci][1];

// Jenis tempoh promo: kekal "pct" (bulan pertama) atau "off" (sepanjang kontrak).
export function promoDuration(l, t) {
  if (!l.promo) return null;
  return l.promo.months === l.n ? t('pd.promoDurAll') : t('pd.promoDurV', [l.promo.months]);
}

// Pelan dalam Bahasa Inggeris untuk mesej WhatsApp, contoh: "7 years, Self service".
export const planEn = (p, si, y) => `${y} years, ${tr(p.s[si].n, [], 'en')}`;

// Baris harga untuk mesej WhatsApp (Bahasa Inggeris, mengikut format yang ditetapkan).
export function priceLine(l) {
  const m = (n) => 'RM' + n.toLocaleString('en-MY');
  if (!l.promo) return `Monthly Payment: ${m(l.o)}/month (no active promotion)`;
  const dur = l.promo.months === l.n ? 'for the whole contract' : `for the first ${l.promo.months} months, then ${m(l.promo.after)}/month`;
  return `Promotional Monthly Payment: ${m(l.promo.now)}/month ${dur}`;
}

export { line, lowest };
