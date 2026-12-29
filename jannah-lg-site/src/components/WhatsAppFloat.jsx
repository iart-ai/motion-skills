import { useLocation } from 'react-router-dom';
import { useLang } from '../context/Lang.jsx';
import { waUrl, generalMessage } from '../lib/whatsapp.js';
import { WaIcon } from './ui.jsx';

// Butang WhatsApp terapung. Disembunyikan di halaman produk (ada bar CTA sendiri).
export default function WhatsAppFloat() {
  const { t, lang } = useLang();
  const { pathname } = useLocation();
  const hideMobile = pathname.startsWith('/product/') || pathname === '/combo';
  return (
    <a href={waUrl(generalMessage(lang))} target="_blank" rel="noopener noreferrer" aria-label={t('wa.float')}
      className={`fixed bottom-5 right-4 z-30 h-14 w-14 place-items-center rounded-full bg-[#128C4A] text-white shadow-xl transition hover:scale-105 active:scale-95 ${hideMobile ? 'hidden lg:grid' : 'grid'}`}>
      <WaIcon className="h-7 w-7" />
      <span className="absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-white px-3 py-2 text-[13px] font-semibold text-lg-ink shadow-lg lg:block" aria-hidden="true">{t('kd.chat')}</span>
    </a>
  );
}
