import { Minus, Plus } from 'lucide-react';
import { useCombo, MAXQ } from '../context/Combo.jsx';
import { useLang } from '../context/Lang.jsx';

// Butang − / + unit bagi produk yang sudah ada dalam kombo. − pada 1 unit membuang produk.
export default function Qty({ id, name }) {
  const { t } = useLang();
  const combo = useCombo();
  const n = combo.get(id)?.qty;
  if (!n) return null;
  const btn = 'grid h-8 w-8 flex-none place-items-center sm:h-9 sm:w-9 rounded-full bg-brand text-white hover:bg-lg-deep disabled:opacity-40';
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-lg-line bg-white p-1 text-lg-ink">
      <button type="button" className={btn} onClick={() => combo.setQty(id, n - 1)} aria-label={t('qty.less', [name])}><Minus className="h-4 w-4" aria-hidden="true" /></button>
      <span className="min-w-[42px] text-center text-xs font-bold sm:min-w-[56px] sm:text-sm" aria-live="polite">{t('cbp.pill', [n])}</span>
      <button type="button" className={btn} onClick={() => combo.setQty(id, n + 1)} disabled={n >= MAXQ} aria-label={t('qty.more', [name])}><Plus className="h-4 w-4" aria-hidden="true" /></button>
    </div>
  );
}
