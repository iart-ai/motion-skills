// Monthly fees straight from the site's price-card data, so no number is typed twice -> prices.js
import { writeFileSync } from 'node:fs';
import { P } from '../../jannah-lg-site/src/data/products.js';
// [id, service plan index (0 = the regular-visit plan), contract (0 = 5 years, 1 = 7 years)]
const PICK = [['ac09', 1, 0], ['nu55', 0, 0], ['b257', 0, 1], ['wt1410', 0, 1], ['wd516', 0, 1], ['as30', 0, 1]];
const out = {};
for (const [id, s, c] of PICK) {
  const p = P.find((x) => x.id === id), plan = p.s[s], q = p.q[c];
  out[id] = { normal: plan.o[c], promo: q ? plan.q[c] : null, months: q?.t === 'pct' ? q.m : null, years: c ? 7 : 5,
    model: p.colours[0][1].split('.')[0] };
}
writeFileSync(new URL('../prices.js', import.meta.url), 'const PRICE = ' + JSON.stringify(out) + ';\n');
console.log(out);
