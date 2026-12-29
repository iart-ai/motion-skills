import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Plus, Scale, ShieldCheck, Truck, Wrench, ExternalLink } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Gallery from '../components/Gallery.jsx';
import ProductCard from '../components/ProductCard.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { WaIcon } from '../components/ui.jsx';
import Qty from '../components/Qty.jsx';
import { useLang } from '../context/Lang.jsx';
import { useCompare } from '../context/Compare.jsx';
import { useCombo } from '../context/Combo.jsx';
import { P, byId } from '../data/products.js';
import titles from '../data/titles.json';
import { promoById } from '../data/promotions.js';
import { STORE } from '../data/store.js';
import { line, lowest, plans } from '../lib/calc.js';
import { money, priceLine, modelOf, planEn } from '../lib/format.js';
import { waUrl, productMessage } from '../lib/whatsapp.js';
import { NotFoundBody } from './NotFound.jsx';

const dateOf = (iso, lang) => new Date(iso + 'T00:00:00').toLocaleDateString({ ms: 'ms-MY', en: 'en-GB', zh: 'zh-CN', ta: 'ta-IN' }[lang], { day: 'numeric', month: 'short', year: 'numeric' });

export default function ProductDetail() {
  const { id } = useParams();
  const p = byId[id];
  if (!p) return <NotFoundBody />;
  return <Detail key={p.id} p={p} />;
}

