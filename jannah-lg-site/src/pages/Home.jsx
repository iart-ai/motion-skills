import { Link } from 'react-router-dom';
import { ArrowRight, BadgePercent, Wallet, Truck, Wrench, ShieldCheck, CalendarRange } from 'lucide-react';

const ICONS = { BadgePercent, Wallet, Truck, Wrench, ShieldCheck, CalendarRange };
import Seo from '../components/Seo.jsx';
import Hero from '../components/Hero.jsx';
import TrustSection from '../components/TrustSection.jsx';
import ProductCard from '../components/ProductCard.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import { Reveal, Img, WaIcon } from '../components/ui.jsx';
import { useLang } from '../context/Lang.jsx';
import { CATS, P, byId, FEATURED } from '../data/products.js';
import { BENEFITS } from '../data/benefits.js';
import { activePromos, promoById, isActive } from '../data/promotions.js';
import { STORE } from '../data/store.js';
import { waUrl, generalMessage } from '../lib/whatsapp.js';

const CAT_IMG = { water: 'wd518', fridge: 'j257', washer: 'f2515', washtower: 'wt2520', ac: 'ac12', air: 'as10', tv: 'nu65' };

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
      <Hero />
      <TrustSection />

      <section className="py-16 sm:py-20" aria-labelledby="up-h">
        <div className="wrap">
          <Reveal className="grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
            <div>
              <span className="mb-4 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
              <h2 id="up-h" className="text-3xl font-extrabold sm:text-5xl">{t('up.h')}</h2>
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
                <Reveal as="li" key={b.id} delay={(i % 3) * 0.08} className="rounded-2xl border border-lg-line p-6">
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

      <section className="bg-lg-grey py-16 sm:py-20" aria-labelledby="cats-h">
        <div className="wrap">
          <Reveal><h2 id="cats-h" className="h2">{t('cats.h')}</h2></Reveal>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {CATS.map((c, i) => (
              <Reveal as="li" key={c} delay={(i % 4) * 0.06}>
                <Link to={`/products?cat=${c}`} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white transition hover:shadow-xl">
                  <div className="aspect-[4/3] overflow-hidden p-5"><Img src={byId[CAT_IMG[c]].thumb} alt="" className="h-full w-full object-contain transition duration-500 group-hover:scale-110" width="350" height="350" /></div>
                  <div className="border-t border-lg-line p-4">
                    <h3 className="font-extrabold">{t('cat.' + c)}</h3>
                    <p className="mt-0.5 flex items-center justify-between text-sm text-lg-muted">{t('cats.n', [P.filter((p) => p.cat === c).length])}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 group-hover:text-lg" aria-hidden="true" /></p>
                  </div>
                </Link>
              </Reveal>
            ))}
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

      <section className="pb-16 sm:pb-20" aria-labelledby="feat-h">
        <div className="wrap">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="feat-h" className="h2">{t('feat.h')}</h2>
            <Link to="/products" className="btn btn-ghost btn-sm">{t('feat.all')}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </Reveal>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featured.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
          </ul>
        </div>
      </section>

      <section className="bg-lg-ink py-16 text-white sm:py-20" aria-labelledby="mg-h">
        <div className="wrap grid items-center gap-10 md:grid-cols-[320px_1fr]">
          <Reveal><Img src="/img/jannah.jpg" alt={`${STORE.manager}, ${t('role')}`} className="mx-auto w-full max-w-[320px] rounded-2xl bg-white object-cover" width="720" height="800" /></Reveal>
          <Reveal delay={0.1}>
            <span className="mb-4 block h-1.5 w-14 rounded-full bg-lg-bright" aria-hidden="true" />
            <h2 id="mg-h" className="text-3xl font-extrabold sm:text-4xl">{t('mg.h')}</h2>
            <p className="mt-2 text-lg font-bold text-lg-bright">{STORE.manager} · {t('role')}</p>
            <p className="mt-4 max-w-xl text-white/80">{t('mg.p')}</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s} className="rounded-xl border border-white/15 p-4"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-sm font-extrabold">{i + 1}</span><h3 className="mt-3 text-[15px] font-bold">{t(s + '.h')}</h3><p className="mt-1 text-[13px] text-white/70">{t(s + '.p')}</p></li>
              ))}
            </ol>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-7"><WaIcon />{t('wa')} {STORE.whatsappDisplay}</a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
