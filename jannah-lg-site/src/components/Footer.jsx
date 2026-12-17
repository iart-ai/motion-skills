import { Link } from 'react-router-dom';
import { useLang } from '../context/Lang.jsx';
import { STORE } from '../data/store.js';

export default function Footer() {
  const { t } = useLang();
  const col = (title, links) => (
    <div>
      <h3 className="text-sm font-bold text-white">{title}</h3>
      <ul className="mt-3 grid gap-2 text-sm text-white/70">{links.map(([to, k]) => <li key={to}><Link className="hover:text-white" to={to}>{t(k)}</Link></li>)}</ul>
    </div>
  );
  return (
    <footer className="mt-20 bg-lg-ink pb-24 pt-14 text-white lg:pb-14">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[15px] font-extrabold">LG</span><strong className="text-lg">{STORE.name}</strong></div>
          <p className="mt-4 max-w-sm text-sm text-white/70">{t('ft.tag', [STORE.manager])}</p>
          <p className="mt-3 text-sm text-white/70">{STORE.whatsappDisplay} · {STORE.branch.street}</p>
        </div>
        {col(t('nav.products'), [['/products', 'nav.products'], ['/categories', 'nav.cats'], ['/promotions', 'nav.promos'], ['/compare', 'nav.compare']])}
        {col('LG Subscribe', [['/about', 'nav.about'], ['/faq', 'nav.faq'], ['/contact', 'nav.contact']])}
        {col('Legal', [['/terms', 'nav.terms'], ['/privacy', 'nav.privacy']])}
      </div>
      <div className="wrap mt-10 border-t border-white/15 pt-6 text-xs leading-relaxed text-white/60">
        <p>{t('ft.disc')}</p>
        <p className="mt-2">{t('tr.credit')}</p>
      </div>
    </footer>
  );
}
