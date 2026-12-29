// Data produk LG Subscribe. Harga dari kad harga LG Subscribe Jan 2027; spesifikasi dari lg.com/my.
// Tukar harga atau tambah produk di fail ini sahaja. UI tidak mengandungi harga.
// o = harga biasa [pelan 5 tahun, pelan 7 tahun]; q = jenis promo Q1 [5 tahun, 7 tahun]; s[].q = harga promo; s[].c = harga kombo (RM10 OFF).
import gallery from './gallery.json' with { type: 'json' };

export const CATS = ['water', 'fridge', 'washer', 'washtower', 'ac', 'air', 'tv'];
export const TYPES = {
  wd516: 'tankless', wd518: 'objet', wu525: 'atomu',
  as10: 'floor360', as65: 'floor360', as55: 'floor360', as60h: 'floor360', as30: 'compact', as25: 'cat', as60w: 'wallfit',
  f2515: 'frontload', fx1412: 'frontload', fx1411: 'frontload', wt1410: 'washtower', wt2520: 'washtower', rx10: 'dryer', prx10: 'dryer',
  g22: 'frenchdoor', jbqrc: 'frenchdoor', hbgv: 'frenchdoor', j257: 'sidebyside', b257: 'sidebyside', x257: 'sidebyside', l257: 'sidebyside', f452: 'topfreezer', b312: 'topfreezer',
  ac09: 'premium', ac12: 'premium', ac18: 'premium', ac24: 'premium', acai15: 'dualcool', acai25: 'dualcool',
  nu50: 'nano', nu55: 'nano', nu65: 'nano', 'nu845-65': 'nano', 'nu845-75': 'nano', qned55: 'qned', qned65: 'qned', qned75: 'qned', stanbyme: 'stanbyme',
};
// Produk baharu 2026 mengikut nama produk di lg.com/my
export const NEW_2026 = ['as30', 'as55', 'as60w', 'acai15', 'acai25', 'nu50', 'nu55', 'nu65', 'nu845-65', 'nu845-75', 'qned55', 'qned65', 'qned75', 'stanbyme', 'jbqrc', 'fx1411', 'rx10', 'prx10'];
// Susunan "Pilihan Utama"
export const FEATURED = ['wd518', 'j257', 'jbqrc', 'wt2520', 'ac12', 'as10', 'nu65', 'b257', 'f2515', 'wd516', 'as30', 'qned65'];
const pct = (m) => ({ t: 'pct', m });          // 88% OFF untuk m bulan pertama
  const off = (rm) => ({ t: 'off', rm });        // RMx OFF sebulan sepanjang kontrak
  const R6 = 'sv.r6', C6 = 'sv.c6', S = 'sv.self';
  const R12 = 'sv.r12', R24 = 'sv.r24';
  // c pada kad harga hanya dipakai untuk kiraan banner; harga kombo dikira dalam lib/calc.js.
  const svc = (n, o, q, c) => ({ n, o, q, c });
  const LG = 'https://www.lg.com/my/';


  

  const WP = (a, b, c) => [svc(R6, ...a), svc(C6, ...b), svc(S, ...c)];
  const AP = (a, b) => [svc(R12, ...a), svc(S, ...b)];
  const AC = (r6, r12) => [svc(R6, [r6, null], [r6 - 5, null], [r6 - 10, null]), svc(R12, [r12, null], [r12 - 5, null], [r12 - 10, null])];
  const TVW = (o) => [svc('sv.warr', [o, null], null, [o - 10, null])];

