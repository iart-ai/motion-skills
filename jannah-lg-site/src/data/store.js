// Tetapan kedai. Tukar di sini; semua butang WhatsApp membaca fail ini.
// Boleh ditimpa dengan pemboleh ubah persekitaran VITE_WHATSAPP semasa build.
export const STORE = {
  brand: 'LG Subscribe Malaysia',
  name: 'LG Subscribe With Nurul Jannah',
  manager: 'Nurul Jannah',
  // Nombor yang menerima semua pertanyaan dari laman ini (format antarabangsa, tanpa +).
  whatsapp: import.meta.env.VITE_WHATSAPP || '60198997187',
  whatsappDisplay: '019-899 7187',
  // Talian kedai cawangan. Dipaparkan di halaman Hubungi.
  branch: {
    name: 'LG SUBSCRIBE KIPMALL BANGI',
    addressLines: ['Level 2, KipMall Bangi,', 'Bandar Baru Bangi, Selangor.'],
    hours: '10:00 AM – 10:00 PM',
    whatsapp: '60139097196',
    whatsappDisplay: '013-909 7196',
    website: 'https://www.lgkipmallbangi.com',
    mapQuery: 'KIP Mall Bangi, Bandar Baru Bangi, Selangor',
  },
  // Tambah pautan media sosial rasmi di sini. Kosong = tidak dipaparkan.
  social: [],
  siteUrl: import.meta.env.VITE_SITE_URL || 'https://nuruljannah-lg-subscribe-r4w0.netlify.app',
};
