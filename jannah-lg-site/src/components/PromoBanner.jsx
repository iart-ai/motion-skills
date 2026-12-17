import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { P } from '../data/products.js';

const fmt = (iso, lang) => new Date(iso + 'T00:00:00').toLocaleDateString({ ms: 'ms-MY', en: 'en-GB', zh: 'zh-CN', ta: 'ta-IN' }[lang], { day: 'numeric', month: 'short', year: 'numeric' });

// Banner promosi boleh guna semula. Kandungan dari src/data/promotions.js.
export default function PromoBanner({ promo, compact = false }) {
  const { t, pick, lang } = useLang();
  const when = promo.start && promo.end ? t('pr.valid', [fmt(promo.start, lang), fmt(promo.end, lang)]) : promo.end ? t('pr.until', [fmt(promo.end, lang)]) : t('pr.ongoing');
  const n = promo.kind === 'monthly' ? P.filter((p) => p.promo === promo.id && p.q.some(Boolean)).length : promo.kind === 'combo' ? P.filter((p) => p.s.some((s) => s.c)).length : 0;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-lg-ink text-white">
      <div className="relative bg-gradient-to-br from-brand to-lg-deep p-6">
        <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-extrabold text-brand">{promo.badge}</span>
        <h3 className={`mt-4 font-extrabold leading-tight ${compact ? 'text-xl' : 'text-2xl'}`}>{pick(promo.title)}</h3>
        <p className="mt-3 flex items-center gap-2 text-sm text-white/85"><CalendarClock className="h-4 w-4 flex-none" aria-hidden="true" />{when}</p>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[15px] leading-relaxed text-white/85">{pick(promo.body)}</p>
        {!compact && (
          <details className="mt-4 text-sm text-white/70">
            <summary className="cursor-pointer font-semibold text-white">{t('pr.terms')}</summary>
            <p className="mt-2">{pick(promo.terms)}</p>
          </details>
        )}
        {n > 0 && <Link to={promo.kind === 'combo' ? '/products' : '/products?promo=1'} className="btn btn-light btn-sm mt-5 self-start">{t('pr.calc')} · {t('pr.count', [n])}</Link>}
      </div>
    </article>
  );
}
