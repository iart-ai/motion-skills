// Jana sitemap.xml dan robots.txt sebelum build. Tetapkan SITE_URL untuk domain sebenar.
import { writeFileSync } from 'node:fs';
import { P, CATS } from '../src/data/products.js';

const base = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://nuruljannah-lg-subscribe-r4w0.netlify.app').replace(/\/$/, '');
const paths = ['/', '/products', '/categories', '/promotions', '/compare', '/about', '/contact', '/faq', '/terms', '/privacy', ...CATS.map((c) => `/category/${c}`), ...P.map((p) => `/product/${p.id}`)];
const today = new Date().toISOString().slice(0, 10);
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${base}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
console.log(`sitemap: ${paths.length} URL, robots.txt ok (${base})`);
