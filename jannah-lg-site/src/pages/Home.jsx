import { Link } from 'react-router-dom';
import { ArrowRight, BadgePercent, Wallet, Truck, Wrench, ShieldCheck, CalendarRange } from 'lucide-react';

const ICONS = { BadgePercent, Wallet, Truck, Wrench, ShieldCheck, CalendarRange };
import Seo from '../components/Seo.jsx';
import FlyerStrip from '../components/FlyerStrip.jsx';
import ShowroomHero from '../components/ShowroomHero.jsx';
import CategoryIcons from '../components/CategoryIcons.jsx';
import Intro from '../components/Intro.jsx';
import TrustSection from '../components/TrustSection.jsx';
import ProductCard from '../components/ProductCard.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import { Reveal, Img, WaIcon } from '../components/ui.jsx';
import { useLang } from '../context/Lang.jsx';
import { byId, FEATURED } from '../data/products.js';
import { BENEFITS } from '../data/benefits.js';
import { activePromos, promoById, isActive } from '../data/promotions.js';
import { STORE } from '../data/store.js';
import { waUrl, generalMessage } from '../lib/whatsapp.js';

export default function Home() {
  const { t, lang } = useLang();
  const promos = activePromos().filter((p) => p.kind !== 'info').concat(activePromos().filter((p) => p.kind === 'info')).slice(0, 3);
  const benefits = BENEFITS.filter((b) => b.enabled && (!b.promo || isActive(promoById(b.promo))));
  const featured = FEATURED.map((id) => byId[id]);
  const wa = waUrl(generalMessage(lang));
  const steps = ['st1', 'st2', 'st3'];

  return (
    <>
      <Seo title="LG Subscribe Malaysia | LG Subscribe With Nurul Jannah" description={t('meta.desc')} path="/" />
      {isActive(promoById('q1')) && <FlyerStrip />}
      <ShowroomHero />
      <CategoryIcons />
      <Intro />

      <section className="py-12 sm:py-16" aria-labelledby="feat-h">
        <div className="wrap">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div><h2 id="feat-h" className="h2">{t('feat.h')}</h2><span className="rule" aria-hidden="true" /></div>
            <Link to="/products" className="btn btn-ghost btn-sm">{t('feat.all')}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </Reveal>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featured.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
          </ul>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="py-16 sm:py-20" aria-labelledby="pr-h">
          <div className="wrap">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="pr-h" className="h2">{t('pr.h')}</h2>
              <Link to="/promotions" className="btn btn-ghost btn-sm">{t('up.c2')}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </Reveal>
            <div className="mt-8 grid gap-5 md:grid-cols-3">{promos.map((p, i) => <Reveal key={p.id} delay={i * 0.08}><PromoBanner promo={p} compact /></Reveal>)}</div>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-20" aria-labelledby="up-h">
        <div className="wrap">
          <Reveal className="grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
            <div>
              <h2 id="up-h" className="h2">{t('up.h')}</h2>
              <span className="rule" aria-hidden="true" />
              <p className="mt-4 max-w-xl text-lg text-lg-muted">{t('up.p')}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link to="/products" className="btn btn-red">{t('up.c1')}</Link>
              <Link to="/promotions" className="btn btn-dark">{t('up.c2')}</Link>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><WaIcon />{t('up.c3')}</a>
            </div>
          </Reveal>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b, i) => {
              const Icon = ICONS[b.icon];
              return (
                <Reveal as="li" key={b.id} delay={(i % 3) * 0.08} className="rounded-2xl bg-white p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-brand"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <h3 className="mt-4 text-lg font-extrabold">{t(`ben.${b.id}.h`)}</h3>
                  <p className="mt-1.5 text-[15px] text-lg-muted">{t(`ben.${b.id}.p`)}</p>
                </Reveal>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-lg-muted">{t('ben.note')}</p>
        </div>
      </section>

      <TrustSection />

      <section className="border-t border-lg-line py-16 sm:py-20" aria-labelledby="mg-h">
        <div className="wrap grid items-center gap-10 md:grid-cols-[1fr_320px]">
          <Reveal>
            <h2 id="mg-h" className="h2">{t('mg.h')}</h2>
            <span className="rule" aria-hidden="true" />
            <p className="mt-4 text-lg font-bold">{STORE.manager} · {t('role')}</p>
            <p className="mt-2 max-w-xl text-lg-muted">{t('mg.p')}</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s} className="rounded-2xl bg-white p-5"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span><h3 className="mt-3 text-[15px] font-bold">{t(s + '.h')}</h3><p className="mt-1 text-[13px] text-lg-muted">{t(s + '.p')}</p></li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><WaIcon />{t('wa')} {STORE.whatsappDisplay}</a>
              <a href={STORE.branch.mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{t('kd.maps')} ↗</a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="order-first md:order-none"><Img src="/img/jannah.jpg" alt={`${STORE.manager}, ${t('role')}`} className="mx-auto w-full max-w-[320px] rounded-2xl bg-white object-cover" width="720" height="800" /></Reveal>
        </div>
      </section>
    </>
  );
}
