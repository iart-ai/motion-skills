import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { byId } from '../data/products.js';
import { line } from '../lib/calc.js';

const MAX = 8, MAXQ = 10;
const clamp = (n) => Math.min(MAXQ, Math.max(1, Math.trunc(n) || 1));
const Ctx = createContext(null);
const ok = (x) => x && byId[x.id] && line(byId[x.id], x.si, x.y);
const load = () => { try { return JSON.parse(localStorage.getItem('combo') || '[]').filter(ok).slice(0, MAX).map((x) => ({ ...x, qty: clamp(x.qty) })); } catch { return []; } };

// Bakul kombo: satu pelan (tempoh + servis) dan bilangan unit bagi setiap produk.
export function ComboProvider({ children }) {
  const [items, setItems] = useState(load);
  useEffect(() => { try { localStorage.setItem('combo', JSON.stringify(items)); } catch { /* abaikan */ } }, [items]);
  const value = useMemo(() => ({
    items,
    units: items.reduce((a, x) => a + x.qty, 0),
    get: (id) => items.find((x) => x.id === id),
    // Tambah atau tukar pelan produk yang sama.
    set: (id, si, y) => setItems((c) => (c.some((x) => x.id === id) ? c.map((x) => (x.id === id ? { ...x, si, y } : x)) : c.length >= MAX ? c : [...c, { id, si, y, qty: 1 }])),
    // qty < 1 membuang produk.
    setQty: (id, n) => setItems((c) => (n < 1 ? c.filter((x) => x.id !== id) : c.map((x) => (x.id === id ? { ...x, qty: clamp(n) } : x)))),
    remove: (id) => setItems((c) => c.filter((x) => x.id !== id)),
    clear: () => setItems([]),
  }), [items]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export { MAXQ };
export const useCombo = () => useContext(Ctx);
