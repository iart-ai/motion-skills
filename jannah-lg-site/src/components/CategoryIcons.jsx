import { Link } from 'react-router-dom';
import { AirVent, Droplet, LayoutGrid, Layers, Refrigerator, Tv, WashingMachine, Wind } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { CATS } from '../data/products.js';

const ICONS = { water: Droplet, fridge: Refrigerator, washer: WashingMachine, washtower: Layers, ac: AirVent, air: Wind, tv: Tv };

export default function CategoryIcons() {
  const { t } = useLang();
  return (
    <nav aria-label={t('nav.cats')} className="border-y border-lg-line">
      <ul className="wrap flex gap-2 overflow-x-auto py-4 [scrollbar-width:none]">
        {['', ...CATS].map((c) => {
          const Icon = ICONS[c] || LayoutGrid;
          return (
            <li key={c} className="min-w-[96px] flex-1">
              <Link to={c ? `/products?cat=${c}` : '/products'} className="flex h-full flex-col items-center gap-2 border-b-2 border-transparent px-1 py-2 text-center text-[13px] hover:border-brand hover:font-semibold">
                <Icon className="h-8 w-8" strokeWidth={1.4} aria-hidden="true" />
                {t(c ? 'cat.' + c : 'cat.all')}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
