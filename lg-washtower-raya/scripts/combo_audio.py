"""public/audio/combo/vo1..6.mp3 (ElevenLabs) + music and SFX synthesised here (no samples, so free to use in ads), placed on src/combo/timeline.json.
-> public/audio/combo/{voiceover,music,mix}.wav, captions.srt, and src/combo/talk.json (voice level per frame, moves the presenter). Mix: -14 LUFS, -1.5 dBTP."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'public/audio/combo'
T = json.loads((ROOT / 'src/combo/timeline.json').read_text())
SR, FPS, TEMPO = 48000, T['fps'], T['tempo']
lens = [round(s['dur'] * FPS) / FPS for s in T['scenes']]
starts = [sum(lens[:i]) for i in range(len(lens))]
DUR = sum(lens); N = int(DUR * SR)
rng = np.random.default_rng(38)
tt = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, kind: sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
noise = lambda t: rng.standard_normal(len(t))
def sec(i, b):                                      # raw second in the take, or a beat name -> second in the film
    s = T['scenes'][i]
    return starts[i] + s['vo'] + (s['beats'][b] if isinstance(b, str) else b) / TEMPO
def add(bus, t, x, gain=1.0, pan=0.0):
    i = max(0, int(round(t * SR)))
    if i < N:
        n = min(len(x), N - i)
        for c, g in enumerate((1 - max(0, pan), 1 + min(0, pan))):
            bus[i:i + n, c] += x[:n] * gain * g

# ---- voice ----
vo = np.zeros((N, 2))
for k, s in enumerate(T['scenes']):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', A / f'vo{k + 1}.mp3', '-af', f'atempo={TEMPO},highpass=f=75,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=110',
                          '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); x *= .9 / np.abs(x).max()
    assert s['vo'] + s['end'] / TEMPO <= lens[k] + .02, f"{s['id']}: the voice runs into the next scene"
    add(vo, starts[k] + s['vo'], x)

# ---- music: 124 bpm electro-pop in A minor, sidechained; the bar line sits on the first "RM38" ----
beat = 60 / 124; bar = 4 * beat
DROP, DROP2 = sec(0, 'rm38'), sec(4, 'rm38')
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
saw = lambda f, t, p=0: 2 * ((f * t + p) % 1) - 1
def fade(x, a=.005, r=.04):
    x = x.copy(); na, nr = int(a * SR), int(r * SR); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x
def stab(notes, d, cut):
    t = tt(d); return fade(filt(sum(saw(hz(n) * m, t, rng.random()) for n in notes for m in (.994, 1, 1.006)), cut, 'lowpass') * np.exp(-t / (d * .8))) / (3 * len(notes))
def bass(n, d): t = tt(d); return fade(filt(np.tanh(1.8 * (np.sin(2 * np.pi * hz(n) * t) + .35 * saw(hz(n), t))), 900, 'lowpass'))
def lead(n, d): t = tt(d); return fade((np.sin(2 * np.pi * hz(n) * t) + .4 * np.sign(np.sin(2 * np.pi * hz(n) * t))) * np.exp(-t / .14), .003)
def kick(): t = tt(.28); return np.sin(2 * np.pi * (48 * t + 3.2 * (1 - np.exp(-t / .028)))) * np.exp(-t / .1)
def clap(): t = tt(.2); return filt(noise(t), [900, 6500], 'bandpass') * (np.exp(-t / .05) + .6 * np.exp(-np.abs(t - .012) / .004))
def hat(d=.014): t = tt(.07); return filt(noise(t), 8500, 'highpass') * np.exp(-t / d)
CH = [(45, (57, 60, 64, 69)), (41, (57, 60, 65, 69)), (48, (55, 60, 64, 67)), (43, (55, 59, 62, 67))]
RIFF = [(0, 76), (.75, 74), (1.5, 72), (2, 69), (2.75, 72), (3.25, 74)], [(0, 72), (.75, 72), (1.5, 69), (2, 72), (3, 74), (3.5, 76)]
tone, drums = np.zeros((N, 2)), np.zeros((N, 2))
duck = np.ones(N)
off = DROP % bar - bar
for b in range(int(DUR / bar) + 2):
    t0 = off + b * bar
    root, notes = CH[b % 4]
    full = t0 >= DROP - .01 and not (DROP2 - bar * .9 < t0 + bar * .5 < DROP2)   # a breath before the big price
    for p in (0, .75, 1.5, 2.5, 3.25):
        if t0 + p * beat >= 0: add(tone, t0 + p * beat, stab(notes, beat * .7, 5200 if full else 1600), .5)
    for q, n in RIFF[b % 2]:
        if t0 + q * beat >= 0: add(tone, t0 + q * beat, lead(n, beat * .6), .17 if full else .1, .3 if q % 1 else -.3)
    for i in range(8):
        t = t0 + i * beat / 2
        if t < 0: continue
        add(drums, t, hat(.05 if i % 2 else .014), .16 if i % 2 else .07, .2)
        if not full: continue
        add(tone, t, bass(root - (0 if i % 2 else 12), beat * .42), .42)
        if i % 2 == 0:
            add(drums, t, kick(), .75)
            j = int(t * SR); g = 1 - .65 * np.exp(-tt(.3) / .09); n = max(0, min(len(g), N - j)); duck[j:j + n] = np.minimum(duck[j:j + n], g[:n])
        if i in (2, 6): add(drums, t, clap(), .3)
music = tone * duck[:, None] + drums
music /= np.abs(music).max() / .9
music[:int(.15 * SR)] *= np.linspace(0, 1, int(.15 * SR))[:, None]
music[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None]
w = int(.3 * SR); c = np.cumsum(np.pad(np.abs(vo[:, 0]), (w // 2, w - w // 2)))
talk = np.clip((c[w:] - c[:-w]) / w / .04, 0, 1)
bed = music * (.42 * (1 - .6 * talk))[:, None]

# ---- sound effects ----
def whoosh(d=.35): t = tt(d); return filt(noise(t), [500, 5000], 'bandpass') * np.sin(np.pi * t / d) ** 2
def rip():
    t = tt(.42); grit = np.repeat(rng.random(len(t) // 90 + 1) ** 2, 90)[:len(t)]
    return filt(noise(t), [1300, 9500], 'bandpass') * grit * np.sin(np.pi * (t / .42) ** .7) ** 2 * 1.6
def pop(): t = tt(.13); return np.sin(2 * np.pi * (430 * t + 3600 * t ** 2)) * np.exp(-t / .032) + .25 * filt(noise(t), 2500, 'highpass') * np.exp(-t / .008)
def impact(): t = tt(.9); return np.sin(2 * np.pi * (42 * t + 4.5 * (1 - np.exp(-t / .05)))) * np.exp(-t / .24) + filt(noise(t), 900, 'lowpass') * np.exp(-t / .06)
def bell(f, d): t = tt(d * 4); return sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d / m)) / m for m in (1, 2.01, 2.99)) / 1.6
def coin(): x = bell(1976, .1); y = bell(2637, .16); z = np.zeros(int(.07 * SR) + len(y)); z[:len(x)] += x[:len(z)] * .7; z[-len(y):] += y; return z
def cash():                                         # drawer "ka", then the "ching"
    y = np.zeros(int(1.1 * SR)); t = tt(.05); y[:len(t)] += filt(noise(t), [1500, 7000], 'bandpass') * np.exp(-t / .012) * 1.4
    for at, f in ((.07, 2093), (.1, 3136), (.13, 4186)):
        x = bell(f, .2); i = int(at * SR); y[i:i + len(x)] += x * .45
    return y
def shutter():
    y = np.zeros(int(.16 * SR))
    for at, g in ((0, 1), (.07, .7)):
        t = tt(.04); i = int(at * SR); y[i:i + len(t)] += filt(noise(t), [1800, 9000], 'bandpass') * np.exp(-t / .007) * g
    return y * 1.5
def riser(): t = tt(.62); return fade(filt(noise(t), 2500, 'highpass') * (t / .62) ** 2.5 + .3 * np.sin(2 * np.pi * np.cumsum(300 + 1700 * (t / .62) ** 2) / SR) * (t / .62) ** 2)
FX = {'swipe': (whoosh, .34, -.14), 'rip': (rip, .7, -.05), 'pop': (pop, .26, 0), 'impact': (impact, .6, 0), 'cash': (cash, .32, .03), 'coin': (coin, .22, 0), 'shutter': (shutter, .36, 0), 'riser': (riser, .2, 0)}
sfx = np.zeros((N, 2))
for i, s in enumerate(T['scenes']):
    for kind, b in s['fx']:
        fn, g, shift = FX[kind]; add(sfx, sec(i, b) + shift, fn(), g)
for t0 in starts[1:]:                               # torn sheet between scenes
    add(sfx, t0 - .22, rip(), .7); add(sfx, t0 - .22, whoosh(.45), .3)

# ---- files ----
def save(name, x): wavfile.write(A / name, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
mix = vo + bed + sfx * .62; mix /= max(1, np.abs(mix).max() / .97)
save('voiceover.wav', vo); save('music.wav', music); save('premix.wav', mix)
LN = 'loudnorm=I=-14:TP=-1.5:LRA=11'
log = subprocess.run(['ffmpeg', '-i', A / 'premix.wav', '-af', LN + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
m = json.loads(log[log.rindex('{'):])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A / 'premix.wav', '-af', f"{LN}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}", '-ar', str(SR), A / 'mix.wav'], check=True)
(A / 'premix.wav').unlink()
hop = SR // FPS
lev = np.sqrt((vo[:len(vo) // hop * hop, 0].reshape(-1, hop) ** 2).mean(1)); lev = np.convolve(lev / lev.max(), [.25, .5, .25], 'same')
(ROOT / 'src/combo/talk.json').write_text(json.dumps([round(float(v), 2) for v in lev]))
stamp = lambda t: f'{int(t // 3600):02}:{int(t // 60) % 60:02}:{int(t) % 60:02},{int(t * 1000) % 1000:03}'
srt = []
for i, s in enumerate(T['scenes']):
    L = s['lines']
    for j, l in enumerate(L):
        srt.append(f"{len(srt) + 1}\n{stamp(sec(i, l[0][1]))} --> {stamp(sec(i, L[j + 1][0][1] if j + 1 < len(L) else s['end']))}\n{' '.join(w.lstrip('*') for w, _ in l)}\n")
(A / 'captions.srt').write_text('\n'.join(srt))
v, b = vo[talk > .9], bed[talk > .9]
print(f'{DUR:.2f}s  voice over music while speaking: {20 * np.log10(np.sqrt((v ** 2).mean() / (b ** 2).mean())):.1f} dB')