function Detail({ p }) {
  const { t, lang, colour } = useLang();
  const cmp = useCompare();
  const combo = useCombo();
  const start = useMemo(() => lowest(p), [p]);
  const [si, setSi] = useState(start.si);
  const [y, setY] = useState(start.y);
  const [ci, setCi] = useState(0);
  useEffect(() => window.scrollTo(0, 0), [p.id]);

  const l = line(p, si, y);
  const all = plans(p);
  const years = [5, 7].filter((yy) => all.some((x) => x.y === yy));
  const svcs = p.s.map((s, i) => ({ s, i })).filter(({ i }) => line(p, i, y));
  const model = modelOf(p, ci);
  const price = l.promo ? l.promo.now : l.o;
  const pickY = (yy) => { setY(yy); if (!line(p, si, yy)) setSi(p.s.findIndex((_, i) => line(p, i, yy))); };
  const msg = productMessage({ product: p.name, model, planText: planEn(p, si, y), priceLine: priceLine(l), lang });
  const wa = waUrl(msg);
  const pr = l.promo && p.promo ? promoById(p.promo) : null;
  const inCmp = cmp.has(p.id);
  const inCombo = combo.get(p.id);
  const same = inCombo && inCombo.si === si && inCombo.y === y;
  const related = P.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const official = titles[p.id];
  const desc = `${p.name}: ${money(lowest(p).price)}${t('per')}. ${t('meta.desc')}`.slice(0, 300);

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.colours[0][1], mpn: p.colours[0][1], brand: { '@type': 'Brand', name: 'LG' },
    image: p.images.map((i) => STORE.siteUrl + i), description: official || p.name,
    offers: { '@type': 'Offer', url: `${STORE.siteUrl}/product/${p.id}`, priceCurrency: 'MYR', price: String(price), priceSpecification: { '@type': 'UnitPriceSpecification', price: String(price), priceCurrency: 'MYR', billingDuration: y * 12, unitCode: 'MON' } },
  };

  const row = (k, v) => <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3 border-b border-lg-line py-3 text-[15px] last:border-0"><dt className="text-lg-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>;

  return (
    <div className="pb-28 lg:pb-0">
      <Seo title={`${p.name} (${p.colours[0][1]}) | LG Subscribe`} description={desc} path={`/product/${p.id}`} image={p.images[0]} jsonLd={jsonLd} />
      <div className="wrap py-6 sm:py-10">
        <Link to={`/category/${p.cat}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-lg-muted hover:text-brand"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{t('cat.' + p.cat)}</Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div className="lg:sticky lg:top-32 lg:self-start"><Gallery images={p.images} name={p.name} /></div>

          <div>
            <div className="flex flex-wrap gap-2">{p.isNew && <span className="rounded-full bg-lg-ink px-3 py-1 text-xs font-bold text-white">{t('pc.new')}</span>}{l.promo && <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">{l.promo.kind.t === 'pct' ? '88% OFF' : t('tag.off', [l.promo.kind.rm])}</span>}</div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{p.name}</h1>
            <p className="mt-2 text-sm font-semibold text-lg-muted">{t('pd.model')}: {model}</p>
            {official && <p className="mt-3 text-[15px] text-lg-muted">{official}</p>}

            <section className="mt-6 rounded-2xl bg-lg-grey p-5 sm:p-6" aria-labelledby="price-h">
              <h2 id="price-h" className="text-sm font-bold text-lg-muted">{t('pd.pricing')}</h2>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3">
                <b className={`text-5xl font-extrabold leading-none ${l.promo ? 'text-brand' : ''}`}>{money(price)}</b><span className="text-lg-muted">{t('per')}</span>
                {l.promo && <s className="text-lg text-lg-muted">{money(l.o)}</s>}
              </div>
              {l.promo ? (
                <>
                  <div className={`bar mt-4 !h-2.5 ${l.promo.months === l.n ? 'flat' : ''}`} aria-hidden="true"><i style={{ width: `${Math.max(3, (l.promo.months / l.n) * 100)}%` }} /></div>
                  <p className="mt-2 text-sm font-semibold">{l.promo.months === l.n ? t('pd.promoDurAll') : `${t('pd.promoDurV', [l.promo.months])}, ${t('pd.afterPromo').toLowerCase()}: ${money(l.promo.after)}${t('per')}`}</p>
                </>
              ) : <p className="mt-3 text-sm text-lg-muted">{t('pd.noPromo')}</p>}

              <fieldset className="mt-5"><legend className="label">{t('sh.term')}</legend>
                <div className="flex flex-wrap gap-2">{years.map((yy) => <button key={yy} type="button" className="chip" aria-pressed={y === yy} onClick={() => pickY(yy)}>{t('yr', [yy])}</button>)}</div>
              </fieldset>
              <fieldset className="mt-4"><legend className="label">{t('sh.svc')}</legend>
                <div className="grid gap-2">
                  {svcs.map(({ s, i }) => { const li = line(p, i, y); return (
                    <label key={i} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-sm transition ${i === si ? 'border-brand ring-2 ring-brand/20' : 'border-lg-line hover:border-lg-ink'}`}>
                      <span className="flex items-center gap-3"><input type="radio" name="svc" checked={i === si} onChange={() => setSi(i)} className="h-4 w-4 accent-brand" />{t(s.n)}</span>
                      <b className="whitespace-nowrap text-base">{money(li.promo ? li.promo.now : li.o)}</b>
                    </label>
                  ); })}
                </div>
              </fieldset>
              {p.colours.length > 1 && (
                <fieldset className="mt-4"><legend className="label">{t('pd.colours')}</legend>
                  <div className="flex flex-wrap gap-2">{p.colours.map(([n], k) => <button key={n} type="button" className="chip" aria-pressed={ci === k} onClick={() => setCi(k)}>{colour(n)}</button>)}</div>
                </fieldset>
              )}

              <dl className="mt-5 rounded-xl bg-white px-4">
                {row(t('pd.normalPay'), `${money(l.o)}${t('per')}`)}
                {l.promo && row(t('pd.promoPay'), `${money(l.promo.now)}${t('per')}`)}
                {l.promo && row(t('pd.promoDur'), l.promo.months === l.n ? t('pd.promoDurAll') : t('pd.promoDurV', [l.promo.months]))}
                {l.promo && l.promo.months !== l.n && row(t('pd.afterPromo'), `${money(l.promo.after)}${t('per')}`)}
                {pr && (pr.start || pr.end) && row(t('nav.promos'), t('pd.promoWindow', [pr.start ? dateOf(pr.start, lang) : '', pr.end ? dateOf(pr.end, lang) : '']))}
                {row(t('pd.tenure'), t('yr', [y]))}
                {row(t('sh.total', [y]), money(l.promo ? l.promo.total : l.normal))}
                {l.promo && row(t('sh.save'), <span className="text-lg-save">{money(l.normal - l.promo.total)}</span>)}
                {l.combo && row(t('sh.combo'), `${money(l.combo.now)}${t('per')}`)}
                {row(t('pd.warranty'), t('pd.warrantyV'))}
                {row(t('pd.service'), t(p.s[si].n))}
                {row(t('pd.delivery'), t('pd.deliveryV'))}
                {row(t('pd.avail'), t('pd.availV'))}
              </dl>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa sm:col-span-2 !min-h-[56px] text-base"><WaIcon className="h-6 w-6" />{t('pd.enq')}</a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-red">{t('pd.subNow')}</a>
                <button type="button" onClick={() => cmp.toggle(p.id)} aria-pressed={inCmp} className={`btn ${inCmp ? 'btn-dark' : 'btn-ghost'}`}><Scale className="h-4 w-4" aria-hidden="true" />{inCmp ? t('pd.rmCmp') : t('pd.addCmp')}</button>
                <button type="button" onClick={() => (same ? combo.remove(p.id) : combo.set(p.id, si, y))} aria-pressed={!!same} className={`btn sm:col-span-2 ${same ? 'btn-dark' : 'btn-ghost'}`}>{same ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}{same ? t('sh.in') : inCombo ? t('sh.upd') : t('sh.add')}</button>
                {inCombo && <div className="flex justify-center sm:col-span-2"><Qty id={p.id} name={p.name} /></div>}
                {inCombo && <Link to="/combo" className="btn btn-red sm:col-span-2">{t('tray.title')}</Link>}
              </div>
              <p className="mt-3 text-xs text-lg-muted">{t('ben.note')}</p>
            </section>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <section aria-labelledby="spec-h">
            <h2 id="spec-h" className="text-2xl font-extrabold">{t('pd.specs')}</h2>
            {p.sz.length ? (
              <dl className="mt-4 grid gap-2 sm:grid-cols-2">{p.sz.map(([k, v]) => <div key={k} className="rounded-xl bg-lg-grey px-4 py-3"><dt className="text-xs text-lg-muted">{t('sz.' + k)}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>)}</dl>
            ) : <p className="mt-4 text-lg-muted">{t('sh.none')}</p>}
            <p className="mt-4 text-sm"><a className="inline-flex items-center gap-1.5 font-semibold text-brand underline" href={p.url} target="_blank" rel="noopener noreferrer">{t('pd.lg')}<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a></p>
            {p.colours.length > 0 && (
              <div className="mt-6"><h3 className="font-bold">{t('pd.colours')}</h3><ul className="mt-2 grid gap-1 text-[15px] text-lg-muted">{p.colours.map(([n, m]) => <li key={m}><span className="font-semibold text-lg-ink">{colour(n)}</span>: {m}</li>)}</ul></div>
            )}
          </section>
          <section aria-labelledby="usp-h">
            <h2 id="usp-h" className="text-2xl font-extrabold">{t('pd.features')}</h2>
            {p.u.length ? <ul className="mt-4 grid gap-3">{p.u.map((u) => <li key={u} className="flex gap-3"><span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full bg-lg-save-soft text-lg-save"><Check className="h-4 w-4" aria-hidden="true" /></span><span>{t('u.' + u)}</span></li>)}</ul> : <p className="mt-4 text-lg-muted">{t('sh.none')}</p>}
          </section>
        </div>

        <section className="mt-14 rounded-2xl bg-lg-ink p-6 text-white sm:p-10" aria-labelledby="val-h">
          <h2 id="val-h" className="text-2xl font-extrabold">{t('pd.value.h')}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[['pd.v1', Check], ['pd.v2', Check], ['pd.v3', Truck], ['pd.v4', Wrench], ['pd.v5', ShieldCheck]].map(([k, Icon]) => <li key={k} className="flex gap-3 text-[15px] text-white/90"><Icon className="mt-0.5 h-5 w-5 flex-none text-lg-bright" aria-hidden="true" />{t(k)}</li>)}
          </ul>
        </section>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1fr]"><EnquiryForm initialProduct={`${p.name} (${model})`} />
          <div className="rounded-2xl bg-lg-grey p-6 sm:p-8"><h2 className="text-2xl font-extrabold">{t('mg.h')}</h2><p className="mt-2 font-bold text-brand">{STORE.manager}</p><p className="mt-3 text-lg-muted">{t('mg.p')}</p><a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-6"><WaIcon />{STORE.whatsappDisplay}</a></div>
        </div>

        {related.length > 0 && (
          <section className="mt-16" aria-labelledby="rel-h"><h2 id="rel-h" className="text-2xl font-extrabold">{t('pd.related')}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{related.map((x) => <li key={x.id}><ProductCard p={x} /></li>)}</ul>
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-lg-line bg-white p-3 shadow-[0_-8px_30px_rgba(0,0,0,.08)] pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="min-w-0 flex-1"><p className="truncate text-xs text-lg-muted">{p.name}</p><p className="text-xl font-extrabold leading-tight"><span className={l.promo ? 'text-brand' : ''}>{money(price)}</span><span className="text-xs font-medium text-lg-muted">{t('per')}</span></p></div>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa flex-none"><WaIcon />{t('wa')}</a>
      </div>
    </div>
  );
}
