import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { byId } from '../data/products.js';
import { line } from '../lib/calc.js';

const MAX = 8;
const Ctx = createContext(null);
const ok = (x) => x && byId[x.id] && line(byId[x.id], x.si, x.y);
const load = () => { try { return JSON.parse(localStorage.getItem('combo') || '[]').filter(ok).slice(0, MAX); } catch { return []; } };

// Bakul kombo: satu pelan (tempoh + servis) bagi setiap produk.
export function ComboProvider({ children }) {
  const [items, setItems] = useState(load);
  useEffect(() => { try { localStorage.setItem('combo', JSON.stringify(items)); } catch { /* abaikan */ } }, [items]);
  const value = useMemo(() => ({
    items,
    get: (id) => items.find((x) => x.id === id),
    // Tambah atau tukar pelan produk yang sama.
    set: (id, si, y) => setItems((c) => (c.some((x) => x.id === id) ? c.map((x) => (x.id === id ? { id, si, y } : x)) : c.length >= MAX ? c : [...c, { id, si, y }])),
    remove: (id) => setItems((c) => c.filter((x) => x.id !== id)),
    clear: () => setItems([]),
  }), [items]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCombo = () => useContext(Ctx);
