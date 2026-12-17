// Tetapan kedai. Tukar di sini; semua butang WhatsApp membaca fail ini.
// Boleh ditimpa dengan pemboleh ubah persekitaran VITE_WHATSAPP semasa build.
export const STORE = {
  brand: 'LG Subscribe Malaysia',
  name: 'LG Subscribe With Nurul Jannah',
  manager: 'Nurul Jannah',
  // Nombor yang menerima semua pertanyaan dari laman ini (format antarabangsa, tanpa +).
  whatsapp: import.meta.env?.VITE_WHATSAPP || '60198997187',
  whatsappDisplay: '019-899 7187',
  // Kedai cawangan. Dipaparkan di halaman Hubungi. WhatsApp sama dengan nombor utama.
  branch: {
    name: 'LG SUBSCRIBE',
    addressLines: ['Level 30, Mercu Aspire 3, Jalan Bangsar,', 'KL Eco City, 59200 Kuala Lumpur,', 'Wilayah Persekutuan Kuala Lumpur'],
    street: 'Level 30, Mercu Aspire 3, Jalan Bangsar, KL Eco City',
    locality: 'Kuala Lumpur', postalCode: '59200', region: 'Wilayah Persekutuan Kuala Lumpur',
    hours: '10:00 AM – 10:00 PM',
    // Kosongkan website jika tiada; barisnya tidak dipaparkan.
    website: '',
    mapQuery: 'Level 30, Mercu Aspire 3, Jalan Bangsar, KL Eco City, 59200 Kuala Lumpur',
    // Tempat Google Maps pilihan pemilik (untuk butang Buka dalam Maps).
    mapLink: 'https://www.google.com/maps?ftid=0x31cc4b0065caf8b3:0x8a7333cc83907bc3&hl=en&gl=my',
  },
  // Tambah pautan media sosial rasmi di sini. Kosong = tidak dipaparkan.
  social: [],
  siteUrl: import.meta.env?.VITE_SITE_URL || 'https://nuruljannah-lg-subscribe-r4w0.netlify.app',
};
