import { useLang } from '../context/Lang.jsx';

const OPTS = [['ms', 'BM'], ['en', 'EN'], ['zh', '中文'], ['ta', 'தமிழ்']];

export default function LangSwitch({ dark = false }) {
  const { lang, setLang, t } = useLang();
  return (
    <div role="group" aria-label={t('a11y.lang')} className={`flex rounded-full border p-0.5 ${dark ? 'border-white/30 bg-white/10' : 'border-lg-line bg-white'}`}>
      {OPTS.map(([id, label]) => (
        <button key={id} type="button" lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}
          className={`min-h-[36px] min-w-[38px] whitespace-nowrap rounded-full px-2.5 text-[13px] font-bold transition ${lang === id ? (dark ? 'bg-white text-lg-ink' : 'bg-lg-ink text-white') : dark ? 'text-white/80 hover:text-white' : 'text-lg-muted hover:text-lg-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
