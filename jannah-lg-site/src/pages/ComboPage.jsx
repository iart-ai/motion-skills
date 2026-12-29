import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, X } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import { WaIcon, Img, Placeholder } from '../components/ui.jsx';
import Qty from '../components/Qty.jsx';
import { useLang } from '../context/Lang.jsx';
import { useCombo } from '../context/Combo.jsx';
import { STORE } from '../data/store.js';
import { calcCombo, saving, monthly, comboMessage } from '../lib/combo.js';
import { money, modelOf, promoDuration } from '../lib/format.js';
import { waUrl } from '../lib/whatsapp.js';

// Poster ringkas: semua produk pilihan, harga kombo, jumlah jimat dan butang hantar ke WhatsApp.
export default function ComboPage() {
  const { t, lang } = useLang();
  const cb = useCombo();
  const c = useMemo(() => (cb.items.length ? calcCombo(cb.items) : null), [cb.items]);
  const [pick, setPick] = useState(null);
  const mode = c && (pick && c.opts[pick] ? pick : c.best);

  if (!c) return (
    <div className="wrap py-16 text-center">
      <Seo title={`${t('cbp.h')} | LG Subscribe`} description={t('meta.desc')} path="/combo" />
      <h1 className="text-3xl font-extrabold">{t('cbp.empty.h')}</h1>
      <p className="mx-auto mt-3 max-w-md text-lg-muted">{t('cb.empty')}</p>
      <Link to="/products" className="btn btn-red mt-6">{t('cb.pick')}</Link>
    </div>
  );

  const o = c.opts[mode], s = saving(c, mode);
  const avail = ['combo', 'q1', 'plain'].filter((m) => c.opts[m]);
  const wa = waUrl(comboMessage(c, mode, lang));
  // "Selepas promo" hanya jelas bila semua promo tamat pada bulan yang sama.
  const pm = mode === 'q1' ? c.rows.filter((r) => r.l.promo && r.l.promo.months !== r.l.n).map((r) => r.l.promo.months) : [];
  const after = pm.length && new Set(pm).size === 1 && c.rows.every((r) => !r.l.promo || r.l.promo.months === pm[0]) ? c.rows.reduce((a, r) => a + (r.l.promo ? r.l.promo.after : r.l.o) * r.qty, 0) : null;

  return (
    <div className="wrap max-w-3xl py-8 sm:py-12">
      <Seo title={`${t('cbp.h')} | LG Subscribe`} description={t('meta.desc')} path="/combo" />
      <h1 className="sr-only">{t('cbp.h')}</h1>

      <section className="overflow-hidden rounded-3xl border border-lg-line bg-white shadow-xl" aria-label={t('cbp.h')}>
        <header className="flex items-center gap-4 bg-gradient-to-br from-lg-deep to-brand p-5 text-white sm:p-7">
          <img src="/img/jannah.jpg" alt="" width="64" height="64" className="h-14 w-14 flex-none rounded-full border-2 border-white/80 object-cover object-top sm:h-16 sm:w-16" />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-white/80">{STORE.name}</p>
            <p className="mt-0.5 text-xl font-extrabold leading-tight sm:text-2xl">{t('cbp.tag')}</p>
          </div>
        </header>

        <ul className="divide-y divide-lg-line">
          {c.rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:gap-4 sm:px-7">
              <Link to={`/product/${r.id}`} className="grid h-16 w-16 flex-none place-items-center rounded-xl bg-lg-grey p-1.5 sm:h-20 sm:w-20" aria-label={r.p.name}>
                {r.p.thumb ? <Img src={r.p.thumb} alt="" width="80" height="80" className="h-full w-full object-contain" /> : <Placeholder label={r.p.name} className="h-full w-full" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/product/${r.id}`} className="block font-bold leading-snug hover:text-brand">{r.p.name}</Link>
                <p className="mt-0.5 text-xs text-lg-muted">{modelOf(r.p)} · {t('yr', [r.y])} · {t(r.p.s[r.si].n)}</p>
                <p className="mt-1.5"><b className="text-lg font-extrabold">{money(monthly(r.l, mode))}</b><span className="text-xs text-lg-muted">{t('per')}</span>{mode === 'q1' && r.l.promo && r.l.promo.months !== r.l.n && <span className="ml-2 text-xs text-lg-muted">{promoDuration(r.l, t)}</span>}{r.qty > 1 && <span className="block text-sm font-semibold">× {r.qty} = {money(monthly(r.l, mode) * r.qty)}{t('per')}</span>}</p>
              </div>
              <div className="order-last flex w-full justify-end sm:order-none sm:w-auto"><Qty id={r.id} name={r.p.name} /></div>
              <button type="button" onClick={() => cb.remove(r.id)} aria-label={`${t('rm.aria', [r.p.name])}`} className="grid h-9 w-9 flex-none place-items-center rounded-full text-lg-muted hover:bg-lg-grey"><X className="h-4 w-4" aria-hidden="true" /></button>
            </li>
          ))}
        </ul>

        <div className="bg-lg-ink p-5 text-white sm:p-7">
          <p className="text-sm font-semibold text-white/70">{t('cbp.monthly')} · {t('cbp.o.' + mode)}</p>
          <p className="mt-1"><b className="text-5xl font-extrabold leading-none sm:text-6xl">{money(o.now)}</b><span className="ml-1 text-white/70">{t('per')}</span></p>
          {after != null && after !== o.now && <p className="mt-2 text-sm text-white/70">{t('cb.after', [money(after)])}</p>}
          {s.total > 0 ? (
            <div className="mt-5 rounded-2xl bg-lg-save p-4">
              <p className="text-sm font-bold">{t('cbp.save')}</p>
              <p className="mt-0.5"><b className="text-3xl font-extrabold leading-tight sm:text-4xl">{money(s.total)}</b> <span className="text-sm font-semibold">{t('cbp.over')}</span></p>
              <p className="mt-1 text-sm font-semibold">{s.month > 0 && `${t('cbp.saveM', [money(s.month)])} · `}{t('cbp.vs', [money(c.normal.now)])}</p>
            </div>
          ) : c.units < 2 && <p className="mt-4 rounded-xl bg-white/10 p-3 text-sm">{t('cb.comboNeedP')}</p>}
        </div>
      </section>

      {avail.length > 1 && (
        <fieldset className="mt-6">
          <legend className="label">{t('cbp.opt')}</legend>
          <div className="grid gap-2">
            {avail.map((m) => { const sv = saving(c, m); return (
              <label key={m} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-sm transition ${m === mode ? 'border-brand ring-2 ring-brand/20' : 'border-lg-line hover:border-lg-ink'}`}>
                <span className="flex min-w-0 items-center gap-3"><input type="radio" name="opt" checked={m === mode} onChange={() => setPick(m)} className="h-4 w-4 flex-none accent-brand" /><span>{t('cbp.o.' + m)}{m === c.best && <b className="ml-2 rounded-full bg-lg-save-soft px-2 py-0.5 text-xs text-lg-save">{t('cb.best')}</b>}</span></span>
                <span className="flex-none text-right"><b className="block text-base">{money(c.opts[m].now)}{t('per')}</b>{sv.total > 0 && <span className="text-xs text-lg-save">−{money(sv.total)}</span>}</span>
              </label>
            ); })}
          </div>
        </fieldset>
      )}

      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-6 w-full !min-h-[58px] text-base"><WaIcon className="h-6 w-6" />{t('cb.send')}</a>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/products" className="btn btn-ghost btn-sm"><Plus className="h-4 w-4" aria-hidden="true" />{t('cb.more')}</Link>
        <button type="button" onClick={cb.clear} className="inline-flex items-center gap-1.5 text-sm font-semibold text-lg-muted underline"><Trash2 className="h-4 w-4" aria-hidden="true" />{t('cmp.clear')}</button>
      </div>
      <p className="mt-4 text-xs text-lg-muted">{t('cbp.est')}</p>
    </div>
  );
}
