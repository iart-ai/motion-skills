// Harga dari kad harga LG Subscribe Jan 2027. Promo Q1: 17/12/2026 - 31/03/2027.
// o = harga biasa [5 tahun, 7 tahun], q = harga promo Q1, c = harga kombo (RM10 OFF). null = tiada.
(function (root) {
  const pct = (m) => ({ t: 'pct', m });          // 88% OFF untuk m bulan pertama
  const off = (rm) => ({ t: 'off', rm });        // RMx OFF sebulan sepanjang kontrak
  const R6 = 'Servis berkala setiap 6 bulan', C6 = 'Servis gabungan (6/12 bulan)', S = 'Servis sendiri';
  const R12 = 'Servis berkala setiap 12 bulan', R24 = 'Servis berkala setiap 24 bulan';
  const svc = (n, o, q, c) => ({ n, o, q, c });
  const LG = 'https://www.lg.com/my/';

  const CATS = [
    ['water', 'Penapis Air'], ['air', 'Penulen Udara'], ['laundry', 'Mesin Basuh & Pengering'],
    ['fridge', 'Peti Sejuk'], ['ac', 'Penghawa Dingin'], ['tv', 'TV'],
  ];

  const WP = (a, b, c) => [svc(R6, ...a), svc(C6, ...b), svc(S, ...c)];
  const AP = (a, b) => [svc(R12, ...a), svc(S, ...b)];
  const AC = (r6, r12) => [svc(R6, [r6, null], [r6 - 5, null], [r6 - 10, null]), svc(R12, [r12, null], [r12 - 5, null], [r12 - 10, null])];
  const TVW = (o) => [svc('Waranti penuh, tanpa servis', [o, null], null, [o - 10, null])];

  const P = [
    // Penapis air: 88% OFF 8 bulan (5 tahun) / 12 bulan (7 tahun)
    { id: 'wd516', cat: 'water', name: 'PuriCare™ ATOM 4-WARDS+', desc: 'Penapis air tanpa tangki, 4 peringkat penapisan. Panas, sejuk dan biasa.', img: 'wd516',
      colours: [['Navy', 'WD516AN.ACNRLML'], ['Putih', 'WD516AN.AEWRLML'], ['Silver', 'WD516AN.ASLRLML']],
      url: LG + 'water-purifiers/water-purifiers/wd516an/', q: [pct(8), pct(12)],
      s: WP([[120, 90], [14, 11], [110, 80]], [[110, 80], [13, 10], [100, 70]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'wd518', cat: 'water', name: 'PuriCare™ Objet ATOM V', desc: 'Penapis air Objet Collection dalam 5 warna lembut.', img: 'wd518',
      colours: [['Beige', 'WD518AN.ABGRLML'], ['Mint', 'WD518AN.ACMRLML'], ['Kelabu', 'WD518AN.ACGRLML'], ['Pink', 'WD518AN.APKRLML'], ['Biru', 'WD518AN.ALBRLML']],
      url: LG + 'lg-subscribe/water-purifiers/wd518an-apkrlml/lgsubscribe/', q: [pct(8), pct(12)],
      s: WP([[120, 90], [14, 11], [110, 80]], [[110, 80], [13, 10], [100, 70]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'wu525', cat: 'water', name: 'PuriCare™ ATOM U', desc: 'Penapis air ATOM U, kemas dan moden.', img: 'wu525',
      colours: [['Hitam', 'WU525BS.ABKRLML'], ['Silver', 'WU525BS.ASLRLML']],
      url: LG + 'lg-subscribe/water-purifiers/wu525bs-abkrlml/lgsubscribe/', q: [pct(8), pct(12)],
      s: WP([[160, 130], [19, 16], [150, 120]], [[150, 120], [18, 14], [140, 110]], [[140, 110], [17, 13], [130, 100]]) },

    // Penulen udara: 88% OFF 6 bulan (5 tahun) / 8 bulan (7 tahun)
    { id: 'as10', cat: 'air', name: 'PuriCare™ 360° Alpha Pet Double', desc: 'Dua tingkat penulen 360°, Allergy Care dan Pet Mode.', img: 'as10',
      colours: [['Beige', 'AS10GDBY0.AML']], url: LG + 'lg-subscribe/air-purifiers/as10gdby0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[155, 125], [19, 15], [145, 115]], [[135, 105], [16, 13], [125, 95]]) },
    { id: 'as65', cat: 'air', name: 'PuriCare™ 360° Alpha Pet Single', desc: 'Penulen 360° dengan Allergy Care dan Pet Mode.', img: 'as65',
      colours: [['Beige', 'AS65GDBY0.AML']], url: LG + 'lg-subscribe/air-purifiers/as65gdby0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[125, 95], [15, 11], [115, 85]], [[105, 75], [13, 9], [95, 65]]) },
    { id: 'as55', cat: 'air', name: 'PuriCare™ 360° AeroBooster', desc: 'Versi Pet, warna Sand Beige.', img: 'as55',
      colours: [['Sand Beige', 'AS55GGSY0.AML']], url: LG + 'lg-subscribe/air-purifiers/as55ggsy0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[120, 90], [14, 11], [110, 80]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'as30', cat: 'air', name: 'PuriCare™ AeroMini', desc: 'Penulen kecil untuk bilik tidur atau meja kerja.', img: 'as30',
      colours: [['Putih', 'AS30GGW10.AML']], url: LG + 'lg-subscribe/air-purifiers/as30ggw10/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[70, 50], [8, 6], [60, 40]], [[60, 40], [7, 5], [50, 30]]) },
    { id: 'as25', cat: 'air', name: 'PuriCare™ AeroCatTower', desc: 'Penulen udara merangkap tempat rehat kucing.', img: 'as25',
      colours: [['Clay Brown', 'AS25GCBZ0.AML']], url: LG + 'lg-subscribe/air-purifiers/as25gcbz0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[120, 90], [14, 11], [110, 80]], [[100, 70], [12, 8], [90, 60]]) },
    { id: 'as60h', cat: 'air', name: 'PuriCare™ 360° HIT', desc: 'Versi Pet, warna putih.', img: 'as60h',
      colours: [['Putih', 'AS60GHBT0.AML']], url: LG + 'lg-subscribe/air-purifiers/as60ghbt0/lgsubscribe/', q: [pct(6), pct(8)],
      s: AP([[105, 75], [13, 9], [95, 65]], [[85, 55], [10, 7], [75, 45]]) },
    { id: 'as60w', cat: 'air', name: 'PuriCare™ WallFit', desc: 'Boleh berdiri atau digantung di dinding.', img: 'as60w',
      colours: [['Calming Beige', 'AS60GLSG0.AML']], url: LG + 'air-purifiers/as60glsg0/', q: [pct(6), pct(8)],
      s: AP([[110, 80], [13, 10], [100, 70]], [[90, 60], [11, 7], [80, 50]]) },

    // Mesin basuh & pengering
    { id: 'f2515', cat: 'laundry', name: 'Washer Dryer 15/8kg AI DD™', desc: 'Basuh 15kg, kering 8kg. AI Direct Drive™ dan TurboWash™.', img: 'f2515',
      colours: [['Essence Graphite', 'F2515RNTKAR.AEBREML'], ['Essence Graphite (CE)', 'F2515RNEG.AEGREML']],
      url: LG + 'lg-subscribe/washer-dryers/f2515rntkar/lgsubscribe/', q: [off(20), off(20)],
      s: [svc(R6, [140, 120], [120, 100], [130, 110]), svc(C6, [130, 110], [110, 90], [120, 100])] },
    { id: 'fx1412', cat: 'laundry', name: 'Mesin Basuh Front Load 12kg', desc: 'Mesin basuh pintu depan 12kg.', img: null,
      colours: [['Standard', 'FX1412S5GR.AEGREML']], url: LG + 'lg-subscribe/washer-dryers/', q: [off(20), off(14)],
      s: [svc(R6, [110, 90], [90, 76], [100, 80]), svc(C6, [90, 70], [70, 56], [80, 60])] },
    { id: 'fx1411', cat: 'laundry', name: 'Washer Dryer 11/7kg AI Wash', desc: 'Basuh 11kg, kering 7kg. TurboWash™ 360 dan Steam™.', img: 'fx1411',
      colours: [['Essence White', 'FX1411R5WR.AGWREML']], url: LG + 'lg-subscribe/washer-dryers/fx1411r5wr/lgsubscribe/', q: [pct(6), pct(8)],
      s: [svc(R6, [115, 95], [14, 11], [105, 85]), svc(C6, [95, 75], [11, 9], [85, 65])] },
    { id: 'wt1410', cat: 'laundry', name: 'WashTower™ 14/10kg', desc: 'Mesin basuh 14kg dan pengering 10kg bertingkat dalam satu unit.', img: 'wt1410',
      colours: [['Hitam', 'WT1410NHB.APBRQML'], ['Beige/Green (CE)', 'WT1410NHEG.ABGRQML']],
      url: LG + 'lg-subscribe/washer-dryers/wt1410nhb/lgsubscribe/', q: [pct(6), pct(8)],
      s: [svc(R6, [199, 179], [24, 21], [189, null]), svc(C6, [189, 169], [23, 20], [179, null])] },
    { id: 'wt2520', cat: 'laundry', name: 'Objet WashTower™ 25/20kg', desc: 'Mesin basuh 25kg dan pengering 20kg bertingkat dalam satu unit.', img: 'wt2520',
      colours: [['Beige/Green', 'WT2520NHEGR.ABGREML'], ['Hitam (CE)', 'WT2520NHBA.ABLREML']],
      url: LG + 'lg-subscribe/washer-dryers/wt2520nhegr/lgsubscribe/', q: [pct(6), pct(8)],
      s: [svc(R6, [280, 260], [34, 31], [270, null]), svc(C6, [270, 250], [32, 30], [260, null])] },
    { id: 'rx10', cat: 'laundry', name: 'Pengering Heat Pump 10kg', desc: 'Dual Inverter Heat Pump™ dengan kondenser cuci sendiri.', img: 'rx10',
      colours: [['Matte Black', 'RX10VHP3KR.BEBREML'], ['Matte Black (CE)', 'RX10VHP3K.AEBREML'], ['Essence White', 'RX10VHP3WR.BGWREML']],
      url: LG + 'lg-subscribe/washer-dryers/rx10vhp3kr/lgsubscribe/', q: [pct(6), null],
      s: [svc(R6, [140, null], [17, null], [130, null]), svc(C6, [130, null], [16, null], [120, null])] },
    { id: 'prx10', cat: 'laundry', name: 'Pengering 10kg + Stacking Kit', desc: 'Pengering heat pump 10kg bersama kit untuk disusun di atas mesin basuh.', img: 'rx10',
      colours: [['Standard', 'PRX10VHP3KR.APTO']], url: LG + 'lg-subscribe/washer-dryers/rx10vhp3kr/lgsubscribe/', q: [pct(6), null],
      s: [svc(R6, [146, null], [18, null], [136, null]), svc(C6, [136, null], [17, null], [126, null])] },

    // Peti sejuk
    { id: 'g22', cat: 'fridge', name: '508L French Door InstaView™', desc: 'French Door dengan InstaView™, Essence Matte Black.', img: 'g22',
      colours: [['Matte Black', 'GC-G22FFQAB.AEPRLML']], url: LG + 'lg-subscribe/refrigerators/gc-g22ffqab/lgsubscribe/', q: [pct(6), null],
      s: [svc(R12, [180, null], [22, null], [170, null]), svc(R24, [160, null], [19, null], [150, null])] },
    { id: 'jbqrc', cat: 'fridge', name: '580L French Door Matte Black', desc: 'Peti sejuk French Door 580L, Essence Matte Black.', img: 'jbqrc',
      colours: [['Matte Black', 'GXJB18JBQRC.AEPRLMZ']], url: LG + 'lg-subscribe/refrigerators/gxjb18jbqrc/lgsubscribe/', q: [off(14), off(14)],
      s: [svc(R12, [140, 120], [126, 106], [130, 110]), svc(R24, [120, 100], [106, 86], [110, 90])] },
    { id: 'hbgv', cat: 'fridge', name: '580L French Door Black Glass', desc: 'Peti sejuk French Door 580L, kemasan kaca hitam.', img: null,
      colours: [['Black Glass', 'GXJB18HBGVR.ABMRLMZ'], ['Black Glass (CE)', 'GXJB18HBGVC.AQQRLMZ']], url: LG + 'lg-subscribe/refrigerators/', q: [off(14), off(14)],
      s: [svc(R12, [149, 129], [135, 115], [139, 119]), svc(R24, [129, 109], [115, 95], [119, 99])] },
    { id: 'j257', cat: 'fridge', name: '635L Side-by-Side Matte Black', desc: 'Side-by-Side 635L dengan dispenser air.', img: 'j257',
      colours: [['Matte Black', 'GC-J257SQNW.AMCRLML']], url: LG + 'lg-subscribe/refrigerators/gc-j257sqnw/lgsubscribe/', q: [pct(6), null],
      s: [svc(R12, [153, null], [18, null], [143, null]), svc(R24, [133, null], [16, null], [123, null])] },
    { id: 'b257', cat: 'fridge', name: '664L Side-by-Side Prime Silver', desc: 'Side-by-Side 664L, ruang besar untuk keluarga.', img: 'b257',
      colours: [['Prime Silver', 'GC-B257KLJR.APYRLML']], url: LG + 'lg-subscribe/refrigerators/gc-b257kljr/lgsubscribe/', q: [pct(8), pct(12)],
      s: [svc(R12, [125, 105], [15, 13], [115, 95]), svc(R24, [105, 85], [13, 10], [95, 75])] },
    { id: 'x257', cat: 'fridge', name: '674L Side-by-Side InstaView™', desc: 'InstaView™ dan Door-in-Door™, Matte Black.', img: 'x257',
      colours: [['Matte Black', 'GC-X257CQES.AMCRLML']], url: LG + 'refrigerators/instaview-refrigerators/gc-x257cqes/', q: [pct(6), null],
      s: [svc(R12, [210, null], [26, null], [200, null]), svc(R24, [190, null], [23, null], [180, null])] },
    { id: 'l257', cat: 'fridge', name: '635L Side-by-Side Beige White', desc: 'Side-by-Side 635L dengan dispenser air dan pembuat ais.', img: 'l257',
      colours: [['Beige White', 'GC-L257KQKW.AEERLML']], url: LG + 'refrigerators/side-by-side-refrigerators/gc-l257kqkw/', q: [pct(6), pct(8)],
      s: [svc(R12, [140, 120], [17, 15], [130, 110]), svc(R24, [120, 100], [15, 12], [110, 90])] },
    { id: 'f452', cat: 'fridge', name: '493L Top Freezer', desc: 'Dispenser air dan pembuat ais automatik, Essence Matte Black.', img: 'f452',
      colours: [['Matte Black', 'GN-F452PQAK.AEPRLML']], url: LG + 'lg-subscribe/refrigerators/gn-f452pqak/lgsubscribe/', q: [pct(6), null],
      s: [svc(R12, [100, null], [12, null], [90, null]), svc(R24, [80, null], [10, null], [70, null])] },
    { id: 'b312', cat: 'fridge', name: 'Top Freezer GN-B312', desc: 'Peti sejuk 2 pintu, warna hitam.', img: null,
      colours: [['Hitam', 'GN-B312PQJB.AEPRLML']], url: LG + 'lg-subscribe/refrigerators/', q: [null, null],
      s: [svc(R12, [90, null], null, [80, null]), svc(R24, [80, null], null, [70, null])] },

    // Penghawa dingin: RM5 OFF sepanjang kontrak (5 tahun)
    { id: 'ac09', cat: 'ac', name: 'Dual Inverter Premium 1.0HP', desc: 'Ionizer dan kawalan ThinQ™ melalui telefon.', img: 'ac-prem',
      colours: [['Standard', 'S3-Q09JAYPP.ATWGSE1'], ['Standard (CE)', 'S3-Q09JAYPP.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q09jaypp/lgsubscribe/', q: [off(5), null], s: AC(100, 80) },
    { id: 'ac12', cat: 'ac', name: 'Dual Inverter Premium 1.5HP', desc: 'Ionizer dan kawalan ThinQ™ melalui telefon.', img: 'ac-prem',
      colours: [['Standard', 'S3-Q12JAYPP.ATWGSE1'], ['Standard (CE)', 'S3-Q12JAYPP.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q12jaypp/lgsubscribe/', q: [off(5), null], s: AC(110, 90) },
    { id: 'ac18', cat: 'ac', name: 'Dual Inverter Premium 2.0HP', desc: 'Ionizer dan kawalan ThinQ™ melalui telefon.', img: 'ac-prem2',
      colours: [['Standard', 'S3-Q18KAYPA.ATWGSE1'], ['Standard (CE)', 'S3-Q18KAYPA.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q18kaypa/lgsubscribe/', q: [off(5), null], s: AC(130, 110) },
    { id: 'ac24', cat: 'ac', name: 'Dual Inverter Premium 2.5HP', desc: 'Ionizer dan kawalan ThinQ™ melalui telefon.', img: 'ac-prem2',
      colours: [['Standard', 'S3-Q24KLYPA.ATWGSE1'], ['Standard (CE)', 'S3-Q24KLYPA.ATWGSEE']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q24klypa/lgsubscribe/', q: [off(5), null], s: AC(140, 120) },
    { id: 'acai15', cat: 'ac', name: 'DUALCOOL AI 1.5HP', desc: 'Penghawa dingin AI dengan Soft Air Mode.', img: 'ac-ai',
      colours: [['Standard', 'S3-Q120AGZB.ATWGSE1']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q120agzb/lgsubscribe/', q: [off(5), null], s: AC(115, 95) },
    { id: 'acai25', cat: 'ac', name: 'DUALCOOL AI 2.5HP', desc: 'Penghawa dingin AI dengan Soft Air Mode.', img: 'ac-ai',
      colours: [['Standard', 'S3-Q2412GZC.ATWFSE1']], url: LG + 'lg-subscribe/residential-air-conditioners/s3-q2412gzc/lgsubscribe/', q: [off(5), null], s: AC(145, 125) },

    // TV: harga biasa (tiada promo Q1)
    { id: 'nu50', cat: 'tv', name: '50" NANO 4K UHD AI NU86', desc: 'Smart TV 4K 2026.', img: 'nu50', colours: [['Standard', '50NU865BPSA.ATS']], url: LG + 'lg-subscribe/tvs/50nu865bpsa/lgsubscribe/', q: [null, null], s: TVW(60) },
    { id: 'nu55', cat: 'tv', name: '55" NANO 4K UHD AI NU86', desc: 'Smart TV 4K 2026.', img: 'nu55', colours: [['Standard', '55NU865BPSA.ATS']], url: LG + 'lg-subscribe/tvs/55nu865bpsa/lgsubscribe/', q: [null, null], s: TVW(65) },
    { id: 'nu65', cat: 'tv', name: '65" NANO 4K UHD AI NU86', desc: 'Smart TV 4K 2026.', img: 'nu65', colours: [['Standard', '65NU865BPSA.ATS']], url: LG + 'lg-subscribe/tvs/65nu865bpsa/lgsubscribe/', q: [null, null], s: TVW(80) },
    { id: 'nu845-65', cat: 'tv', name: '65" NANO 4K UHD AI NU84', desc: 'Smart TV 4K 2026.', img: 'nu845', colours: [['Standard (CE)', '65NU845BPSB.ATS']], url: LG + 'tv-soundbars/nano-4k-uhd/65nu845bpsb/', q: [null, null], s: TVW(80) },
    { id: 'nu845-75', cat: 'tv', name: '75" NANO 4K UHD AI NU84', desc: 'Smart TV 4K 2026.', img: 'nu845', colours: [['Standard (CE)', '75NU845BPSB.ATS']], url: LG + 'tv-soundbars/nano-4k-uhd/75nu845bpsb/', q: [null, null], s: TVW(110) },
    { id: 'qned55', cat: 'tv', name: '55" QNED evo AI Mini LED', desc: 'QNED87 4K Smart TV 2026.', img: 'qned', colours: [['Standard', '55QNED87BSA.ATS']], url: LG + 'lg-subscribe/tvs/55qned87bsa/lgsubscribe/', q: [null, null], s: TVW(100) },
    { id: 'qned65', cat: 'tv', name: '65" QNED evo AI Mini LED', desc: 'QNED87 4K Smart TV 2026.', img: 'qned', colours: [['Standard', '65QNED87BSA.ATS']], url: LG + 'lg-subscribe/tvs/65qned87bsa/lgsubscribe/', q: [null, null], s: TVW(115) },
    { id: 'qned75', cat: 'tv', name: '75" QNED evo AI Mini LED', desc: 'QNED87 4K Smart TV 2026.', img: 'qned', colours: [['Standard', '75QNED87BSA.ATS']], url: LG + 'lg-subscribe/tvs/75qned87bsa/lgsubscribe/', q: [null, null], s: TVW(170) },
    { id: 'stanbyme', cat: 'tv', name: '32" StanbyME 2 Max', desc: 'Skrin mudah alih 4K, boleh dibawa ke mana-mana bilik.', img: 'stanbyme',
      colours: [['Standard', '32LX6BDGA.ATSZ']], url: LG + 'lifestyle-screens/StanbyME/32lx6bdga/', q: [off(10), null],
      s: [svc('Lawatan berkala setiap 24 bulan', [129, null], [119, null], [119, null])] },
  ];

  root.LG_DATA = { CATS, P };
  if (typeof module !== 'undefined') module.exports = root.LG_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