export const P = [
    // Penapis air: 88% OFF 8 bulan (5 tahun) / 12 bulan (7 tahun)
    { id: 'wd516', cat: 'water', name: 'PuriCare™ ATOM 4-WARDS+', img: 'wd516',
      colours: [['Navy', 'WD516AN.ACNRLML'], ['Putih', 'WD516AN.AEWRLML'], ['Silver', 'WD516AN.ASLRLML']],
      url: LG + 'water-purifiers/water-purifiers/wd516an/', q: [pct(8), pct(12)],
      s: WP([[120, 90], [14, 11], [110, 80]], [[110, 80], [13, 10], [100, 70]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'wd518', cat: 'water', name: 'PuriCare™ Objet ATOM V', img: 'wd518',
      colours: [['Beige', 'WD518AN.ABGRLML'], ['Mint', 'WD518AN.ACMRLML'], ['Kelabu', 'WD518AN.ACGRLML'], ['Pink', 'WD518AN.APKRLML'], ['Biru', 'WD518AN.ALBRLML']],
      url: LG + 'lg-subscribe/water-purifiers/wd518an-apkrlml/lgsubscribe/', q: [pct(8), pct(12)],
      s: WP([[120, 90], [14, 11], [110, 80]], [[110, 80], [13, 10], [100, 70]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'wu525', cat: 'water', name: 'PuriCare™ ATOM U', img: 'wu525',
      colours: [['Hitam', 'WU525BS.ABKRLML'], ['Silver', 'WU525BS.ASLRLML']],
      url: LG + 'lg-subscribe/water-purifiers/wu525bs-abkrlml/lgsubscribe/', q: [pct(8), pct(12)],
      s: WP([[160, 130], [19, 16], [150, 120]], [[150, 120], [18, 14], [140, 110]], [[140, 110], [17, 13], [130, 100]]) },

    // Penulen udara: 88% OFF 6 bulan (5 tahun) / 8 bulan (7 tahun)
    { id: 'as10', cat: 'air', name: 'PuriCare™ 360° Alpha Pet Double', img: 'as10',
      colours: [['Beige', 'AS10GDBY0.AML']], url: LG + 'lg-subscribe/air-purifiers/as10gdby0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[155, 125], [19, 15], [145, 115]], [[135, 105], [16, 13], [125, 95]]) },
    { id: 'as65', cat: 'air', name: 'PuriCare™ 360° Alpha Pet Single', img: 'as65',
      colours: [['Beige', 'AS65GDBY0.AML']], url: LG + 'lg-subscribe/air-purifiers/as65gdby0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[125, 95], [15, 11], [115, 85]], [[105, 75], [13, 9], [95, 65]]) },
    { id: 'as55', cat: 'air', name: 'PuriCare™ 360° AeroBooster', img: 'as55',
      colours: [['Sand Beige', 'AS55GGSY0.AML']], url: LG + 'lg-subscribe/air-purifiers/as55ggsy0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[120, 90], [14, 11], [110, 80]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'as30', cat: 'air', name: 'PuriCare™ AeroMini', img: 'as30',
      colours: [['Putih', 'AS30GGW10.AML']], url: LG + 'lg-subscribe/air-purifiers/as30ggw10/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[70, 50], [8, 6], [60, 40]], [[60, 40], [7, 5], [50, 30]]) },
    { id: 'as25', cat: 'air', name: 'PuriCare™ AeroCatTower', img: 'as25',
      colours: [['Clay Brown', 'AS25GCBZ0.AML']], url: LG + 'lg-subscribe/air-purifiers/as25gcbz0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[120, 90], [14, 11], [110, 80]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'as60h', cat: 'air', name: 'PuriCare™ 360° HIT', img: 'as60h',
      colours: [['Putih', 'AS60GHBT0.AML']], url: LG + 'lg-subscribe/air-purifiers/as60ghbt0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[105, 75], [13, 9], [95, 65]], [[85, 55], [10, 7], [75, 45]]) },
    { id: 'as60w', cat: 'air', name: 'PuriCare™ WallFit', img: 'as60w',
      colours: [['Calming Beige', 'AS60GLSG0.AML']], url: LG + 'air-purifiers/as60glsg0/', q: [pct(6), pct(8)],
      s: AP([[110, 80], [13, 10], [100, 70]], [[90, 60], [11, 7], [80, 50]]) },

    // Mesin basuh & pengering
    { id: 'f2515', cat: 'washer', name: 'Washer Dryer 15/8kg AI DD™', img: 'f2515',
      colours: [['Essence Graphite', 'F2515RNTKAR.AEBREML'], ['Essence Graphite (CE)', 'F2515RNEG.AEGREML']],
      url: LG + 'lg-subscribe/washer-dryers/f2515rntkar/lgsubscribe/', q: [off(20), off(20)],
      s: [svc(R6, [140, 120], [120, 100], [130, 110]), svc(C6, [130, 110], [110, 90], [120, 100])] },
    { id: 'fx1412', cat: 'washer', name: 'Front Load Washer 12kg', img: null,
      colours: [['Standard', 'FX1412S5GR.AEGREML']], url: LG + 'lg-subscribe/washer-dryers/', q: [off(20), off(14)],
      s: [svc(R6, [110, 90], [90, 76], [100, 80]), svc(C6, [90, 70], [70, 56], [80, 60])] },
    { id: 'fx1411', cat: 'washer', name: 'Washer Dryer 11/7kg AI Wash', img: 'fx1411',
      colours: [['Essence White', 'FX1411R5WR.AGWREML']], url: LG + 'lg-subscribe/washer-dryers/fx1411r5wr/lgsubscribe/', q: [pct(6), pct(8)],
      s: [svc(R6, [115, 95], [14, 11], [105, 85]), svc(C6, [95, 75], [11, 9], [85, 65])] },
    { id: 'wt1410', cat: 'washtower', name: 'WashTower™ 14/10kg', img: 'wt1410',
      colours: [['Hitam', 'WT1410NHB.APBRQML'], ['Beige/Green (CE)', 'WT1410NHEG.ABGRQML']],
      url: LG + 'lg-subscribe/washer-dryers/wt1410nhb/lgsubscribe/', q: [pct(6), pct(8)],
      s: [svc(R6, [199, 179], [24, 21], [189, null]), svc(C6, [189, 169], [23, 20], [179, null])] },
    { id: 'wt2520', cat: 'washtower', name: 'Objet WashTower™ 25/20kg', img: 'wt2520',
      colours: [['Beige/Green', 'WT2520NHEGR.ABGREML'], ['Hitam (CE)', 'WT2520NHBA.ABLREML']],
      url: LG + 'lg-subscribe/washer-dryers/wt2520nhegr/lgsubscribe/', q: [pct(6), pct(8)],
      s: [svc(R6, [280, 260], [34, 31], [270, null]), svc(C6, [270, 250], [32, 30], [260, null])] },
    { id: 'rx10', cat: 'washer', name: 'Heat Pump Dryer 10kg', img: 'rx10',
      colours: [['Matte Black', 'RX10VHP3KR.BEBREML'], ['Matte Black (CE)', 'RX10VHP3K.AEBREML'], ['Essence White', 'RX10VHP3WR.BGWREML']],
      url: LG + 'lg-subscribe/washer-dryers/rx10vhp3kr/lgsubscribe/', q: [pct(6), null],
      s: [svc(R6, [140, null], [17, null], [130, null]), svc(C6, [130, null], [16, null], [120, null])] },
    { id: 'prx10', cat: 'washer', name: 'Dryer 10kg + Stacking Kit', img: 'rx10',
      colours: [['Standard', 'PRX10VHP3KR.APTO']], url: LG + 'lg-subscribe/washer-dryers/rx10vhp3kr/lgsubscribe/', q: [pct(6), null],
      s: [svc(R6, [146, null], [18, null], [136, null]), svc(C6, [136, null], [17, null], [126, null])] },

    // Peti sejuk
    { id: 'g22', cat: 'fridge', name: '508L French Door InstaView™', img: 'g22',
      colours: [['Matte Black', 'GC-G22FFQAB.AEPRLML']], url: LG + 'lg-subscribe/refrigerators/gc-g22ffqab/lgsubscribe/', q: [pct(6), null],
      s: [svc(R12, [180, null], [22, null], [170, null]), svc(R24, [160, null], [19, null], [150, null])] },
    { id: 'jbqrc', cat: 'fridge', name: '580L French Door Matte Black', img: 'jbqrc',
      colours: [['Matte Black', 'GXJB18JBQRC.AEPRLMZ']], url: LG + 'lg-subscribe/refrigerators/gxjb18jbqrc/lgsubscribe/', q: [off(14), off(14)],
      s: [svc(R12, [140, 120], [126, 106], [130, 110]), svc(R24, [120, 100], [106, 86], [110, 90])] },
    { id: 'hbgv', cat: 'fridge', name: '580L French Door Black Glass', img: null,
      colours: [['Black Glass', 'GXJB18HBGVR.ABMRLMZ'], ['Black Glass (CE)', 'GXJB18HBGVC.AQQRLMZ']], url: LG + 'lg-subscribe/refrigerators/', q: [off(14), off(14)],
      s: [svc(R12, [149, 129], [135, 115], [139, 119]), svc(R24, [129, 109], [115, 95], [119, 99])] },
    { id: 'j257', cat: 'fridge', name: '635L Side-by-Side Matte Black', img: 'j257',
      colours: [['Matte Black', 'GC-J257SQNW.AMCRLML']], url: LG + 'lg-subscribe/refrigerators/gc-j257sqnw/lgsubscribe/', q: [pct(6), null],
      s: [svc(R12, [153, null], [18, null], [143, null]), svc(R24, [133, null], [16, null], [123, null])] },
    { id: 'b257', cat: 'fridge', name: '664L Side-by-Side Prime Silver', img: 'b257',
      colours: [['Prime Silver', 'GC-B257KLJR.APYRLML']], url: LG + 'lg-subscribe/refrigerators/gc-b257kljr/lgsubscribe/', q: [pct(8), pct(12)],
      s: [svc(R12, [125, 105], [15, 13], [115, 95]), svc(R24, [105, 85], [13, 10], [95, 75])] },
    { id: 'x257', cat: 'fridge', name: '674L Side-by-Side InstaView™', img: 'x257',
      colours: [['Matte Black', 'GC-X257CQES.AMCRLML']], url: LG + 'refrigerators/instaview-refrigerators/gc-x257cqes/', q: [pct(6), null],
      s: [svc(R12, [210, null], [26, null], [200, null]), svc(R24, [190, null], [23, null], [180, null])] },
    { id: 'l257', cat: 'fridge', name: '635L Side-by-Side Beige White', img: 'l257',
      colours: [['Beige White', 'GC-L257KQKW.AEERLML']], url: LG + 'refrigerators/side-by-side-refrigerators/gc-l257kqkw/', q: [pct(6), pct(8)],
      s: [svc(R12, [140, 120], [17, 15], [130, 110]), svc(R24, [120, 100], [15, 12], [110, 90])] },
    { id: 'f452', cat: 'fridge', name: '493L Top Freezer', img: 'f452',
      colours: [['Matte Black', 'GN-F452PQAK.AEPRLML']], url: LG + 'lg-subscribe/refrigerators/gn-f452pqak/lgsubscribe/', q: [pct(6), null],
      s: [svc(R12, [100, null], [12, null], [90, null]), svc(R24, [80, null], [10, null], [70, null])] },
    { id: 'b312', cat: 'fridge', name: 'Top Freezer GN-B312', img: null,
      colours: [['Hitam', 'GN-B312PQJB.AEPRLML']], url: LG + 'lg-subscribe/refrigerators/', q: [null, null],
      s: [svc(R12, [90, null], null, [80, null]), svc(R24, [80, null], null, [70, null])] },

    // Penghawa dingin: RM5 OFF sepanjang kontrak (5 tahun)
    { id: 'ac09', cat: 'ac', name: 'Dual Inverter Premium 1.0HP', img: 'ac-prem',
      colours: [['Standard', 'S3-Q09JAYPP.ATWGSE1'], ['Standard (CE)', 'S3-Q09JAYPP.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q09jaypp/lgsubscribe/', q: [off(5), null], s: AC(100, 80) },
    { id: 'ac12', cat: 'ac', name: 'Dual Inverter Premium 1.5HP', img: 'ac-prem',
      colours: [['Standard', 'S3-Q12JAYPP.ATWGSE1'], ['Standard (CE)', 'S3-Q12JAYPP.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q12jaypp/lgsubscribe/', q: [off(5), null], s: AC(110, 90) },
    { id: 'ac18', cat: 'ac', name: 'Dual Inverter Premium 2.0HP', img: 'ac-prem2',
      colours: [['Standard', 'S3-Q18KAYPA.ATWGSE1'], ['Standard (CE)', 'S3-Q18KAYPA.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q18kaypa/lgsubscribe/', q: [off(5), null], s: AC(130, 110) },
    { id: 'ac24', cat: 'ac', name: 'Dual Inverter Premium 2.5HP', img: 'ac-prem2',
      colours: [['Standard', 'S3-Q24KLYPA.ATWGSE1'], ['Standard (CE)', 'S3-Q24KLYPA.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q24klypa/lgsubscribe/', q: [off(5), null], s: AC(140, 120) },
    { id: 'acai15', cat: 'ac', name: 'DUALCOOL AI 1.5HP', img: 'ac-ai',
      colours: [['Standard', 'S3-Q120AGZB.ATWGSE1']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q120agzb/lgsubscribe/', q: [off(5), null], s: AC(115, 95) },
    { id: 'acai25', cat: 'ac', name: 'DUALCOOL AI 2.5HP', img: 'ac-ai',
      colours: [['Standard', 'S3-Q2412GZC.ATWFSE1']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q2412gzc/lgsubscribe/', q: [off(5), null], s: AC(145, 125) },

    // TV: harga biasa (tiada promo Q1)
    { id: 'nu50', cat: 'tv', name: '50" NANO 4K UHD AI NU86', img: 'nu50', colours: [['Standard', '50NU865BPSA.ATS']], url: LG + 'lg-subscribe/tvs/50nu865bpsa/lgsubscribe/', q: [null, null], s: TVW(60) },
    { id: 'nu55', cat: 'tv', name: '55" NANO 4K UHD AI NU86', img: 'nu55', colours: [['Standard', '55NU865BPSA.ATS']], url: LG + 'lg-subscribe/tvs/55nu865bpsa/lgsubscribe/', q: [null, null], s: TVW(65) },
    { id: 'nu65', cat: 'tv', name: '65" NANO 4K UHD AI NU86', img: 'nu65', colours: [['Standard', '65NU865BPSA.ATS']], url: LG + 'lg-subscribe/tvs/65nu865bpsa/lgsubscribe/', q: [null, null], s: TVW(80) },
    { id: 'nu845-65', cat: 'tv', name: '65" NANO 4K UHD AI NU84', img: 'nu845', colours: [['Standard (CE)', '65NU845BPSB.ATS']], url: LG + 'tv-soundbars/nano-4k-uhd/65nu845bpsb/', q: [null, null], s: TVW(80) },
    { id: 'nu845-75', cat: 'tv', name: '75" NANO 4K UHD AI NU84', img: 'nu845', colours: [['Standard (CE)', '75NU845BPSB.ATS']], url: LG + 'tv-soundbars/nano-4k-uhd/75nu845bpsb/', q: [null, null], s: TVW(110) },
    { id: 'qned55', cat: 'tv', name: '55" QNED evo AI Mini LED', img: 'qned', colours: [['Standard', '55QNED87BSA.ATS']], url: LG + 'lg-subscribe/tvs/55qned87bsa/lgsubscribe/', q: [null, null], s: TVW(100) },
    { id: 'qned65', cat: 'tv', name: '65" QNED evo AI Mini LED', img: 'qned', colours: [['Standard', '65QNED87BSA.ATS']], url: LG + 'lg-subscribe/tvs/65qned87bsa/lgsubscribe/', q: [null, null], s: TVW(115) },
    { id: 'qned75', cat: 'tv', name: '75" QNED evo AI Mini LED', img: 'qned', colours: [['Standard', '75QNED87BSA.ATS']], url: LG + 'lg-subscribe/tvs/75qned87bsa/lgsubscribe/', q: [null, null], s: TVW(170) },
    { id: 'stanbyme', cat: 'tv', name: '32" StanbyME 2 Max', img: 'stanbyme',
      colours: [['Standard', '32LX6BDGA.ATSZ']], url: LG + 'lifestyle-screens/StanbyME/32lx6bdga/', q: [off(10), null],
      s: [svc('sv.visit', [129, null], [119, null], [119, null])] },
  ];


  // Saiz (sz: [kunci, nilai]) dan kelebihan (u: id dalam i18n.js). Semua dari halaman produk lg.com/my.
  const mm = (a, b, c) => `${a} × ${b} × ${c} mm`;
const SPEC = {
    wd516: { sz: [['dim', mm(170, 419, 410)]], u: ['w4stage', 'wInst', 'wHot', 'wInv'] },
    wd518: { sz: [['dim', mm(168, 398, 400)]], u: ['wFilt9', 'wHot', 'wVoice', 'wInv'] },
    wu525: { sz: [['dim', mm(170, 420, 410)]], u: ['wFiltU', 'wSter', 'wHot', 'wInv'] },
    as10: { sz: [['area', '104 m²'], ['dim', mm(377, 1100, 377)], ['wt', '20.6 kg']], u: ['a360', 'aPet', 'aAllergy', 'aUV'] },
    as65: { sz: [['area', '61.2 m²'], ['dim', mm(347, 612, 347)], ['wt', '12.5 kg']], u: ['a360', 'aPet', 'aAllergy', 'aUV'] },
    as55: { sz: [['area', '52.8 m²'], ['dim', mm(240, 997, 240)], ['wt', '9.3 kg']], u: ['a360', 'aPet', 'aUV', 'aMood'] },
    as30: { sz: [['area', '27 m²'], ['dim', mm(250, 360, 250)], ['wt', '2.8 kg']], u: ['aMini', 'aMulti', 'aInd', 'thinq'] },
    as25: { sz: [['area', '24.8 m²'], ['dim', mm(710, 800, 422)], ['wt', '11.6 kg']], u: ['aCat', 'aCatTrack', 'aUV', 'a360'] },
    as60h: { sz: [['area', '62 m²'], ['dim', mm(315, 511, 315)], ['wt', '6.75 kg']], u: ['a360', 'aPet', 'aAllergy', 'aSens'] },
    as60w: { sz: [['area', '59.4 m²'], ['dim', mm(560, 540, 180)], ['wt', '9.5 kg']], u: ['aWall', 'aFilt3', 'aSens', 'thinq'] },
    f2515: { sz: [['wash', '15 kg'], ['dry', '8 kg']], u: ['lAIDD', 'lTurbo', 'lNoise', 'lDrum'] },
    fx1412: { sz: [['wash', '12 kg']], u: [] },
    fx1411: { sz: [['wash', '11 kg'], ['dry', '7 kg']], u: ['lAIWash', 'lTurbo360', 'lSteam'] },
    wt1410: { sz: [['wash', '14 kg'], ['dry', '10 kg'], ['dim', mm(600, 1655, 660)], ['wt', '128 kg']], u: ['lStack', 'lAIWash', 'lPair', 'lDuvet'] },
    wt2520: { sz: [['wash', '25 kg'], ['dry', '20 kg']], u: ['lStack', 'lAllergy', 'lHour', 'lPair'] },
    rx10: { sz: [['dry', '10 kg'], ['dim', mm(600, 850, 660)], ['wt', '55 kg']], u: ['lHP', 'lAIDry', 'lLint', 'lCond'] },
    prx10: { sz: [['dry', '10 kg']], u: ['lHP', 'lKit', 'lCond'] },
    g22: { sz: [['cap', '508 L'], ['dim', mm(835, 1787, 730)], ['wt', '126 kg']], u: ['fIV', 'fLinear', 'fDisp', 'fHyg'] },
    jbqrc: { sz: [['cap', '580 L'], ['dim', mm(835, 1860, 696)], ['wt', '93 kg']], u: ['fZero', 'fDoorCool', 'fHyg', 'fInv'] },
    hbgv: { sz: [['cap', '580 L']], u: ['fFitMax', 'fSide4', 'fZero'] },
    j257: { sz: [['cap', '635 L'], ['dim', mm(913, 1790, 735)], ['wt', '121 kg']], u: ['fLinear7', 'fUVnozzle', 'fInv10', 'fDID'] },
    b257: { sz: [['cap', '664 L'], ['dim', mm(913, 1790, 735)], ['wt', '101 kg']], u: ['fLinear', 'fInv', 'fFast', 'fDeo'] },
    x257: { sz: [['cap', '674 L'], ['dim', mm(913, 1790, 735)], ['wt', '130 kg']], u: ['fIV', 'fDID', 'fAutoIce', 'fInv'] },
    l257: { sz: [['cap', '635 L'], ['dim', mm(913, 1790, 735)], ['wt', '105 kg']], u: ['fDisp3', 'fInv10'] },
    f452: { sz: [['cap', '493 L'], ['dim', mm(700, 1845, 725)], ['wt', '73 kg']], u: ['fDisp2', 'fEnergy4', 'fInv', 'fLinear'] },
    b312: { sz: [], u: [] },
    ac09: { sz: [['hp', '1.0 HP']], u: ['cWarr', 'cIon', 'cDust', 'cClean'] },
    ac12: { sz: [['hp', '1.5 HP']], u: ['cWarr', 'cFast', 'cVolt', 'cThinQ'] },
    ac18: { sz: [['hp', '2.0 HP']], u: ['cWarr', 'cDust', 'cClean', 'cFast'] },
    ac24: { sz: [['hp', '2.5 HP']], u: ['cWarr', 'cFast', 'cVolt', 'cThinQ'] },
    acai15: { sz: [['hp', '1.5 HP'], ['idu', `${mm(799, 307, 235)} · 9.2 kg`], ['odu', `${mm(717, 495, 230)} · 20 kg`]], u: ['cAI', 'cDual', 'cPlasma', 'cStar'] },
    acai25: { sz: [['hp', '2.5 HP']], u: ['cAI', 'cPlasma', 'cDust', 'cSoft'] },
    nu50: { sz: [['scr', '50″']], u: ['tv4k', 'tvA7', 'tvHdmi', 'tvRemote'] },
    nu55: { sz: [['scr', '55″']], u: ['tv4k', 'tvA7', 'tvHdmi', 'tvRemote'] },
    nu65: { sz: [['scr', '65″'], ['dim', mm(1447, 901, 269)], ['wt', '14.1 kg']], u: ['tv4k', 'tvA7', 'tvHdmi', 'tvRemote'] },
    'nu845-65': { sz: [['scr', '65″'], ['dim', mm(1447, 903, 269)], ['wt', '14.2 kg']], u: ['tv4k', 'tvA7', 'tvSnd', 'tvRemote'] },
    'nu845-75': { sz: [['scr', '75″']], u: ['tv4k', 'tvA7', 'tvSnd', 'tvRemote'] },
    qned55: { sz: [['scr', '55″'], ['dim', mm(1236, 786, 260)], ['wt', '18.9 kg']], u: ['tv4k', 'tvMini', 'tvA8', 'tvSnd11'] },
    qned65: { sz: [['scr', '65″'], ['dim', mm(1456, 909, 285)], ['wt', '25.3 kg']], u: ['tv4k', 'tvMini', 'tvA8', 'tvSnd11'] },
    qned75: { sz: [['scr', '75″'], ['dim', mm(1677, 1042, 370)], ['wt', '41 kg']], u: ['tv4k', 'tvMini', 'tvA8', 'tvSnd11'] },
    stanbyme: { sz: [['scr', '32″'], ['dim', mm(724, 1308, 420)], ['wt', '20.3 kg']], u: ['tvMov', 'tv4k', 'tvA8', 'tvSide'] },
  };
P.forEach((p) => Object.assign(p, SPEC[p.id]));

// Ciri untuk penapis, dikira daripada senarai kelebihan produk.
export const FEATURE_TAGS = {
  inverter: ['fInv', 'fInv10', 'wInv', 'lHP'],
  ai: ['lAIDD', 'lAIWash', 'lAIDry', 'cAI', 'tvA7', 'tvA8'],
  pet: ['aPet', 'aCat'],
  dispenser: ['fDisp', 'fDisp2', 'fDisp3', 'wInst'],
  allergy: ['aAllergy', 'lAllergy'],
  uv: ['aUV', 'fUVnozzle', 'wSter'],
  warranty10: ['cWarr', 'fInv10', 'wInv'],
};
export const FEATURE_IDS = Object.keys(FEATURE_TAGS);

P.forEach((p, i) => {
  p.promo = p.id === 'stanbyme' ? null : 'q1'; // StanbyME: potongan RM10 "sehingga ada pemberitahuan lanjut"
  p.order = i;
  p.type = TYPES[p.id];
  p.isNew = NEW_2026.includes(p.id);
  p.thumb = p.img ? `/img/${p.img}.jpg` : null;
  const g = (gallery[p.id] || []).map((f) => `/img/p/${f}`);
  p.images = g.length ? g : p.thumb ? [p.thumb] : [];
  p.feat = FEATURE_IDS.filter((f) => p.u.some((u) => FEATURE_TAGS[f].includes(u)));
});

export const byId = Object.fromEntries(P.map((p) => [p.id, p]));
