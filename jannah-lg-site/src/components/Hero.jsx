import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';

const item = (reduce, i) => (reduce ? {} : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.2, 0.8, 0.2, 1] } });

// Hero sinematik: ibu pejabat LG Seoul sebagai latar, kedai LG Subscribe Malaysia sebagai visual kedua.
// Di telefon, gambar ibu pejabat dipaparkan penuh di atas (logo LG kelihatan) dan teks di bawahnya.
export default function Hero() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 80]);
  return (
    <section className="relative isolate overflow-hidden bg-lg-ink text-white" aria-labelledby="hero-h">
      <div className="relative aspect-[3/2] w-full overflow-hidden lg:absolute lg:inset-0 lg:-z-20 lg:aspect-auto">
        <motion.picture style={reduce ? undefined : { y }} className="block h-full w-full lg:absolute lg:-top-[12%] lg:h-[112%]">
          <source media="(max-width: 767px)" srcSet="/img/brand/hq-day-m.jpg" />
          <img src="/img/brand/hq-day.jpg" alt={t('hero2.cap1')} fetchpriority="high" className="h-full w-full object-cover object-[55%_70%] lg:object-[60%_100%]" width="1440" height="971" />
        </motion.picture>
        <div className="absolute inset-0 bg-gradient-to-t from-lg-ink via-transparent to-transparent lg:hidden" />
      </div>
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-black/90 via-black/60 to-black/10 lg:block" />
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-t from-black/45 via-transparent to-black/30 lg:block" />

      <div className="wrap relative -mt-4 grid items-center gap-10 pb-12 lg:mt-0 lg:min-h-[min(92vh,780px)] lg:grid-cols-[1.1fr_.9fr] lg:py-16">
        <div>
          <motion.span {...item(reduce, 0)} className="mb-5 block h-1.5 w-20 rounded-full bg-lg-bright" aria-hidden="true" />
          <motion.h1 id="hero-h" {...item(reduce, 1)} className="text-[clamp(1.9rem,4.6vw,4rem)] font-extrabold leading-[1.05]">
            <span className="block">{t('hero2.l1')}</span>
            <span className="block">{t('hero2.l2')}</span>
            <span className="block text-lg-bright">{t('hero2.l3')}</span>
          </motion.h1>
          <motion.p {...item(reduce, 2)} className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">{t('hero2.sub')}</motion.p>
          <motion.div {...item(reduce, 3)} className="mt-7 flex flex-wrap gap-3">
            <Link to="/products" className="btn btn-red">{t('hero2.c1')}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link to="/about" className="btn btn-outline-light">{t('hero2.c2')}</Link>
          </motion.div>
        </div>

        <motion.figure {...item(reduce, 4)} className="relative overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
          <img src="/img/brand/showroom-store.jpg" alt={t('hero2.cap2')} className="aspect-[16/8] w-full object-cover sm:aspect-[16/9]" width="1200" height="500" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12 text-sm font-semibold">
            <span className="mr-2 inline-block rounded bg-lg-bright px-2 py-0.5 text-[11px] font-extrabold">LG Subscribe</span>{t('hero2.cap2')}
          </figcaption>
        </motion.figure>
      </div>

      <a href="#experience" aria-label={t('hero2.scroll')} className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-white/70 hover:text-white lg:block">
        <ChevronDown className="h-6 w-6 animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
}
