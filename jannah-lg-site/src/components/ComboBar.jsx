import { Link, useLocation } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { useCombo } from '../context/Combo.jsx';
import { useCompare } from '../context/Compare.jsx';
import { calcCombo } from '../lib/combo.js';
import { money } from '../lib/format.js';

// Butang terapung ke poster kombo. Naik sedikit bila bar lain ada di bawah.
export default function ComboBar() {
  const { t } = useLang();
  const { items } = useCombo();
  const { ids } = useCompare();
  const { pathname } = useLocation();
  if (!items.length || pathname === '/combo') return null;
  const c = calcCombo(items);
  const raised = pathname.startsWith('/product/') || (ids.length > 0 && pathname !== '/compare');
  return (
    <Link to="/combo" className={`fixed left-3 z-40 flex items-center gap-2 rounded-full bg-brand py-2.5 pl-4 pr-5 text-sm font-bold text-white shadow-xl transition hover:bg-lg-deep ${raised ? 'bottom-24 lg:bottom-6' : 'bottom-4'}`}>
      <Calculator className="h-4 w-4" aria-hidden="true" />
      <span>{t('tray.title')} · {t('cbp.pill', [items.length])} · {money(c.opts[c.best].now)}{t('per')}</span>
    </Link>
  );
}
