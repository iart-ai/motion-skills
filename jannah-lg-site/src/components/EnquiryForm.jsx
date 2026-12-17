import { useState } from 'react';
import { useLang } from '../context/Lang.jsx';
import { waUrl, enquiryMessage, validMyPhone } from '../lib/whatsapp.js';
import { WaIcon } from './ui.jsx';


// Di luar komponen supaya input tidak dibina semula (fokus tidak hilang) pada setiap ketukan.
const Field = ({ id, label, error, children }) => (
  <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-semibold text-brand">{error}</p>}
    </div>
  );

// Borang pertanyaan: tiada data dihantar ke pelayan; ia hanya membuka WhatsApp dengan mesej siap.
export default function EnquiryForm({ initialProduct = '' }) {
  const { t, lang } = useLang();
  const [f, setF] = useState({ name: '', phone: '', product: initialProduct, method: 'WhatsApp', message: '' });
  const [err, setErr] = useState({});
  const [url, setUrl] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = t('en.errName');
    if (!validMyPhone(f.phone)) er.phone = t('en.errPhone');
    if (f.product.trim().length < 2) er.product = t('en.errProduct');
    setErr(er);
    if (Object.keys(er).length) return;
    const u = waUrl(enquiryMessage({ ...f, name: f.name.trim(), product: f.product.trim(), message: f.message.trim(), lang }));
    setUrl(u);
    window.open(u, '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-2xl border border-lg-line bg-white p-5 sm:p-7">
      <div>
        <h2 className="text-2xl font-extrabold">{t('en.h')}</h2>
        <p className="mt-1 text-sm text-lg-muted">{t('en.p')}</p>
      </div>
      <Field id="enq-name" label={t('en.name')} error={err.name}>
        <input id="enq-name" className="field" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err.name} aria-describedby={err.name ? 'enq-name-err' : undefined} />
      </Field>
      <Field id="enq-phone" label={t('en.phone')} error={err.phone}>
        <input id="enq-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="012-345 6789" value={f.phone} onChange={set('phone')} aria-invalid={!!err.phone} aria-describedby={err.phone ? 'enq-phone-err' : undefined} />
      </Field>
      <Field id="enq-product" label={t('en.product')} error={err.product}>
        <input id="enq-product" className="field" placeholder={t('en.productPh')} value={f.product} onChange={set('product')} aria-invalid={!!err.product} aria-describedby={err.product ? 'enq-product-err' : undefined} />
      </Field>
      <fieldset>
        <legend className="label">{t('en.method')}</legend>
        <div className="flex flex-wrap gap-2">
          {[['WhatsApp', 'en.m.wa'], ['Phone call', 'en.m.call']].map(([v, k]) => (
            <label key={v} className="cursor-pointer">
              <input type="radio" name="method" value={v} checked={f.method === v} onChange={set('method')} className="peer sr-only" />
              <span className="chip peer-checked:border-lg-ink peer-checked:bg-lg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lg-bright">{t(k)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="enq-msg" label={t('en.msg')}>
        <textarea id="enq-msg" rows={3} className="field resize-y" value={f.message} onChange={set('message')} />
      </Field>
      <p className="rounded-xl bg-lg-grey p-3 text-sm text-lg-muted">{t('en.warn')}</p>
      <button type="submit" className="btn btn-wa"><WaIcon />{t('en.send')}</button>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className="text-center text-sm font-semibold text-brand underline">WhatsApp</a>}
    </form>
  );
}
