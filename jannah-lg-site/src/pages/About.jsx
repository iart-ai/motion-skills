import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { Reveal } from '../components/ui.jsx';
import { useLang } from '../context/Lang.jsx';

export default function About() {
  const { t } = useLang();
  const blocks = ['how', 'apply', 'del', 'svc', 'war'];
  return (
    <div className="wrap py-10 sm:py-14">
      <Seo title={`${t('ab.h')} | LG Subscribe Malaysia`} description={t('ab.lead')} path="/about" />
      <span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
      <h1 className="text-3xl font-extrabold sm:text-5xl">{t('ab.h')}</h1>
      <p className="mt-4 max-w-2xl text-xl text-lg-muted">{t('ab.lead')}</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {blocks.map((b, i) => (
          <Reveal key={b} delay={(i % 2) * 0.08}>
            <section className="h-full rounded-2xl border border-lg-line p-6 sm:p-8"><h2 className="text-xl font-extrabold">{t(`ab.${b}.h`)}</h2><p className="mt-3 text-[15px] leading-relaxed text-lg-muted">{t(`ab.${b}.p`)}</p></section>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 rounded-2xl bg-lg-grey p-5 text-sm text-lg-muted">{t('ab.note')}</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link to="/products" className="btn btn-red">{t('up.c1')}</Link><Link to="/faq" className="btn btn-ghost">{t('nav.faq')}</Link></div>
    </div>
  );
}
