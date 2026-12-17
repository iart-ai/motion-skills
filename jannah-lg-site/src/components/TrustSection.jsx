import { useLang } from '../context/Lang.jsx';
import { Reveal, Counter, Img } from './ui.jsx';

// "THE LG EXPERIENCE": ibu pejabat global, kedai Malaysia dan gaya hidup. Statistik dari sumber rasmi LG (lg.com).
export default function TrustSection() {
  const { t } = useLang();
  const cards = [
    { k: 'tr1', img: '/img/brand/hq-night.jpg', alt: t('hero2.cap1'), stat: { to: 170, suffix: '+', label: t('tr1.stat') } },
    { k: 'tr2', img: '/img/brand/showroom-store.jpg', alt: t('hero2.cap2'), stat: { to: 130, suffix: '', label: t('tr2.stat') } },
    { k: 'tr3', img: '/img/brand/home-living.jpg', alt: t('tr3.h') },
  ];
  return (
    <section id="experience" className="bg-lg-grey py-16 sm:py-20" aria-labelledby="exp-h">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <span className="mb-4 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
          <h2 id="exp-h" className="text-3xl font-extrabold sm:text-5xl">{t('tr.h')}</h2>
          <p className="mt-4 text-lg text-lg-muted">{t('tr.sub')}</p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.k} delay={i * 0.1}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-xl">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Img src={c.img} alt={c.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" width="1200" height="900" />
                  <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">{i + 1} / 3</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-extrabold">{t(c.k + '.h')}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-lg-muted">{t(c.k + '.p')}</p>
                  {c.stat && (
                    <p className="mt-5 border-t border-lg-line pt-4"><Counter to={c.stat.to} suffix={c.stat.suffix} className="text-4xl font-extrabold text-brand" /> <span className="text-sm text-lg-muted">{c.stat.label}</span></p>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-xs text-lg-muted">{t('tr.credit')}</p>
      </div>
    </section>
  );
}
