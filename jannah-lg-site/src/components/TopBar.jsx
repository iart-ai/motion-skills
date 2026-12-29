import { useLang } from '../context/Lang.jsx';
import { STORE } from '../data/store.js';

export default function TopBar() {
  const { t } = useLang();
  return (
    <div className="bg-lg-ink text-[13px] leading-[18px] text-white/75">
      <div className="wrap flex min-h-[34px] items-center gap-4">
        <span className="flex min-w-0 items-center gap-2 font-semibold text-white"><i className="h-2 w-2 flex-none rounded-full bg-[#25D366]" aria-hidden="true" /><span className="truncate">{STORE.name}</span></span>
        <span className="hidden truncate lg:block">{STORE.branch.street}</span>
        <span className="flex-1" />
        <a href={STORE.branch.mapLink} target="_blank" rel="noopener noreferrer" className="hidden flex-none hover:text-white hover:underline sm:block">{t('kd.dir')} ↗</a>
        <a href={`tel:+${STORE.whatsapp}`} className="flex-none hover:text-white hover:underline">{STORE.whatsappDisplay}</a>
      </div>
    </div>
  );
}
