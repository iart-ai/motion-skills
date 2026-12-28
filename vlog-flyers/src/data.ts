// All times are seconds in the SOURCE clip; Vlog.tsx maps them onto the cut.

/** [start, end, playback rate]. Gaps between rows are the dead air that gets cut. */
export const SEGMENTS: [number, number, number?][] = [
  [0, 2.05],
  [2.1, 11.75],
  [11.95, 20.65],
  [21.1, 22.8],
  [23.8, 24.85],
  [25.3, 37.75],
  [38.45, 42.15],
  [42.15, 47.0],
  [47.75, 51.65],
  [52.05, 60.45],
  [60.9, 62.23],
  [62.23, 67.45, 2], // b-roll: flyers into mailboxes, sped up, no voice
  [67.45, 79.45],
  [80.85, 87.6],
];

/** "word@start" per word, "|end" closes the line. Wording follows the creator's own captions. */
export const CAPTIONS = [
  "Okay@0 so@0.5 dekat@0.76|1.2", "belakang@1.24 Jannah…@1.72|2.05",
  "Hai@2.14 guys!@2.58|2.98", "okay@3 so@3.22 hari@3.36 ni@3.58|3.8", "Jannah@3.8 nak@4.14 bagi@4.26|4.62", "flyers@4.62 ni@4.98|5.15",
  "so@5.2 dekat@5.34 tangan@5.52|5.7", "Jannah@5.7 ni@5.8 ada@5.92 flyers@5.96 lah@6.28|6.45",
  "so@6.48 kita@6.76 nak@6.88|7.08", "letak@7.08 dekat@7.4 emm…@7.86|9.8", "peti@9.9 ais…@10.3|10.7", "aduh,@10.72 apa,@11.14 mailbox!@11.34|11.8",
  "Jannah@12.02 nak@12.4 bagi@12.52|12.7", "flyers@12.7 ni@13.02|13.2", "nak@13.22 letak@13.34 dekat@13.54|13.84", "semua@13.84 mailbox@14.58 lah@14.88|15.15",
  "okay@15.26 so@15.7 sekarang@15.86 ni@16.3|16.54", "Jannah@16.54 pun@16.7 baru@16.84|17.02", "balik@17.02 kerja@17.18 sebenarnya@17.4|17.75",
  "jadi@17.8 alang-alang@18.1|19.06", "ada@19.06 flyers@19.34 dekat@19.72|19.94", "tangan@19.94 Jannah@20.14 ni@20.32|20.65",
  "jom@21.16 lah@21.6 teman@21.7 Jannah!@22.46|22.8",
  "okay@23.86 jom!@24.3|24.85",
  "sebenarnya@25.34 expectation@25.78|26.56", "Jannah@26.56 kan@27.02 untuk@27.28|27.54", "bagi@27.54 flyers@27.82 ni…@28.14|28.3",
  "kot-kot@28.3 dekat@28.76 sini@29.2|29.36", "ada@29.36 200@29.52 lebih@30.06 rumah@30.36|30.65",
  "tapi@30.7 kot-kot@30.9 lah@31.26 kan@31.32|31.75", "dapat@31.84 10@32.28 ke@32.82 15@33.06 orang@33.28|33.65",
  "yang@33.72 nak@33.9 pasang@33.96|34.42", "LG@34.42 ni@34.66 dekat@34.86 rumah@35.06|35.65",
  "alhamdulillah@35.72 lah@36.16|36.3", "so@36.34 untuk@36.5 anak@36.94 buah@37.2 Jannah…@37.42|37.75",
  "aa,@38.54 aunty@38.7 Jannah@38.98|39.5", "raya@39.66 ni@40.1|40.6", "Jannah@40.74 akan@41.18 bagi@41.28|41.4", "RM50@41.4 sorang!@41.76|42.15",
  "so@42.26 sekarang@42.6 kita@42.98|43.3", "berada@43.3 di@43.72 lift@43.96|44.6",
  "so@44.88 kejap,@45.32 kita@45.78 pergi@46.18 ke…@46.58|47.0",
  "aa,@47.8 lobi@48 G@48.24|48.9", "untuk@48.98 kita@49.42 letak@49.6|49.98", "flyers@49.98 ni.@50.32|50.9", "kejap@50.98 tau!@51.42|51.65",
  "so@52.1 sekarang@52.64 Jannah@52.86|53.1", "berada@53.1 di@53.32 mailbox@53.44|53.85",
  "tapi@53.9 flyers@54.1 dekat@54.38|54.56", "tangan@54.56 Jannah@54.76 ni@54.9 sikit@55.06 je@55.3|55.7",
  "jadi@55.74 mungkin@56.18 kita@56.42 letak@56.6|56.94", "dekat@56.94 tingkat@57.12 14@57.36|57.6", "dahulu@57.6 lah@57.92 kot@58.12|58.26",
  "so@58.3 harap-harapnya@58.78|59.64", "dapat@59.64 lah@59.86 close@59.98 eh@60.18|60.45",
  "Bismillahirrahmanirrahim@61|62.2",
  "so@67.54 dekat@67.98 belakang@68.42|68.74", "Jannah@68.56 ni@68.74 semua@68.92 dah@69.3|69.4", "siap,@69.4 dah@69.68 complete!@69.88|70.26",
  "belah@70.26 sini@70.92 je@71.1|71.34", "cumanya@71.34 belah@71.82 sini@72|72.22", "dengan@72.22 belah@72.52 depan@72.66|72.9",
  "semua@72.9 tak@73.02 dapat@73.24 nak@73.44 bagi@73.54|73.82", "sebab@73.82 flyers@74.46 tak@74.7 cukup@74.78|75.12", "ah@75.12 ha@75.4 ha!@75.6|75.86",
  "so@75.9 kena@76 standby@76.32 flyers@76.66|77", "banyak-banyak@77.14 sikit@77.36|77.6",
  "so@77.6 hari@78 ni@78.16 dapat@78.66 lah@78.88 close@79|79.45",
  "kalau@80.88 dalam@81.32 50,@81.76|81.94", "mungkin@81.94 dalam@82.4 10@82.56|83.1", "orang@83.2 ke@83.64 15@83.74 ke…@83.94|84.3",
  "alhamdulillah,@84.3 dah@84.8 rezeki@84.94 dah@85.18|85.9", "okay@85.94 so@86.38 tu@86.62 je.@86.76|86.9", "Bye!@86.9|87.6",
];

