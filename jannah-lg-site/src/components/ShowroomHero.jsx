import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { STORE } from '../data/store.js';
import { CATS, P } from '../data/products.js';
import { lowest } from '../lib/calc.js';
import { promoById, isActive } from '../data/promotions.js';
import { money } from '../lib/format.js';
import { waUrl, generalMessage } from '../lib/whatsapp.js';
import { WaIcon } from './ui.jsx';

// Hero showroom: gambar penuh dengan kad kaca di kiri. Semua angka dikira dari data produk.
export default function ShowroomHero() {
  const { t, lang } = useLang();
  const q1 = promoById('q1');
  const stats = [
    [t('kd.s1'), P.length],
    [t('kd.s2'), CATS.length],
    [t('kd.s3'), money(Math.min(...P.map((p) => lowest(p).price)))],
    ...(isActive(q1) ? [[t('kd.s4'), q1.badge.split(' ')[0]]] : []),
  ];
  return (
    <section className="relative isolate bg-lg-ink text-white" aria-labelledby="hero-h">
      <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:w-[66%]">
        <img src="/img/brand/showroom-hero.jpg" alt="" width="826" height="630" fetchpriority="high" className="aspect-[4/3] w-full object-cover object-[50%_35%] lg:aspect-auto lg:h-full" />
        <div className="absolute inset-y-0 left-0 hidden w-48 bg-gradient-to-r from-lg-ink to-transparent lg:block" />
      </div>
      <div className="wrap py-4 lg:flex lg:min-h-[640px] lg:items-center lg:py-8">
        <div className="max-w-[580px] rounded-2xl border border-white/15 bg-black/70 p-5 backdrop-blur-md sm:p-8">
          <span className="kick">{t('kd.kick')}</span>
          <h1 id="hero-h">
            <span className="mt-3 block text-lg font-bold tracking-wide">{t('kd.welcome')}</span>
            <span className="mt-1 block text-[clamp(1.8rem,3.6vw,3rem)] font-bold leading-[1.1] text-lg-bright">{t('kd.h')}</span>
          </h1>
          <p className="mt-3 text-[15px] text-white/85">{t('kd.p')}</p>
          <Link to="/products" className="btn btn-red mt-5 w-full">{t('kd.all')}</Link>
          <p className="mt-4 flex gap-2 text-sm text-white/85"><MapPin className="mt-0.5 h-4 w-4 flex-none text-lg-bright" aria-hidden="true" /><span>{STORE.branch.addressLines.join(' ')}</span></p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={waUrl(generalMessage(lang))} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><WaIcon />{t('kd.visit')}</a>
            <a href={STORE.branch.mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline-light">{t('kd.maps')} ↗</a>
          </div>
          <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-4">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse"><dt className="text-xs text-white/65">{label}</dt><dd className="text-2xl font-bold">{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
