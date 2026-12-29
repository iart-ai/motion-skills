# LG Subscribe With Nurul Jannah

Laman katalog dan penukaran pelanggan untuk LG Subscribe Malaysia. React 18, Vite, Tailwind CSS, React Router, Framer Motion dan Lucide. Tiada bayaran dalam talian: pelanggan memilih produk, mengira bayaran bulanan dan menghantar pertanyaan melalui WhatsApp.

## Jalankan di komputer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # semak kiraan harga dan tarikh promosi
npm run build      # hasilkan dist/ + sitemap.xml + robots.txt
npm run preview    # uji hasil build di http://localhost:4173
```

Perlu Node 20.19 atau lebih baharu.

## Deploy

Mana-mana hos statik. Hidangkan folder `dist/` dan hantar semua laluan ke `index.html` (sudah ada dalam `public/_redirects` dan `netlify.toml`).

- **Netlify dari sumber:** sambung repo, folder asas `jannah-lg-site`. `netlify.toml` sudah tetapkan build dan publish.
- **Netlify dari `dist`:** `npm run build`, kemudian deploy folder `dist`.
- Tetapkan domain sebenar sebelum build supaya sitemap dan canonical betul: `VITE_SITE_URL=https://domain-anda.com npm run build`.
- Tukar nombor WhatsApp tanpa sunting kod: `VITE_WHATSAPP=60123456789 npm run build`.

## Struktur folder

```
public/
  img/            gambar kad produk (350px) dari lg.com/my
  img/p/          galeri produk (sehingga 4 gambar setiap produk)
  img/brand/      foto ibu pejabat LG, kedai LG Subscribe dan gaya hidup (sumber rasmi LG)
  img/jannah.jpg  gambar pengurus LG Subscribe
  _redirects      laluan SPA
scripts/seo.mjs   jana sitemap.xml dan robots.txt semasa build
src/
  data/
    products.js     SEMUA produk dan harga (tukar harga di sini sahaja)
    promotions.js   kempen promosi dan tarikh sah (kempen tamat disembunyikan sendiri)
    benefits.js     kad kelebihan di laman utama (boleh dimatikan satu persatu)
    store.js        tetapan kedai: nombor WhatsApp, alamat, waktu operasi, media sosial
    titles.json     nama rasmi LG bagi setiap produk
    gallery.json    senarai gambar galeri
  lib/
    calc.js         kiraan harga, promosi mengikut tarikh, kombo
    calc.test.js    ujian kiraan (npm test)
    i18n.js, i18n.extra.js   teks dalam BM, English, 中文, தமிழ்
    whatsapp.js     bina pautan dan mesej WhatsApp, semakan nombor telefon
    format.js       pembantu paparan
  components/       Header, Hero, TrustSection, ProductCard, PromoBanner, Gallery, EnquiryForm, CompareBar ...
  context/          Lang (bahasa), Compare (senarai banding, maksimum 3)
  pages/            Home, Products, ProductDetail, Categories, Promotions, Compare, About, Contact, Faq, Legal, NotFound
```

## Mengurus produk dan promosi

- **Tambah produk:** salin satu entri dalam `src/data/products.js`, tukar `id`, `name`, `colours` (warna dan nombor model), `s` (harga setiap jenis servis) dan `url`. Tambah `SPEC.<id>` untuk saiz dan kelebihan. Letak gambar dalam `public/img`.
- **Harga:** `o` ialah harga biasa [5 tahun, 7 tahun], `q` jenis promosi, `s[].q` harga promosi. Harga kombo dikira dalam `src/lib/calc.js`: harga biasa − RM10 seunit bila 2 unit atau lebih; aircond: harga promo − RM10. Jalankan `npm test` selepas mengubah.
- **Promosi:** ubah tarikh dalam `src/data/promotions.js`. Selepas tarikh tamat, promosi hilang dan harga kembali ke harga biasa secara automatik.
- **Matikan Zero Deposit atau kelebihan lain:** tetapkan `enabled: false` dalam `src/data/benefits.js`.

## Sumber data dan hak cipta

Gaya laman mengikut lgsubscribe4u.my. Risalah rasmi LG Q1 di `public/img/flyers/` (hilang sendiri dari laman utama selepas 31 Mac 2027).

Harga: kad harga LG Subscribe Jan 2027 (V012027). Spesifikasi, nama produk dan gambar: lg.com/my. Foto ibu pejabat: LG Global Newsroom. Foto kedai: kenyataan akhbar LG Malaysia (Jun 2026). Semua gambar ialah hak cipta LG Electronics. Dapatkan kebenaran bertulis LG sebelum menggunakan laman ini secara komersial.

## Tiada admin dan pangkalan data

Data produk ialah fail dalam repo. Tiada papan pemuka admin kerana tiada pelayan yang perlu dilindungi. Jika perlu pengurusan melalui papan pemuka (Supabase), data dalam `src/data/` sedia dipindahkan ke jadual.