export const HOT = /^(flyers|mailbox|LG|200|10|15|RM50|sorang|rezeki|close|alhamdulillah|Bismillahirrahmanirrahim|bye)\W*$/i;

/** Pop-up stickers. */
export const STICKERS: { at: number; for: number; text: string; sfx?: "pop" | "ding" | "cash"; tilt?: number }[] = [
  { at: 16.6, for: 3, text: "💼 lepas balik kerja", sfx: "pop", tilt: -3 },
  { at: 29.5, for: 2.2, text: "🏠 200+ rumah!", sfx: "ding", tilt: 3 },
  { at: 32.3, for: 3.2, text: "🎯 target 10–15 orang", sfx: "pop", tilt: -3 },
  { at: 41.4, for: 2.6, text: "🧧 RM50 sorang!", sfx: "cash", tilt: 4 },
  { at: 43.4, for: 2.6, text: "📍 dalam lif", sfx: "pop", tilt: -3 },
  { at: 48, for: 2.8, text: "📍 Lobi G", sfx: "pop", tilt: 3 },
  { at: 53.4, for: 2.6, text: "📮 mailbox time", sfx: "pop", tilt: -3 },
  { at: 57.1, for: 2.4, text: "⬆️ tingkat 14 dulu", sfx: "pop", tilt: 3 },
  { at: 61, for: 1.2, text: "🤲 bismillah", sfx: "ding" },
  { at: 62.4, for: 4.9, text: "📬 masuk satu-satu ⏩", sfx: "pop", tilt: -2 },
  { at: 69.6, for: 2, text: "✅ siap!", sfx: "ding", tilt: 4 },
  { at: 74.3, for: 2.6, text: "😂 flyers tak cukup", sfx: "pop", tilt: -4 },
  { at: 84.4, for: 2.2, text: "🤍 alhamdulillah", sfx: "ding" },
  { at: 86.9, for: 0.7, text: "👋 bye!", sfx: "pop", tilt: -5 },
];

/** Source times where the location changes: zoom punch + whoosh. */
export const SHOTS = [2.533, 15.233, 25.7, 42.533, 52.2, 62.233, 67.733];
