import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { LANGS, t as tr, colour as col } from '../lib/i18n.js';

const HTML_LANG = { ms: 'ms', en: 'en', zh: 'zh-Hans', ta: 'ta' };
const read = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
const guess = () => { const n = (navigator.language || '').toLowerCase(); return n.startsWith('zh') ? 'zh' : n.startsWith('ta') ? 'ta' : 'ms'; };

const Ctx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => (LANGS.includes(read()) ? read() : guess()));
  useEffect(() => { document.documentElement.lang = HTML_LANG[lang]; }, [lang]);
  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem('lang', l); } catch { /* peranti tidak benarkan */ } }, []);
  const value = useMemo(() => ({ lang, setLang, t: (k, a) => tr(k, a, lang), colour: (n) => col(n, lang), pick: (o) => o[lang] || o.en }), [lang, setLang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
