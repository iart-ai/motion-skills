import { Link } from 'react-router-dom';
import { X, Check } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import { WaIcon, Img } from '../components/ui.jsx';
import { useLang } from '../context/Lang.jsx';
import { useCompare } from '../context/Compare.jsx';
import { byId } from '../data/products.js';
import { lowest } from '../lib/calc.js';
import { money, modelOf, promoDuration, priceLine, planEn } from '../lib/format.js';
import { waUrl, productMessage } from '../lib/whatsapp.js';

// Banding sehingga 3 produk. Setiap lajur membanding pelan paling murah produk itu.
export default function Compare() {
  const { t, lang } = useLang();
  const { ids, remove, clear } = useCompare();
  const items = ids.map((id) => byId[id]).filter(Boolean);
  const cols = items.map((p) => ({ p, b: lowest(p) }));

  const rows = [
    [t('cmp.row.cat'), ({ p }) => t('cat.' + p.cat)],
    [t('cmp.row.model'), ({ p }) => modelOf(p)],
    [t('cmp.row.features'), ({ p }) => p.u.length ? <ul className="grid gap-1.5">{p.u.map((u) => <li key={u} className="flex gap-1.5 text-[13px]"><Check className="mt-0.5 h-3.5 w-3.5 flex-none text-lg-save" aria-hidden="true" />{t('u.' + u)}</li>)}</ul> : '-'],
    [t('cmp.row.specs'), ({ p }) => p.sz.length ? <dl className="grid gap-1 text-[13px]">{p.sz.map(([k, v]) => <div key={k}><dt className="inline text-lg-muted">{t('sz.' + k)}: </dt><dd className="inline font-semibold">{v}</dd></div>)}</dl> : '-'],
    [t('cmp.row.monthly'), ({ b }) => <><b className="text-lg font-extrabold">{money(b.l.o)}</b><span className="text-xs text-lg-muted">{t('per')}</span><p className="mt-0.5 text-xs text-lg-muted">{t('cmp.plan', [`${t('yr', [b.y])}`])}</p></>],
    [t('cmp.row.promo'), ({ b }) => b.l.promo ? <><b className="text-xl font-extrabold text-brand">{money(b.l.promo.now)}</b><span className="text-xs text-lg-muted">{t('per')}</span><p className="mt-0.5 text-xs text-lg-muted">{promoDuration(b.l, t)}</p></> : <span className="text-sm text-lg-muted">{t('cmp.noneVal')}</span>],
    [t('cmp.row.warranty'), () => <span className="text-[13px]">{t('pd.warrantyV')}</span>],
    [t('cmp.row.service'), ({ p, b }) => <span className="text-[13px]">{t(p.s[b.si].n)}</span>],
  ];

  return (
    <div className="wrap py-10 sm:py-14">
      <Seo title={`${t('cmp.h')} | LG Subscribe`} description={t('cmp.p')} path="/compare" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" /><h1 className="text-3xl font-extrabold sm:text-4xl">{t('cmp.h')}</h1><p className="mt-2 text-lg-muted">{t('cmp.p')}</p></div>
        {items.length > 0 && <button type="button" onClick={clear} className="btn btn-ghost btn-sm">{t('cmp.clear')}</button>}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-lg-grey p-10 text-center"><p className="text-lg-muted">{t('cmp.empty')}</p><Link to="/products" className="btn btn-red mt-6">{t('feat.all')}</Link></div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-lg-line">
          <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
            <caption className="sr-only">{t('cmp.h')}</caption>
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 w-28 bg-white p-3 sm:w-40"><span className="sr-only">{t('cmp.h')}</span></th>
                {cols.map(({ p }) => (
                  <th key={p.id} scope="col" className="min-w-[200px] border-l border-lg-line bg-white p-4 align-top">
                    <button type="button" onClick={() => remove(p.id)} aria-label={`${t('cmp.remove')}: ${p.name}`} className="float-right grid h-8 w-8 place-items-center rounded-full border border-lg-line hover:bg-lg-grey"><X className="h-4 w-4" aria-hidden="true" /></button>
                    {p.thumb && <Img src={p.thumb} alt="" className="mx-auto h-32 w-32 object-contain" width="350" height="350" />}
                    <Link to={`/product/${p.id}`} className="mt-2 block font-extrabold hover:text-brand">{p.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, render]) => (
                <tr key={label} className="border-t border-lg-line">
                  <th scope="row" className="sticky left-0 z-10 bg-lg-grey p-3 align-top text-sm font-bold">{label}</th>
                  {cols.map((c) => <td key={c.p.id} className="border-l border-lg-line p-4 align-top">{render(c)}</td>)}
                </tr>
              ))}
              <tr className="border-t border-lg-line">
                <th scope="row" className="sticky left-0 z-10 bg-lg-grey p-3"><span className="sr-only">WhatsApp</span></th>
                {cols.map(({ p, b }) => (
                  <td key={p.id} className="border-l border-lg-line p-4">
                    <a href={waUrl(productMessage({ product: p.name, model: modelOf(p), planText: planEn(p, b.si, b.y), priceLine: priceLine(b.l), lang }))} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm w-full"><WaIcon className="h-4 w-4" />{t('pc.enq')}</a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
