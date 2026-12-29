import { Link } from 'react-router-dom';
import { useLang } from '../context/Lang.jsx';
import { STORE } from '../data/store.js';
import { CATS } from '../data/products.js';

export default function Footer() {
  const { t } = useLang();
  const col = (title, links) => (
    <div>
      <h3 className="text-sm font-bold">{title}</h3>
      <ul className="mt-3 grid gap-2 text-sm text-lg-muted">{links.map(([to, k]) => <li key={to}><Link className="hover:text-brand" to={to}>{t(k)}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="border-t border-lg-line bg-white pb-24 pt-12 lg:pb-14">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5"><strong className="text-base">{STORE.name}</strong></div>
          <p className="mt-4 max-w-sm text-sm text-lg-muted">{t('ft.tag', [STORE.manager])}</p>
          <p className="mt-3 text-sm text-lg-muted">{STORE.whatsappDisplay} · {STORE.branch.street}</p>
        </div>
        {col(t('nav.cats'), CATS.map((c) => [`/products?cat=${c}`, 'cat.' + c]))}
        {col(t('nav.products'), [['/products', 'nav.products'], ['/categories', 'nav.cats'], ['/promotions', 'nav.promos'], ['/compare', 'nav.compare']])}
        {col('LG Subscribe', [['/about', 'nav.about'], ['/faq', 'nav.faq'], ['/contact', 'nav.contact'], ['/terms', 'nav.terms'], ['/privacy', 'nav.privacy']])}
      </div>
      <div className="wrap mt-10 border-t border-lg-line pt-6 text-xs leading-relaxed text-lg-muted">
        <p>{t('ft.disc')}</p>
        <p className="mt-2">{t('tr.credit')}</p>
      </div>
    </footer>
  );
}
