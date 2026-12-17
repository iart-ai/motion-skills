import { useMemo, useState } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useLang } from '../context/Lang.jsx';
import { CATS, P, FEATURE_IDS, FEATURED } from '../data/products.js';
import { lowest } from '../lib/calc.js';

const TYPE_LABEL = { tankless: 'Tankless', objet: 'Objet Collection', atomu: 'ATOM U', floor360: '360° floor-standing', compact: 'Compact', cat: 'Cat tower', wallfit: 'WallFit', frontload: 'Front load', washtower: 'WashTower', dryer: 'Dryer', frenchdoor: 'French Door', sidebyside: 'Side by Side', topfreezer: 'Top Freezer', premium: 'Dual Inverter Premium', dualcool: 'DUALCOOL AI', nano: 'NANO 4K UHD', qned: 'QNED evo', stanbyme: 'StanbyME' };

const priced = P.map((p) => ({ p, price: lowest(p).price, promo: !!lowest(p).l.promo }));
const MAXP = Math.ceil(Math.max(...priced.map((x) => x.price)) / 10) * 10;

export default function Products() {
  const { t } = useLang();
  const [q, setQ] = useSearchParams();
  const { cat: catParam } = useParams();
  const [open, setOpen] = useState(false);

  const cat = catParam || q.get('cat') || '';
  const type = q.get('type') || '';
  const promo = q.get('promo') === '1';
  const feats = (q.get('feat') || '').split(',').filter(Boolean);
  const max = Math.min(+q.get('max') || MAXP, MAXP);
  const sort = q.get('sort') || 'featured';

  const set = (patch) => {
    const n = new URLSearchParams(q);
    Object.entries(patch).forEach(([k, v]) => { if (v === '' || v === false || v == null || (k === 'max' && v >= MAXP)) n.delete(k); else n.set(k, v === true ? '1' : v); });
    setQ(n, { replace: true });
  };

  const types = useMemo(() => [...new Set(P.filter((p) => !cat || p.cat === cat).map((p) => p.type))], [cat]);
  const list = useMemo(() => {
    const rows = priced.filter(({ p, price, promo: hp }) =>
      (!cat || p.cat === cat) && (!type || p.type === type) && (!promo || hp) && price <= max && feats.every((f) => p.feat.includes(f)));
    const by = {
      featured: (a, b) => { const ia = FEATURED.indexOf(a.p.id), ib = FEATURED.indexOf(b.p.id); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.p.order - b.p.order; },
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      new: (a, b) => Number(b.p.isNew) - Number(a.p.isNew) || a.p.order - b.p.order,
    }[sort] || (() => 0);
    return [...rows].sort(by);
  }, [cat, type, promo, max, feats.join(','), sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = [cat, type, promo, feats.length, max < MAXP].filter(Boolean).length;
  const clear = () => setQ(new URLSearchParams(), { replace: true });

  const filters = (
    <div className="grid gap-6">
      <div>
        <h3 className="label">{t('f.cat')}</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={!cat} onClick={() => set({ cat: '', type: '' })}>{t('f.any')}</button>
          {CATS.map((c) => <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => set({ cat: c, type: '' })}>{t('cat.' + c)}</button>)}
        </div>
      </div>
      {types.length > 1 && (
        <div>
          <h3 className="label">{t('f.type')}</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={!type} onClick={() => set({ type: '' })}>{t('f.any')}</button>
            {types.map((x) => <button key={x} type="button" className="chip" aria-pressed={type === x} onClick={() => set({ type: x })}>{TYPE_LABEL[x]}</button>)}
          </div>
        </div>
      )}
      <div>
        <label htmlFor="max" className="label">{t('f.price')}: <span className="text-brand">{t('f.priceUp', [max])}</span></label>
        <input id="max" type="range" min="10" max={MAXP} step="5" value={max} onChange={(e) => set({ max: +e.target.value })} className="w-full accent-[#A50034]" />
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={promo} onChange={(e) => set({ promo: e.target.checked })} className="h-5 w-5 accent-[#A50034]" />{t('f.promo')}</label>
      <fieldset>
        <legend className="label">{t('f.feat')}</legend>
        <div className="grid gap-2">
          {FEATURE_IDS.map((f) => (
            <label key={f} className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={feats.includes(f)} onChange={(e) => set({ feat: (e.target.checked ? [...feats, f] : feats.filter((x) => x !== f)).join(',') })} className="h-5 w-5 accent-[#A50034]" />{t('ft.' + f)}</label>
          ))}
        </div>
      </fieldset>
      {active > 0 && <button type="button" onClick={clear} className="btn btn-ghost btn-sm">{t('f.clear')}</button>}
    </div>
  );

  return (
    <div className="wrap py-10 sm:py-14">
      <Seo title={`${cat ? t('cat.' + cat) : t('shop.h')} | LG Subscribe`} description={t('meta.desc')} path={cat ? `/category/${cat}` : '/products'} />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" /><h1 className="text-3xl font-extrabold sm:text-4xl">{cat ? t('cat.' + cat) : t('shop.h')}</h1><p className="mt-2 text-lg-muted" aria-live="polite">{t('shop.n', [list.length])}</p></div>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost btn-sm lg:hidden"><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />{t('f.h')}{active > 0 ? ` (${active})` : ''}</button>
          <label className="flex min-w-0 items-center gap-2 text-sm font-semibold"><span className="hidden sm:inline">{t('sort.h')}</span>
            <select value={sort} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })} className="field !w-auto min-w-0 max-w-full !py-2.5 text-sm">
              {['featured', 'low', 'high', 'new'].map((s) => <option key={s} value={s}>{t('sort.' + s)}</option>)}
            </select>
          </label>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[270px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-24">{filters}</div></aside>
        <div>
          {list.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">{list.map(({ p }) => <li key={p.id}><ProductCard p={p} /></li>)}</ul>
          ) : (
            <div className="rounded-2xl bg-lg-grey p-10 text-center"><p className="text-lg-muted">{t('f.none')}</p><button type="button" onClick={clear} className="btn btn-dark mt-5">{t('f.clear')}</button></div>
          )}
        </div>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={t('f.h')} className="fixed inset-0 z-50 flex items-end bg-black/50 lg:hidden" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-8">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">{t('f.h')}</h2><button type="button" onClick={() => setOpen(false)} aria-label={t('close')} className="grid h-10 w-10 place-items-center rounded-full border border-lg-line"><X className="h-5 w-5" aria-hidden="true" /></button></div>
            {filters}
            <button type="button" onClick={() => setOpen(false)} className="btn btn-red mt-6 w-full">{t('shop.n', [list.length])}</button>
          </div>
        </div>
      )}
    </div>
  );
}
