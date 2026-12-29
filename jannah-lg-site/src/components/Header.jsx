import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Scale, Calculator } from 'lucide-react';
import { useCombo } from '../context/Combo.jsx';
import { useLang } from '../context/Lang.jsx';
import { useCompare } from '../context/Compare.jsx';
import { STORE } from '../data/store.js';
import { waUrl, generalMessage } from '../lib/whatsapp.js';
import LangSwitch from './LangSwitch.jsx';
import TopBar from './TopBar.jsx';
import { CATS } from '../data/products.js';
import { WaIcon } from './ui.jsx';

const LINKS = [['/', 'nav.home'], ['/products', 'nav.products'], ['/promotions', 'nav.promos'], ['/about', 'nav.about'], ['/contact', 'nav.contact']];

export default function Header() {
  const { t, lang } = useLang();
  const { ids } = useCompare();
  const combo = useCombo();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  const wa = waUrl(generalMessage(lang));
  const cur = loc.pathname.startsWith('/category/') ? loc.pathname.split('/')[2] : loc.pathname === '/products' ? new URLSearchParams(loc.search).get('cat') || '' : null;
  const link = ({ isActive }) => `border-b-2 px-3 py-2 text-[15px] font-semibold ${isActive ? 'border-lg-ink' : 'border-transparent hover:border-lg-ink'}`;

  return (
    <>
    <TopBar />
    <header className="sticky top-0 z-40 border-b border-lg-line bg-white">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label={STORE.name}>
          <span className="kick flex-none !py-2 !text-xs !font-bold">LG Subscribe</span>
          <span className="hidden min-w-0 leading-tight sm:block">
            <strong className="block truncate text-[15px] font-semibold">{STORE.manager}</strong>
            <small className="block truncate text-xs text-lg-muted">{t('role')}</small>
          </span>
        </Link>

        <nav className="hidden items-center lg:flex" aria-label="Main">
          {LINKS.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'} className={link}>{t(k)}</NavLink>)}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block"><LangSwitch /></div>
          <Link to="/combo" aria-label={t('nav.combo')} className="relative grid h-10 w-10 place-items-center rounded-full border border-lg-line hover:border-lg-ink">
            <Calculator className="h-[18px] w-[18px]" aria-hidden="true" />
            {combo.items.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">{combo.items.length}</span>}
          </Link>
          <Link to="/compare" aria-label={t('nav.compare')} className="relative grid h-10 w-10 place-items-center rounded-full border border-lg-line hover:border-lg-ink">
            <Scale className="h-[18px] w-[18px]" aria-hidden="true" />
            {ids.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">{ids.length}</span>}
          </Link>
          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={t('wa.float')} className="hidden h-10 w-10 place-items-center rounded-full bg-[#128C4A] text-white hover:bg-[#0E7A40] md:grid"><WaIcon className="h-5 w-5" /></a>
          <button type="button" onClick={() => setOpen(true)} aria-label={t('nav.menu')} aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-full border border-lg-line lg:hidden">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav aria-label={t('nav.cats')} className="border-t border-lg-line">
        <ul className="wrap flex h-11 items-center gap-5 overflow-x-auto whitespace-nowrap text-sm [scrollbar-width:none]">
          {['', ...CATS].map((c) => (
            <li key={c} className="h-full">
              <Link to={c ? `/products?cat=${c}` : '/products'} aria-current={cur === c ? 'page' : undefined} className={`flex h-full items-center border-b-2 ${cur === c ? 'border-brand font-semibold' : 'border-transparent hover:border-brand'}`}>{t(c ? 'cat.' + c : 'cat.all')}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.button type="button" aria-label={t('nav.close')} className="fixed inset-0 z-50 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label={t('nav.menu')} className="fixed inset-y-0 right-0 z-50 flex w-[min(86vw,360px)] flex-col bg-white p-5 shadow-2xl lg:hidden"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.28 }}>
              <div className="flex items-center justify-between">
                <LangSwitch />
                <button type="button" onClick={() => setOpen(false)} aria-label={t('nav.close')} className="grid h-10 w-10 place-items-center rounded-full border border-lg-line"><X className="h-5 w-5" aria-hidden="true" /></button>
              </div>
              <nav className="mt-6 grid gap-1 overflow-y-auto" aria-label="Mobile">
                {[...LINKS, ['/combo', 'nav.combo'], ['/compare', 'nav.compare'], ['/faq', 'nav.faq']].map(([to, k]) => (
                  <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-xl px-3 py-3.5 text-lg font-bold ${isActive ? 'bg-lg-grey text-brand' : ''}`}>{t(k)}</NavLink>
                ))}
              </nav>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-auto"><WaIcon />{t('up.c3')}</a>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
