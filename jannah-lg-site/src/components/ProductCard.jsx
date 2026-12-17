import { Link } from 'react-router-dom';
import { Scale, Check, Plus } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { useCompare } from '../context/Compare.jsx';
import { useCombo } from '../context/Combo.jsx';
import { summary, sizeLine, modelOf, money, promoDuration, priceLine, planEn } from '../lib/format.js';
import { waUrl, productMessage } from '../lib/whatsapp.js';
import { Img, Placeholder, WaIcon } from './ui.jsx';

export default function ProductCard({ p }) {
  const { t, lang } = useLang();
  const cmp = useCompare();
  const combo = useCombo();
  const s = summary(p);
  const size = sizeLine(p);
  const inCmp = cmp.has(p.id);
  const inCombo = !!combo.get(p.id);
  const onCompare = () => { cmp.toggle(p.id); };
  const msg = productMessage({ product: p.name, model: modelOf(p), planText: planEn(p, s.si, s.y), priceLine: priceLine(s.l), lang });
  const tag = s.promo ? (s.promo.kind.t === 'pct' ? '88% OFF' : t('tag.off', [s.promo.kind.rm])) : null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-lg-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
        {tag && <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">{tag}</span>}
        {p.isNew && <span className="rounded-full bg-lg-ink px-2.5 py-1 text-[11px] font-bold text-white">{t('pc.new')}</span>}
      </div>
      <Link to={`/product/${p.id}`} className="block bg-white" aria-label={p.name}>
        <div className="aspect-square overflow-hidden p-6">
          {p.thumb ? <Img src={p.thumb} alt={p.name} width="350" height="350" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" /> : <Placeholder label={p.name} className="h-full w-full" />}
        </div>
      </Link>
      <div className="flex flex-1 flex-col border-t border-lg-line p-4">
        <p className="text-xs font-semibold text-lg-muted">{t('pd.model')}: {modelOf(p)}</p>
        <h3 className="mt-1 text-[15px] font-bold leading-snug"><Link to={`/product/${p.id}`} className="hover:text-brand">{p.name}</Link></h3>
        {size && <p className="mt-1 text-sm font-semibold text-lg-muted">{size}</p>}
        {p.u.length > 0 && (
          <ul className="mt-3 hidden gap-1 text-[13px] text-lg-muted sm:grid">
            {p.u.slice(0, 2).map((u) => <li key={u} className="flex gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 flex-none text-lg-save" aria-hidden="true" /><span>{t('u.' + u)}</span></li>)}
          </ul>
        )}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-1">
            {s.price !== s.normal || !s.promo ? <span className="text-xs text-lg-muted">{t('from')}</span> : null}
            <b className={`text-[28px] font-extrabold leading-none ${s.promo ? 'text-brand' : ''}`}>{money(s.price)}</b>
            <span className="text-xs text-lg-muted">{t('per')}</span>
          </div>
          {s.promo ? (
            <>
              <p className="mt-1 text-xs text-lg-muted"><s>{t('pc.normal')} {money(s.normal)}</s> · {promoDuration(s.l, t)}</p>
              <div className={`bar mt-2 ${s.promo.months === s.l.n ? 'flat' : ''}`} aria-hidden="true"><i style={{ width: `${Math.max(3, (s.promo.months / s.l.n) * 100)}%` }} /></div>
            </>
          ) : <p className="mt-1 text-xs text-lg-muted">{t('note.plain', [s.y])}</p>}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto]">
            <Link to={`/product/${p.id}`} className="btn btn-dark btn-sm col-span-2 sm:col-span-1">{t('pc.view')}</Link>
            <a href={waUrl(msg)} target="_blank" rel="noopener noreferrer" aria-label={`${t('pc.enq')}: ${p.name}`} className="btn btn-wa btn-sm !px-3"><WaIcon className="h-[18px] w-[18px]" /></a>
            <button type="button" onClick={onCompare} aria-pressed={inCmp} aria-label={`${inCmp ? t('pd.rmCmp') : t('pd.addCmp')}: ${p.name}`} className={`btn btn-sm !px-3 ${inCmp ? 'btn-red' : 'btn-ghost'}`}><Scale className="h-[18px] w-[18px]" aria-hidden="true" /></button>
            <button type="button" onClick={() => (inCombo ? combo.remove(p.id) : combo.set(p.id, s.si, s.y))} aria-pressed={inCombo} aria-label={t(inCombo ? 'rm.aria' : 'add.aria', [p.name])} className={`btn btn-sm col-span-2 sm:col-span-3 ${inCombo ? 'btn-dark' : 'btn-ghost'}`}>{inCombo ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}{inCombo ? t('sh.in') : t('sh.add')}</button>
          </div>
        </div>
      </div>
    </article>
  );
}
