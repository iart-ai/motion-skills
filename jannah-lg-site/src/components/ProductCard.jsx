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
  const badge = 'rounded px-2 py-1 text-[11px] font-semibold leading-4';

  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,.04)] transition-shadow hover:shadow-xl sm:p-5">
      <div className="flex flex-wrap gap-1.5">
        <span className={`${badge} bg-grad text-white`}>Subscription</span>
        {s.promo && <span className={`${badge} hidden bg-lg-pink text-lg-deep sm:inline`}>Promo LG Subscribe</span>}
        {p.isNew && <span className={`${badge} bg-lg-ink text-white`}>{t('pc.new')}</span>}
      </div>
      <h3 className="mt-2 line-clamp-3 text-[15px] leading-snug text-[#333] sm:line-clamp-2 sm:text-lg"><Link to={`/product/${p.id}`} className="hover:text-brand">{p.name}</Link></h3>
      <p className="mt-1 break-all text-xs text-lg-muted">{modelOf(p)}</p>
      <Link to={`/product/${p.id}`} className="my-2 block aspect-square p-3" tabIndex={-1} aria-hidden="true">
        {p.thumb ? <Img src={p.thumb} alt="" width="350" height="350" className="h-full w-full object-contain" /> : <Placeholder label={p.name} className="h-full w-full" />}
      </Link>
      <p className="text-xs text-lg-muted">{t('cat.' + p.cat)}</p>
      {size && <p className="mt-1.5 self-start rounded-full bg-lg-ink px-2.5 py-1 text-[11px] font-semibold leading-4 text-white">{size}</p>}
      {p.u.length > 0 && (
        <ul className="mt-2 hidden gap-1 text-[13px] leading-snug text-[#333] sm:grid">
          {p.u.slice(0, 3).map((u) => <li key={u} className="flex gap-2"><i className="mt-[6px] h-1.5 w-1.5 flex-none bg-brand" aria-hidden="true" /><span>{t('u.' + u)}</span></li>)}
        </ul>
      )}
      <div className="mt-auto pt-3">
        {s.promo && <p className="text-[13px] font-bold text-brand">{s.promo.kind.t === 'pct' ? '88% OFF' : t('tag.off', [s.promo.kind.rm])}<span className="hidden sm:inline"> · Promo LG Subscribe</span></p>}
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[13px] font-semibold text-brand">{t('from')}</span>
          <b className="text-2xl font-bold">{money(s.price)}</b>
          {s.promo && <s className="text-sm text-lg-muted"><span className="sr-only">{t('pc.normal')} </span>{money(s.normal)}</s>}
        </p>
        <p className="text-xs text-lg-muted">{s.promo ? `${t('per')} · ${promoDuration(s.l, t)}` : t('note.plain', [s.y])}</p>
        <button type="button" onClick={() => (inCombo ? combo.remove(p.id) : combo.set(p.id, s.si, s.y))} aria-pressed={inCombo} aria-label={t(inCombo ? 'rm.aria' : 'add.aria', [p.name])} className={`mt-3 inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-brand px-2 text-center text-xs font-semibold leading-tight sm:w-auto sm:px-3 sm:text-[13px] ${inCombo ? 'bg-brand text-white' : 'text-brand hover:bg-lg-pink'}`}>{inCombo ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}{inCombo ? t('sh.in') : t('sh.add')}</button>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link to={`/product/${p.id}`} aria-label={`${t('pc.view')}: ${p.name}`} className="mr-auto py-2 text-sm hover:text-brand">{t('pc.view')} ›</Link>
          <button type="button" onClick={onCompare} aria-pressed={inCmp} aria-label={`${inCmp ? t('pd.rmCmp') : t('pd.addCmp')}: ${p.name}`} className={`btn btn-sm !px-2.5 ${inCmp ? 'btn-dark' : 'btn-ghost'}`}><Scale className="h-4 w-4" aria-hidden="true" /></button>
          <a href={waUrl(msg)} target="_blank" rel="noopener noreferrer" aria-label={`${t('pc.enq')}: ${p.name}`} className="btn btn-red btn-sm w-full sm:w-auto"><WaIcon className="h-4 w-4" />{t('kd.sub')}</a>
        </div>
      </div>
    </article>
  );
}
