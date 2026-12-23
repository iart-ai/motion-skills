"""VO (with the film's pauses) + original synth music + SFX on the exact cue -> out/mix.wav"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
F = json.loads((ROOT/'film.json').read_text())
C = json.loads((ROOT/'out/cues.json').read_text())
N = int(C['DUR'] * SR)
rng = np.random.default_rng(8)
t_ = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, kind: sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)

def add(bus, t, x, gain=1.0):
    i = int(round(t * SR))
    if 0 <= i < N:
        bus[i:i + len(x)] += x[:N - i] * gain

# voice: split at the pause points and shift each piece
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT/'audio/vo.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
vo_in = np.frombuffer(raw, np.float32).astype(float)
vo = np.zeros(N)
edges = [0] + [at for at, _ in F['pauses']] + [len(vo_in) / SR]
shift = F['lead']
for k, (a, b) in enumerate(zip(edges, edges[1:])):
    if k:
        shift += F['pauses'][k - 1][1]
    seg = vo_in[int(a * SR):int(b * SR)].copy()
    ramp = np.linspace(0, 1, int(.008 * SR))
    seg[:len(ramp)] *= ramp
    seg[-len(ramp):] *= ramp[::-1]
    add(vo, a + shift, seg)
vo /= np.abs(vo).max() / .8

# music: 120 bpm, Am-F-C-G
def kick():
    t = t_(.28); return np.sin(2 * np.pi * (48 * t + 90 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .1)
def hat(d=.05):
    return filt(rng.standard_normal(len(t_(d))), 7000, 'high') * np.exp(-t_(d) / (d / 4))
def clap():
    t = t_(.18); return filt(rng.standard_normal(len(t)), [900, 3500], 'bandpass') * np.exp(-t / .045)
def tone(f, d, decay, harm=(1, .4, .2)):
    t = t_(d); y = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    return y * np.exp(-t / decay) * np.minimum(1, t / .005)

music = np.zeros(N)
chords = [(55.0, (220, 261.6, 329.6)), (43.65, (174.6, 220, 261.6)), (65.4, (261.6, 329.6, 392)), (49.0, (196, 246.9, 293.7))]
beat = .5
for i in range(int(C['DUR'] / beat) + 1):
    t = i * beat
    root, notes = chords[(i // 4) % 4]
    add(music, t, kick(), .9)
    add(music, t + .25, hat(), .22)
    if i % 2:
        add(music, t, clap(), .35)
    add(music, t + .25, tone(root * 2, .22, .12), .4)
    for j in range(4):
        add(music, t + j * .125, tone(notes[(i * 4 + j) % 3] * (2 if j % 2 else 1), .18, .07), .09)
    if i % 4 == 0:
        for f in notes:
            add(music, t, tone(f, 2.0, 1.2, (1, .15)), .06)
music /= np.abs(music).max()
bed = music.copy()

# duck under the voice, and drop out just before the RM8 line
env = np.convolve(np.abs(vo), np.ones(int(.12 * SR)) / int(.12 * SR), 'same')
music *= 1 - .55 * np.clip(env / .06, 0, 1)
at = lambda v: v + F['lead'] + sum(p for a, p in F['pauses'] if v >= a)
line = at(24.29)
drop = np.ones(N)
a, b, r = int((line - .5) * SR), int(line * SR), int(.08 * SR)
drop[a:b] = 0
drop[a - r:a] = np.linspace(1, 0, r)
drop[b:b + r] = np.linspace(0, 1, r)
music *= drop
music[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))

sfx = np.zeros(N)
def whoosh(d):
    t = t_(d); x = filt(rng.standard_normal(len(t)), [500, 5000], 'bandpass'); return x * np.sin(np.pi * t / d) ** 2
def pop():
    t = t_(.12); return np.sin(2 * np.pi * (500 * t + 3500 * t ** 2)) * np.exp(-t / .03)
def boom():
    t = t_(.9)
    low = np.sin(2 * np.pi * (38 * t + 80 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / .3)
    shine = sum(np.sin(2 * np.pi * f * t) for f in (1760, 2637, 3520)) / 3 * np.exp(-t / .25)
    return low + .25 * shine
for c in C['cuts']:
    d = .42 if c in C['whips'] else .26
    add(sfx, c - d / 2, whoosh(d), .5 if c in C['whips'] else .28)   # peaks on the cut frame
for p in C['pops']:
    add(sfx, p, pop(), .28)
for h in C['hits']:
    add(sfx, h, boom(), .75)
add(sfx, .02, boom(), .6)
add(sfx, at(37.2) + .35, filt(pop(), 1200, 'high'), .6)

mix = vo + .2 * music + .45 * sfx
mix /= max(1, np.abs(mix).max() / .97)
wavfile.write(ROOT/'out/mix.wav', SR, (mix * 32767).astype(np.int16))

# ~21 s cut for Meta: whole phrases from the full film, voice+SFX sliced, music re-laid continuously
S = C['start']
short = [(0, S['intro']), (S['p88'], S['fridge']), (S['benefits'], S['rm8']), (at(37.2) - .1, C['DUR'])]
voice = vo + .45 * sfx
ramp = np.linspace(0, 1, int(.008 * SR))
parts = []
for a, b in short:
    x = voice[int(a * SR):int(b * SR)].copy()
    x[:len(ramp)] *= ramp
    x[-len(ramp):] *= ramp[::-1]
    parts.append(x)
x = np.concatenate(parts)
m = bed[:len(x)].copy()
env = np.convolve(np.abs(x), np.ones(int(.12 * SR)) / int(.12 * SR), 'same')
m *= 1 - .55 * np.clip(env / .06, 0, 1)
m[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))
x = x + .2 * m
x /= max(1, np.abs(x).max() / .97)
wavfile.write(ROOT/'out/mix-short.wav', SR, (x * 32767).astype(np.int16))
frames = '+'.join(f'between(n,{round(a * 30)},{round(b * 30) - 1})' for a, b in short)
(ROOT/'out/short.filter').write_text(f"select='{frames}',setpts=N/30/TB")
