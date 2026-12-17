import Seo from '../components/Seo.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Reveal } from '../components/ui.jsx';
import { useLang } from '../context/Lang.jsx';
import { activePromos } from '../data/promotions.js';
import { P } from '../data/products.js';
import { lowest } from '../lib/calc.js';
import { Link } from 'react-router-dom';

export default function Promotions() {
  const { t } = useLang();
  const promos = activePromos();
  const withPromo = P.filter((p) => lowest(p).l.promo).sort((a, b) => lowest(a).price - lowest(b).price).slice(0, 8);
  return (
    <div className="wrap py-10 sm:py-14">
      <Seo title={`${t('pr.h')} | LG Subscribe`} description={t('pr.p')} path="/promotions" />
      <span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
      <h1 className="text-3xl font-extrabold sm:text-5xl">{t('pr.h')}</h1>
      <p className="mt-3 max-w-2xl text-lg text-lg-muted">{t('pr.p')}</p>

      {promos.length === 0 ? (
        <p className="mt-10 rounded-2xl bg-lg-grey p-8 text-lg-muted">{t('pr.none')}</p>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2">{promos.map((p, i) => <Reveal key={p.id} delay={(i % 2) * 0.08}><PromoBanner promo={p} /></Reveal>)}</div>
      )}

      {withPromo.length > 0 && (
        <section className="mt-16" aria-labelledby="pp-h">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 id="pp-h" className="h2">{t('pr.products')}</h2><Link to="/products?promo=1" className="btn btn-ghost btn-sm">{t('feat.all')}</Link></div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{withPromo.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}</ul>
        </section>
      )}
    </div>
  );
}
