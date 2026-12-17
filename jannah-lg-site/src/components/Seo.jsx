import { useEffect } from 'react';
import { STORE } from '../data/store.js';

const set = (sel, attr, val, make) => {
  let el = document.head.querySelector(sel);
  if (!el) { el = make(); document.head.appendChild(el); }
  el.setAttribute(attr, val);
};

// Tetapkan tajuk, deskripsi, Open Graph, canonical dan JSON-LD untuk setiap halaman.
export default function Seo({ title, description, path = '/', image, jsonLd }) {
  useEffect(() => {
    const full = title.includes('LG Subscribe') ? title : `${title} | LG Subscribe With Nurul Jannah`;
    const url = STORE.siteUrl + path;
    const img = STORE.siteUrl + (image || '/img/brand/og-showroom.jpg');
    document.title = full;
    const meta = (name, val, prop) => set(`meta[${prop ? 'property' : 'name'}="${name}"]`, 'content', val, () => { const m = document.createElement('meta'); m.setAttribute(prop ? 'property' : 'name', name); return m; });
    meta('description', description);
    meta('og:title', full, true); meta('og:description', description, true); meta('og:url', url, true); meta('og:image', img, true); meta('og:type', 'website', true); meta('og:site_name', STORE.name, true);
    meta('twitter:card', 'summary_large_image');
    set('link[rel="canonical"]', 'href', url, () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; });
    let tag = document.getElementById('ld-page');
    if (jsonLd) {
      if (!tag) { tag = document.createElement('script'); tag.id = 'ld-page'; tag.type = 'application/ld+json'; document.head.appendChild(tag); }
      tag.textContent = JSON.stringify(jsonLd);
    } else if (tag) tag.remove();
    return () => { document.getElementById('ld-page')?.remove(); };
  }, [title, description, path, image, jsonLd]);
  return null;
}
