"""Trim long pauses, speed up, place each take on the timeline -> out/vo.wav + vo.js (word times and mouth envelopes)."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
SR, FPS, TEMPO, PAUSE = 48000, 30, 1.2, .15

def W(s):                                                     # "word start end|..." from ElevenLabs word timestamps
    return [(t, float(a), float(b)) for t, a, b in (w.rsplit(' ', 2) for w in s.split('|'))]

TAKES = {
 'husband': W("Alamak! .31 .84|Rumah 1.04 1.36|dah 1.4 1.52|ada, 1.68 2|tapi 2.16 2.4|barang 2.52 2.64|elektrik 2.72 3.04|semua 3.12 3.44|belum 3.52 3.68|ada. 3.84 4.04|Peti 4.48 4.72|ais, 4.8 5.24|mesin 5.28 5.52|basuh, 5.68 6.12|aircond, 6.24 6.88|penapis 6.96 7.36|air... 7.56 8.04|Mana 8.32 8.64|nak 8.72 8.8|cari 8.84 9.04|semua 9.12 9.28|ni? 9.4 9.72|Korang 9.92 10.16|boleh 10.24 10.38|bantu 10.44 10.56|saya? 10.6 11.04"),
 'intro': W("Jangan .16 .4|pening! .48 1.16|Saya 1.36 1.68|Nurul 1.72 1.92|Jannah 2 2.4|dari 2.48 2.72|LG 2.96 3.2|Subscribe. 3.28 4|Saya 4.16 4.32|boleh 4.4 4.56|bantu 4.6 4.88|lengkapkan 4.96 5.52|rumah 5.6 5.76|korang 5.84 6.16|dengan 6.24 6.48|pelbagai 6.64 7.12|pilihan 7.2 7.52|produk 7.6 7.84|LG, 8 8.4|tanpa 8.56 8.88|perlu 8.96 9.12|keluarkan 9.2 9.6|modal 9.76 9.92|yang 10 10.08|besar! 10.24 10.8"),
 'living': W("Ruang .09 .32|tamu, .4 .92|aircond 1.04 1.6|dan 1.72 1.84|Smart 1.92 2.16|TV. 2.24 2.72"),
 'kitchen': W("Dapur, 3.12 3.8|peti 3.92 4.16|sejuk 4.28 4.64|dan 4.72 4.8|mesin 4.88 5.2|basuh 5.28 5.52|pinggan. 5.64 6.24"),
 'laundry': W("Dobi, 6.48 7.08|mesin 7.2 7.44|basuh 7.52 7.92|dengan 8 8.24|pengering. 8.36 9"),
 'water': W("Air 9.2 9.36|minum, 9.44 9.96|penapis 10.08 10.56|air. 10.64 11.12"),
 'bedroom': W("Bilik 11.28 11.52|tidur, 11.6 12.12|penulen 12.24 12.64|udara. 12.72 13.44"),
 'perks': W("Zero .24 .48|deposit! .56 1.32|Bayaran 1.44 1.76|bulanan 1.84 2.24|mampu 2.4 2.72|milik. 2.84 3.44|Free 3.52 3.6|penghantaran, 3.68 4.56|free 4.64 4.72|pemasangan, 4.8 5.52|dan 5.6 5.68|free 5.84 6.08|servis 6.24 6.48|berkala! 6.56 7.5"),
 'kami_h': W("Kami .08 .32|dah .36 .48|subscribe! .8 1.28|Anda 1.44 1.76|bila 1.84 2.16|lagi? 2.28 2.8"),
 'kami_w': W("Kami .08 .32|dah .36 .48|subscribe! .84 1.36|Anda 1.52 1.84|bila 1.92 2.24|lagi? 2.36 2.88"),
 'close': W("Jom .16 .4|lengkapkan .56 1.2|rumah 1.28 1.44|impian 1.52 1.76|anda! 1.84 2.4|WhatsApp 2.56 2.96|Jannah 3.04 3.36|sekarang! 3.52 4.4"),
}
FILE = {k: 'rooms' for k in ('living', 'kitchen', 'laundry', 'water', 'bedroom')}

def ff(args, x):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', *args, '-f', 'f32le', '-'],
                         input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).astype(float)

def take(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT / f'audio/{FILE.get(name, name)}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    full, words = np.frombuffer(raw, np.float32).astype(float), TAKES[name]
    keep, a = [], 0 if words[0][1] < .5 else words[0][1] - .06      # tag timing eats the first syllable
    for (_, _, e), (_, s, _) in zip(words, words[1:]):
        if s - e > PAUSE:
            keep.append((a, e + PAUSE / 2)); a = s - PAUSE / 2
    keep.append((a, min(len(full) / SR, words[-1][2] + .1)))
    n, parts = int(.008 * SR), []
    for a, b in keep:
        p = full[int(a * SR):int(b * SR)].copy()
        p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n)
        parts.append(p)
    def T(t):                                                  # time in the take -> time after cutting and tempo
        acc = 0
        for a, b in keep:
            if t <= b: return (acc + max(0, t - a)) / TEMPO
            acc += b - a
        return acc / TEMPO
    x = ff(['-af', f'atempo={TEMPO}'], np.concatenate(parts))
    return x / (np.abs(x).max() or 1) * .85, [(w, T(s), T(e)) for w, s, e in words]

# (name, silence before it)
ORDER = [('husband', 4.2), ('intro', .3), ('living', .45), ('kitchen', .35), ('laundry', .35), ('water', .35), ('bedroom', .35),
         ('perks', .4), ('kami_h', .4), ('close', .35)]
SPEAKER = {'husband': 'husband', 'kami_h': 'husband', 'kami_w': 'wife'}
bus, clips, env, t = np.zeros(SR * 70), {}, {k: np.zeros(70 * FPS) for k in ('husband', 'wife', 'jannah')}, 0
def place(name, at, gain=1.0):
    x, words = take(name)
    i = int(at * SR); bus[i:i + len(x)] += x * gain
    clips[name] = {'a': round(at, 3), 'b': round(at + len(x) / SR, 3), 'w': [[w, round(at + s, 3), round(at + e, 3)] for w, s, e in words]}
    e = env[SPEAKER.get(name, 'jannah')]
    for f in range(int(at * FPS), int((at + len(x) / SR) * FPS) + 1):
        seg = x[max(0, int((f / FPS - at) * SR)):int(((f + 1) / FPS - at) * SR)]
        if len(seg): e[f] = max(e[f], np.sqrt(np.mean(seg ** 2)))
    return at + len(x) / SR
for name, gap in ORDER:
    start = t + gap
    t = place(name, start, .85 if name == 'kami_h' else 1)
    if name == 'kami_h':
        t = max(t, place('kami_w', start + .02, .45))
DUR = round(t + 1.75, 2)
assert DUR <= 50.0, f'too long: {DUR}'
(ROOT / 'out').mkdir(exist_ok=True)
wavfile.write(ROOT / 'out/vo.wav', SR, (np.clip(bus[:int(DUR * SR)], -1, 1) * 32767).astype(np.int16))
(ROOT / 'vo.js').write_text('const VO = ' + json.dumps({'dur': DUR, 'clips': clips,
    'env': {k: [int(v > .045) for v in e[:int(DUR * FPS) + 1]] for k, e in env.items()}}) + ';\n')
print(DUR, {k: (v['a'], v['b']) for k, v in clips.items()})
