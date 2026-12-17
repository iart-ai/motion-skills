import { STORE } from '../data/store.js';

export const waUrl = (text, number = STORE.whatsapp) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

const rm = (n) => 'RM' + n.toLocaleString('en-MY');
export const money = rm;

const LANG_NAME = { ms: 'Bahasa Melayu', en: '', zh: '中文 (Chinese)', ta: 'தமிழ் (Tamil)' };
// Nota bahasa supaya Jannah tahu bahasa pilihan pelanggan.
export const langNote = (lang) => (LANG_NAME[lang] ? `\n\n(Preferred language: ${LANG_NAME[lang]})` : '');

// Mesej produk mengikut format yang ditetapkan, ditambah baris pelan.
export function productMessage({ product, model, planText, priceLine, lang }) {
  return [
    'Hello, I am interested in LG Subscribe.',
    '',
    `Product: ${product}`,
    `Model: ${model}`,
    planText ? `Plan: ${planText}` : null,
    priceLine,
    '',
    'I would like to know more about the subscription and application process.',
  ].filter((x) => x !== null).join('\n') + langNote(lang);
}

export function generalMessage(lang, extra) {
  return `Hello, I am interested in LG Subscribe.${extra ? `\n\n${extra}` : ''}\n\nI would like to know more about the subscription and application process.${langNote(lang)}`;
}

export function enquiryMessage({ name, phone, product, method, message, lang }) {
  return [
    'Hello, I am interested in LG Subscribe.',
    '',
    `Name: ${name}`,
    `Contact number: ${phone}`,
    `Interested product: ${product}`,
    `Preferred contact method: ${method}`,
    message ? `Message: ${message}` : null,
    '',
    'I would like to know more about the subscription and application process.',
  ].filter((x) => x !== null).join('\n') + langNote(lang);
}

// Nombor telefon Malaysia: 01x-xxxxxxx / +601x... / 03-xxxxxxxx
export const validMyPhone = (v) => /^(\+?60|0)(1\d{8,9}|[3-9]\d{7,8})$/.test(v.replace(/[\s-]/g, ''));
