import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { useLang } from './Lang.jsx';

const MAX = 3;
const Ctx = createContext(null);
const load = () => { try { return JSON.parse(localStorage.getItem('compare') || '[]').slice(0, MAX); } catch { return []; } };

export function CompareProvider({ children }) {
  const { t } = useLang();
  const [ids, setIds] = useState(load);
  const [note, setNote] = useState('');
  useEffect(() => { if (!note) return undefined; const id = setTimeout(() => setNote(''), 2600); return () => clearTimeout(id); }, [note]);
  useEffect(() => { try { localStorage.setItem('compare', JSON.stringify(ids)); } catch { /* abaikan */ } }, [ids]);
  const toggle = useCallback((id) => {
    if (!ids.includes(id) && ids.length >= MAX) { setNote(t('cmp.full')); return false; }
    setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    return true;
  }, [ids, t]);
  const value = useMemo(() => ({ ids, max: MAX, has: (id) => ids.includes(id), toggle, remove: (id) => setIds((c) => c.filter((x) => x !== id)), clear: () => setIds([]) }), [ids, toggle]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className={`pointer-events-none fixed inset-x-0 bottom-24 z-[65] flex justify-center px-4 transition ${note ? 'opacity-100' : 'opacity-0'}`}>
        {note && <p className="rounded-xl bg-lg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl">{note}</p>}
      </div>
    </Ctx.Provider>
  );
}
export const useCompare = () => useContext(Ctx);
