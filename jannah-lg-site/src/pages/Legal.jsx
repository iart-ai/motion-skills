import Seo from '../components/Seo.jsx';
import { useLang } from '../context/Lang.jsx';
import { STORE } from '../data/store.js';

// Terma dan privasi laman ini sahaja (bukan perjanjian LG Subscribe). Tersedia dalam BM dan English.
const TERMS = {
  ms: [
    ['Tentang laman ini', `Laman ini dikendalikan oleh ${STORE.name} sebagai ejen LG Subscribe. Ia bukan laman rasmi LG Electronics. LG dan logo LG ialah tanda dagangan LG Electronics.`],
    ['Harga dan promosi', 'Harga diambil daripada senarai harga LG Subscribe dan boleh berubah tanpa notis. Promosi hanya terpakai dalam tempoh yang dinyatakan dan untuk produk serta pelan yang ditunjuk. Anggaran jumlah di laman ini ialah panduan, bukan tawaran muktamad.'],
    ['Permohonan dan kelulusan', 'Memilih produk atau menghantar pertanyaan tidak menjadikan anda pelanggan. Setiap permohonan disemak oleh LG dan kelulusan tidak dijamin. Syarat sebenar ialah perjanjian LG Subscribe yang anda tandatangani.'],
    ['Waranti dan servis', 'Waranti dan servis terpakai sepanjang tempoh langganan mengikut perjanjian LG Subscribe dan jenis pelan yang dipilih.'],
    ['Pertanyaan melalui WhatsApp', 'Butang dan borang di laman ini membuka WhatsApp dengan mesej siap. Mesej dihantar daripada akaun WhatsApp anda sendiri dan tertakluk kepada syarat WhatsApp.'],
    ['Gambar dan kandungan', 'Gambar produk, bangunan dan kedai ialah hak cipta LG Electronics dan digunakan untuk mempromosikan LG Subscribe. Jangan salin atau gunakan semula tanpa kebenaran pemiliknya.'],
    ['Perubahan', 'Terma ini boleh dikemas kini dari semasa ke semasa. Versi terkini sentiasa di halaman ini.'],
  ],
  en: [
    ['About this site', `This site is run by ${STORE.name} as an LG Subscribe agent. It is not the official LG Electronics website. LG and the LG logo are trademarks of LG Electronics.`],
    ['Prices and promotions', 'Prices come from the LG Subscribe price list and may change without notice. Promotions apply only within the stated period and to the products and plans shown. Totals on this site are a guide, not a final offer.'],
    ['Applications and approval', 'Choosing a product or sending an enquiry does not make you a customer. Every application is reviewed by LG and approval is not guaranteed. The real terms are in the LG Subscribe agreement you sign.'],
    ['Warranty and service', 'Warranty and service apply for the subscription period according to the LG Subscribe agreement and the plan type you choose.'],
    ['Enquiries via WhatsApp', 'The buttons and forms on this site open WhatsApp with a prepared message. The message is sent from your own WhatsApp account and is subject to WhatsApp’s terms.'],
    ['Images and content', 'Product, building and store photographs are copyright of LG Electronics and are used to promote LG Subscribe. Do not copy or reuse them without the owner’s permission.'],
    ['Changes', 'These terms may be updated from time to time. The latest version is always on this page.'],
  ],
};
const PRIVACY = {
  ms: [
    ['Apa yang kami kumpul', 'Laman ini tidak menyimpan data anda di pelayan. Borang pertanyaan hanya membina mesej WhatsApp daripada nama, nombor telefon, produk dan mesej yang anda taip, kemudian membuka WhatsApp di peranti anda.'],
    ['Apa yang disimpan di peranti anda', 'Pilihan bahasa dan senarai produk banding disimpan dalam storan pelayar anda supaya ia diingat. Anda boleh memadamnya dengan mengosongkan data laman di pelayar.'],
    ['Apa yang tidak kami minta', 'Jangan hantar nombor IC, maklumat bank atau kad bayaran melalui laman ini atau mesej pertama. Jannah akan memberitahu cara selamat untuk memohon.'],
    ['Perkhidmatan pihak ketiga', 'Peta Google dan fon Google dimuatkan daripada pelayan Google. WhatsApp dikendalikan oleh Meta dan tertakluk kepada dasar privasinya. Gambar produk dimuatkan daripada fail yang disimpan bersama laman ini.'],
    ['Hubungi kami', `Untuk soalan tentang privasi, WhatsApp ${STORE.manager} di ${STORE.whatsappDisplay}.`],
  ],
  en: [
    ['What we collect', 'This site does not store your data on a server. The enquiry form only builds a WhatsApp message from the name, phone number, product and message you type, then opens WhatsApp on your device.'],
    ['What is saved on your device', 'Your language choice and compare list are saved in your browser storage so they are remembered. You can remove them by clearing site data in your browser.'],
    ['What we do not ask for', 'Do not send IC numbers, bank details or payment card details through this site or the first message. Jannah will tell you the safe way to apply.'],
    ['Third-party services', 'Google Maps and Google Fonts load from Google’s servers. WhatsApp is run by Meta and is subject to its privacy policy. Product images load from files stored with this site.'],
    ['Contact us', `For privacy questions, WhatsApp ${STORE.manager} on ${STORE.whatsappDisplay}.`],
  ],
};

function Page({ kind, titleKey, path }) {
  const { t, lang } = useLang();
  const l = lang === 'ms' ? 'ms' : 'en';
  const body = (kind === 'terms' ? TERMS : PRIVACY)[l];
  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <Seo title={`${t(titleKey)} | LG Subscribe`} description={body[0][1]} path={path} />
      <span className="mb-3 block h-1.5 w-14 rounded-full bg-brand" aria-hidden="true" />
      <h1 className="text-3xl font-extrabold sm:text-5xl">{t(titleKey)}</h1>
      {(lang === 'zh' || lang === 'ta') && <p className="mt-4 rounded-xl bg-lg-grey p-4 text-sm text-lg-muted">{t('legal.fallback')}</p>}
      <div className="mt-8 grid gap-7">{body.map(([h, p]) => <section key={h}><h2 className="text-xl font-extrabold">{h}</h2><p className="mt-2 leading-relaxed text-lg-muted">{p}</p></section>)}</div>
    </div>
  );
}
export const Terms = () => <Page kind="terms" titleKey="nav.terms" path="/terms" />;
export const Privacy = () => <Page kind="privacy" titleKey="nav.privacy" path="/privacy" />;
