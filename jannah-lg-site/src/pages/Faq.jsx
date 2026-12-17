import Seo from '../components/Seo.jsx';
import { useLang } from '../context/Lang.jsx';

const IDS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function Faq() {
  const { t } = useLang();
  const jsonLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: IDS.map((i) => ({ '@type': 'Question', name: t('q' + i), acceptedAnswer: { '@type': 'Answer', text: t('a' + i) } })) };
  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <Seo title={`${t('nav.faq')} | LG Subscribe Malaysia`} description={t('ab.lead')} path="/faq" jsonLd={jsonLd} />
      <span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
      <h1 className="text-3xl font-extrabold sm:text-5xl">{t('faq.title')}</h1>
      <div className="mt-8 grid gap-3">
        {IDS.map((i) => (
          <details key={i} className="group rounded-2xl border border-lg-line bg-white open:shadow-sm">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold [&::-webkit-details-marker]:hidden">{t('q' + i)}<span aria-hidden="true" className="text-2xl font-light text-brand transition group-open:rotate-45">+</span></summary>
            <p className="px-5 pb-5 text-[15px] leading-relaxed text-lg-muted">{t('a' + i)}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
