import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Scale, X } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { useCompare } from '../context/Compare.jsx';
import { byId } from '../data/products.js';

// Bar banding di bawah skrin (kecuali halaman produk dan banding).
export default function CompareBar() {
  const { t } = useLang();
  const { ids, remove, clear } = useCompare();
  const { pathname } = useLocation();
  const hide = pathname.startsWith('/product/') || pathname === '/compare';
  return (
    <AnimatePresence>
      {ids.length > 0 && !hide && (
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={{ type: 'tween', duration: 0.25 }} className="fixed inset-x-0 bottom-0 z-30 border-t border-lg-line bg-white p-3 shadow-[0_-8px_30px_rgba(0,0,0,.08)] sm:p-4">
          <div className="wrap flex items-center gap-3 !px-0 sm:!px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
              {ids.map((id) => (
                <span key={id} className="flex flex-none items-center gap-2 rounded-full border border-lg-line py-1 pl-1 pr-2 text-xs font-semibold">
                  {byId[id].thumb && <img src={byId[id].thumb} alt="" className="h-8 w-8 rounded-full bg-white object-contain" />}
                  <span className="max-w-[110px] truncate">{byId[id].name}</span>
                  <button type="button" onClick={() => remove(id)} aria-label={`${t('cmp.remove')} ${byId[id].name}`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-lg-grey"><X className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </span>
              ))}
            </div>
            <button type="button" onClick={clear} className="hidden text-xs font-semibold text-lg-muted underline sm:block">{t('cmp.clear')}</button>
            <Link to="/compare" className="btn btn-red btn-sm flex-none"><Scale className="h-4 w-4" aria-hidden="true" />{t('cmp.bar', [ids.length])}</Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
