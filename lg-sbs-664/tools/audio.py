"""VO + original synth music (ducked) + SFX on the exact cue -> out/mix.wav. Adapted from lg-subscribe-88."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
F = json.loads((ROOT/'film.json').read_text())
C = json.loads((ROOT/'out/cues.json').read_text())['cues']
S, DUR, LEAD = F['scenes'], F['dur'], F['lead']
N = int(DUR * SR)
rng = np.random.default_rng(8)
t_ = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, kind: sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)

def add(bus, t, x, gain=1.0):
    i = int(round(t * SR))
    if 0 <= i < N:
        bus[i:i + len(x)] += x[:N - i] * gain

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT/'audio/vo.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
vo = np.zeros(N)
add(vo, LEAD, np.frombuffer(raw, np.float32).astype(float))
vo /= np.abs(vo).max() / .85

# music: 112 bpm, C-G-Am-F, bright and light
def tone(f, d, decay, harm=(1, .4, .2)):
    t = t_(d); y = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    return y * np.exp(-t / decay) * np.minimum(1, t / .005)
def kick():
    t = t_(.28); return np.sin(2 * np.pi * (48 * t + 90 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .1)
def noise(d, lo, hi, decay):
    t = t_(d); return filt(rng.standard_normal(len(t)), [lo, hi], 'bandpass') * np.exp(-t / decay)

music, beat = np.zeros(N), 60 / 112
chords = [(65.4, (261.6, 329.6, 392)), (49.0, (246.9, 293.7, 392)), (55.0, (261.6, 329.6, 440)), (43.65, (261.6, 349.2, 440))]
for i in range(int(DUR / beat) + 1):
    t = i * beat
    root, notes = chords[(i // 4) % 4]
    add(music, t, kick(), .7)
    add(music, t + beat / 2, noise(.05, 7000, 14000, .012), .5)
    if i % 2:
        add(music, t, noise(.18, 900, 3500, .045), .3)
    add(music, t + beat / 2, tone(root * 2, .24, .14), .35)
    for j in range(2):
        add(music, t + j * beat / 2, tone(notes[(i + j) % 3] * 2, .3, .11, (1, .25)), .11)
    if i % 4 == 0:
        for f in notes:
            add(music, t, tone(f, beat * 4, 1.4, (1, .15)), .07)
music /= np.abs(music).max()

# duck under the voice; drop out just before the reveal; fade at the end
env = np.convolve(np.abs(vo), np.ones(int(.15 * SR)) / int(.15 * SR), 'same')
music *= 1 - .6 * np.clip(env / .05, 0, 1)
a, b, r = int((S['reveal'] - .35) * SR), int((S['reveal'] + .05) * SR), int(.08 * SR)
drop = np.ones(N)
drop[a:b] = 0
drop[a - r:a] = np.linspace(1, 0, r)
drop[b:b + r] = np.linspace(0, 1, r)
music *= drop
music[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))

sfx = np.zeros(N)
def whoosh(d):
    t = t_(d); return filt(rng.standard_normal(len(t)), [400, 4500], 'bandpass') * np.sin(np.pi * t / d) ** 2
def pop():
    t = t_(.12); return np.sin(2 * np.pi * (500 * t + 3500 * t ** 2)) * np.exp(-t / .03)
def boom():
    t = t_(.9)
    low = np.sin(2 * np.pi * (38 * t + 80 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / .3)
    shine = sum(np.sin(2 * np.pi * f * t) for f in (1568, 2349, 3136)) / 3 * np.exp(-t / .25)
    return low + .22 * shine
for c in C['cuts']:
    whip = c in C['whips']
    d = .4 if whip else .2
    add(sfx, c - d / 2, whoosh(d), .55 if whip else .16)          # peaks on the cut frame
for p in C['pops']:
    add(sfx, p, pop(), .2)
add(sfx, .02, boom(), .5)
add(sfx, S['reveal'], boom(), .7)
add(sfx, S['cta'] + .1, boom(), .5)
opens, closes = 20.9, 38.8                                       # door keyframes in film.json
add(sfx, opens, noise(.12, 150, 900, .03), 1.2)                  # seal pop
add(sfx, opens + .1, whoosh(2.2), .3)
add(sfx, S['tech'] + .15, whoosh(1.4), .3)
add(sfx, closes - .05, kick() + np.pad(noise(.1, 300, 2000, .025), (0, len(kick()) - len(t_(.1)))), .8)   # door thud

mix = vo + .2 * music + .4 * sfx
mix /= max(1, np.abs(mix).max() / .97)
wavfile.write(ROOT/'out/mix.wav', SR, (mix * 32767).astype(np.int16))
