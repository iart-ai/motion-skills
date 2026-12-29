// Kempen promosi. Tarikh diuji pada masa paparan: kempen tamat tidak ditunjuk dan harga promo kembali ke harga biasa.
// Sumber: kad harga LG Subscribe Jan 2027 (V012027). Semak terma terkini dengan LG sebelum mengubah.
export const PROMOS = [
  {
    id: 'q1',
    kind: 'monthly',
    badge: '88% OFF',
    start: '2026-12-17',
    end: '2027-03-31',
    title: { ms: 'Promosi Q1: sehingga 88% OFF yuran bulanan', en: 'Q1 Promotion: up to 88% OFF the monthly fee', zh: 'Q1 优惠：月费最高减 88%', ta: 'Q1 சலுகை: மாதாந்திரக் கட்டணத்தில் 88% வரை தள்ளுபடி' },
    body: {
      ms: 'Untuk produk terpilih, yuran bulanan dikurangkan 88% bagi beberapa bulan pertama (6, 8 atau 12 bulan ikut produk dan pelan), kemudian kembali ke harga biasa. Sesetengah produk mendapat potongan RM5, RM14 atau RM20 sebulan sepanjang kontrak.',
      en: 'On selected products the monthly fee is reduced by 88% for the first few months (6, 8 or 12 months depending on the product and plan), then returns to the regular price. Some products get RM5, RM14 or RM20 off a month for the whole contract.',
      zh: '部分产品前几个月（6、8或12个月，视产品和计划而定）月费减88%，之后恢复原价。部分产品在整个合约期内每月减RM5、RM14或RM20。',
      ta: 'தேர்ந்தெடுக்கப்பட்ட தயாரிப்புகளுக்கு முதல் சில மாதங்களுக்கு (தயாரிப்பு மற்றும் திட்டத்தைப் பொறுத்து 6, 8 அல்லது 12 மாதங்கள்) மாதாந்திரக் கட்டணத்தில் 88% குறைக்கப்படும்; பின்னர் வழக்கமான விலை. சில தயாரிப்புகளுக்கு ஒப்பந்த காலம் முழுவதும் மாதம் RM5, RM14 அல்லது RM20 குறையும்.',
    },
    terms: {
      ms: 'Sah 17 Disember 2026 hingga 31 Mac 2027. Terpakai pada produk dan pelan yang ditunjuk sahaja. Tertakluk kepada kelulusan dan perjanjian LG Subscribe.',
      en: 'Valid 17 December 2026 to 31 March 2027. Applies to the products and plans shown only. Subject to approval and the LG Subscribe agreement.',
      zh: '有效期：2026年12月17日至2027年3月31日。仅适用于所示产品和计划。须经审批并遵守 LG Subscribe 协议。',
      ta: '17 டிசம்பர் 2026 முதல் 31 மார்ச் 2027 வரை செல்லுபடியாகும். காட்டப்பட்ட தயாரிப்புகள் மற்றும் திட்டங்களுக்கு மட்டும். ஒப்புதல் மற்றும் LG Subscribe ஒப்பந்தத்திற்கு உட்பட்டது.',
    },
  },
  {
    id: 'combo',
    kind: 'combo',
    badge: 'RM10 OFF',
    start: null,
    end: null,
    title: { ms: 'Kombo: RM10 OFF setiap unit', en: 'Combo: RM10 OFF each unit', zh: '组合优惠：每台减 RM10', ta: 'காம்போ: ஒவ்வொரு அலகுக்கும் RM10 தள்ளுபடி' },
    body: {
      ms: 'Langgan 2 unit atau lebih (produk sama atau berbeza, baru atau tambah kepada langganan sedia ada) dan dapat RM10 OFF sebulan bagi setiap unit daripada harga biasa sehingga kontrak tamat. Untuk aircond, RM10 ditolak daripada harga promo.',
      en: 'Subscribe to 2 or more units (the same or different products, new or added to an existing subscription) and get RM10 OFF a month on each unit off the regular price until the contract ends. For air conditioners the RM10 comes off the promo price.',
      zh: '订阅2台或以上（同款或不同产品，新订阅或在现有订阅上追加），每台每月按原价减RM10，直到合约结束。冷气机则按优惠价减RM10。',
      ta: '2 அல்லது அதற்கு மேற்பட்ட அலகுகளுக்கு (ஒரே அல்லது வெவ்வேறு தயாரிப்புகள்) சந்தா பெறுங்கள்; ஒப்பந்தம் முடியும் வரை ஒவ்வொரு அலகுக்கும் வழக்கமான விலையிலிருந்து மாதம் RM10 குறையும். ஏர் கண்டிஷனருக்கு சலுகை விலையிலிருந்து RM10 குறையும்.',
    },
    terms: {
      ms: 'Sehingga ada pemberitahuan lanjut. Dikira berasingan daripada promosi Q1.',
      en: 'Until further notice. Calculated separately from the Q1 promotion.',
      zh: '至另行通知为止。与 Q1 优惠分开计算。',
      ta: 'அடுத்த அறிவிப்பு வரை. Q1 சலுகையிலிருந்து தனியாகக் கணக்கிடப்படும்.',
    },
  },
  {
    id: 'ohsem',
    kind: 'info',
    badge: '50% OFF',
    start: null,
    end: '2026-12-31',
    title: { ms: 'Ohsem 50%: separuh harga untuk produk terpilih', en: 'Ohsem 50%: half price on selected products', zh: 'Ohsem 50%：指定产品半价', ta: 'Ohsem 50%: தேர்ந்தெடுத்த தயாரிப்புகளுக்கு பாதி விலை' },
    body: {
      ms: '50% yuran langganan untuk bulan ke-1 hingga ke-9 bagi produk terpilih (contohnya sesetengah TV). Harga tepat bagi setiap model akan disahkan oleh Jannah.',
      en: '50% off subscription fees for months 1 to 9 on selected products (for example some TVs). Jannah will confirm the exact price for each model.',
      zh: '指定产品（例如部分电视）第1至第9个月订阅费减50%。每款型号的确切价格由 Jannah 确认。',
      ta: 'தேர்ந்தெடுத்த தயாரிப்புகளுக்கு (எ.கா. சில டிவிகள்) மாதம் 1 முதல் 9 வரை சந்தாக் கட்டணத்தில் 50% குறையும். ஒவ்வொரு மாடலுக்கான சரியான விலையை Jannah உறுதிப்படுத்துவார்.',
    },
    terms: {
      ms: 'Tamat 31 Disember 2026. Tidak dikira dalam kalkulator di laman ini.',
      en: 'Ends 31 December 2026. Not included in the calculator on this site.',
      zh: '2026年12月31日结束。本网站计算器未包含此优惠。',
      ta: '31 டிசம்பர் 2026 அன்று முடிவடைகிறது. இந்த தளத்தின் கணிப்பானில் சேர்க்கப்படவில்லை.',
    },
  },
  {
    id: 'tradein',
    kind: 'info',
    badge: 'Trade-In',
    start: null,
    end: null,
    title: { ms: 'Trade-In: 50% yuran bulan ke-1 hingga ke-12', en: 'Trade-In: 50% off months 1 to 12', zh: '以旧换新：第1至第12个月减50%', ta: 'Trade-In: மாதம் 1 முதல் 12 வரை 50% குறைவு' },
    body: {
      ms: 'Tukar barang lama anda untuk produk LG Subscribe terpilih dan dapat 50% OFF yuran bulan ke-1 hingga ke-12. Kelayakan barang lama disemak oleh LG.',
      en: 'Trade in your old appliance for a selected LG Subscribe product and get 50% off the fee for months 1 to 12. LG checks whether your old appliance qualifies.',
      zh: '以旧电器换取指定 LG Subscribe 产品，第1至第12个月费用减50%。旧电器是否符合资格由 LG 审核。',
      ta: 'உங்கள் பழைய சாதனத்தை தேர்ந்தெடுத்த LG Subscribe தயாரிப்புடன் மாற்றினால் மாதம் 1 முதல் 12 வரை கட்டணத்தில் 50% குறையும். பழைய சாதனம் தகுதியானதா என்பதை LG சரிபார்க்கும்.',
    },
    terms: {
      ms: 'Sehingga ada pemberitahuan lanjut. Tidak dikira dalam kalkulator di laman ini. Tertakluk kepada syarat LG.',
      en: 'Until further notice. Not included in the calculator on this site. Subject to LG conditions.',
      zh: '至另行通知为止。本网站计算器未包含此优惠。须符合 LG 条件。',
      ta: 'அடுத்த அறிவிப்பு வரை. இந்த தளத்தின் கணிப்பானில் சேர்க்கப்படவில்லை. LG நிபந்தனைகளுக்கு உட்பட்டது.',
    },
  },
];

const ymd = (d) => d.toLocaleDateString('en-CA'); // tarikh tempatan YYYY-MM-DD
export const todayStr = () => ymd(new Date());
export const isActive = (p, today = todayStr()) => (!p.start || p.start <= today) && (!p.end || today <= p.end);
export const activePromos = (today = todayStr()) => PROMOS.filter((p) => isActive(p, today));
export const promoById = (id) => PROMOS.find((p) => p.id === id);
