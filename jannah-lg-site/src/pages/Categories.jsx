import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import { Reveal, Img } from '../components/ui.jsx';
import { useLang } from '../context/Lang.jsx';
import { CATS, P, byId } from '../data/products.js';

const CAT_IMG = { water: 'wd518', fridge: 'j257', washer: 'f2515', washtower: 'wt2520', ac: 'ac12', air: 'as10', tv: 'nu65' };

export default function Categories() {
  const { t } = useLang();
  return (
    <div className="wrap py-10 sm:py-14">
      <Seo title={`${t('nav.cats')} | LG Subscribe`} description={t('meta.desc')} path="/categories" />
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t('cats.h')}</h1>
      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {CATS.map((c, i) => (
          <Reveal as="li" key={c} delay={(i % 4) * 0.06}>
            <Link to={`/category/${c}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-lg-line bg-white transition hover:shadow-xl">
              <div className="aspect-square p-6"><Img src={byId[CAT_IMG[c]].thumb} alt="" className="h-full w-full object-contain transition duration-500 group-hover:scale-110" width="350" height="350" /></div>
              <div className="border-t border-lg-line p-4"><h2 className="font-extrabold">{t('cat.' + c)}</h2><p className="flex items-center justify-between text-sm text-lg-muted">{t('cats.n', [P.filter((p) => p.cat === c).length])}<ArrowRight className="h-4 w-4" aria-hidden="true" /></p></div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
