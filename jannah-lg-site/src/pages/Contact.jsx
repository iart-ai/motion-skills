import Seo from '../components/Seo.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { WaIcon } from '../components/ui.jsx';
import { MapPin, Clock, Globe, Store } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { STORE } from '../data/store.js';
import { waUrl, generalMessage } from '../lib/whatsapp.js';

export default function Contact() {
  const { t, lang } = useLang();
  const b = STORE.branch;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: b.name, description: t('meta.desc'),
    url: STORE.siteUrl, telephone: `+${b.whatsapp}`,
    address: { '@type': 'PostalAddress', streetAddress: 'Level 2, KipMall Bangi', addressLocality: 'Bandar Baru Bangi', addressRegion: 'Selangor', addressCountry: 'MY' },
    openingHours: 'Mo-Su 10:00-22:00',
  };
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(b.mapQuery)}&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.mapQuery)}`;
  const info = (Icon, label, children) => <div className="flex gap-4"><span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-brand/10 text-brand"><Icon className="h-5 w-5" aria-hidden="true" /></span><div><dt className="text-sm text-lg-muted">{label}</dt><dd className="mt-0.5 font-bold">{children}</dd></div></div>;
  return (
    <div className="wrap py-10 sm:py-14">
      <Seo title={`${t('ct.h')} | LG Subscribe Bangi, Selangor`} description={`${b.name}, Level 2 KipMall Bangi, Bandar Baru Bangi, Selangor. ${t('meta.desc')}`} path="/contact" jsonLd={jsonLd} />
      <span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
      <h1 className="text-3xl font-extrabold sm:text-5xl">{t('ct.h')}</h1>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="grid min-w-0 grid-cols-1 content-start gap-6">
          <section className="rounded-2xl bg-lg-ink p-6 text-white sm:p-8" aria-labelledby="mgr-h">
            <h2 id="mgr-h" className="text-sm font-bold text-lg-bright">{t('ct.manager')}</h2>
            <p className="mt-2 text-2xl font-extrabold">{STORE.manager}</p>
            <p className="mt-1 text-white/70">{STORE.name}</p>
            <a href={waUrl(generalMessage(lang))} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-5"><WaIcon />{STORE.whatsappDisplay}</a>
          </section>
          <section className="rounded-2xl border border-lg-line p-6 sm:p-8" aria-labelledby="br-h">
            <h2 id="br-h" className="text-xl font-extrabold">{t('ct.branch')}: {b.name}</h2>
            <dl className="mt-5 grid gap-5">
              {info(MapPin, t('ct.address'), <address className="not-italic">{b.addressLines.map((x) => <span key={x} className="block">{x}</span>)}</address>)}
              {info(Clock, t('ct.hours'), b.hours)}
              {info(WaIcon, t('ct.wa'), <a className="underline" href={waUrl(generalMessage(lang), b.whatsapp)} target="_blank" rel="noopener noreferrer">{b.whatsappDisplay}</a>)}
              {info(Globe, t('ct.web'), <a className="break-all underline" href={b.website} target="_blank" rel="noopener noreferrer">{b.website.replace('https://', '')}</a>)}
              {STORE.social.length > 0 && info(Store, t('ct.social'), <span className="flex flex-wrap gap-3">{STORE.social.map((s) => <a key={s.url} className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</span>)}
            </dl>
          </section>
        </div>
        <EnquiryForm />
      </div>

      <section className="mt-10" aria-labelledby="map-h">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id="map-h" className="text-xl font-extrabold">{t('ct.map')}</h2><a href={mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">{t('ct.openMap')}</a></div>
        <iframe title={`${t('ct.map')}: ${b.name}`} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[320px] w-full rounded-2xl border border-lg-line sm:h-[420px]" />
      </section>
    </div>
  );
}
