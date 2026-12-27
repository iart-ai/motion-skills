"""VO + original synth music (ducked under the voice) + SFX on the exact animation cues -> out/mix.wav."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
F = json.loads((ROOT/'film.json').read_text())
C = json.loads((ROOT/'out/cues.json').read_text())['cues']
DUR = F['dur']
N = int(DUR * SR)
rng = np.random.default_rng(8)
t_ = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, kind: sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
sweep = lambda f, t: np.sin(2 * np.pi * np.cumsum(f) / SR)

def add(bus, t, x, gain=1.0):
    i = int(round(t * SR))
    if 0 <= i < N:
        bus[i:i + len(x)] += x[:N - i] * gain

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT/'audio/vo.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
full = np.frombuffer(raw, np.float32)

def speed(x, tempo):                                           # faster voice, same pitch
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={tempo}', '-f', 'f32le', '-'],
                         input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).astype(float)

# same mapping as T() in film.js: the pieces play back to back at `tempo`, with `gaps` of silence before each
V = F['vo']
vo, gap, fade = np.zeros(N), 0, int(.008 * SR)
for (a, b), g in zip(V['pieces'], V['gaps']):
    gap += g
    x = speed(full[int(a * SR):int(b * SR)], V['tempo'])
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    add(vo, V['lead'] + a / V['tempo'] + gap, x)
vo /= np.abs(vo).max() / .85

# ---- music: 120 bpm, bouncy, C-G-Am-F ----
def tone(f, d, decay, harm=(1, .4, .2)):
    t = t_(d); y = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    return y * np.exp(-t / decay) * np.minimum(1, t / .005)
def kick():
    t = t_(.28); return np.sin(2 * np.pi * (48 * t + 90 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .1)
def noise(d, lo, hi, decay):
    t = t_(d); return filt(rng.standard_normal(len(t)), [lo, hi], 'bandpass') * np.exp(-t / decay)

music, beat = np.zeros(N), .5
chords = [(65.4, (261.6, 329.6, 392)), (49.0, (246.9, 293.7, 392)), (55.0, (261.6, 329.6, 440)), (43.65, (261.6, 349.2, 440))]
hook = [0, 2, 1, None, 2, 0, 1, None]
for i in range(int(DUR / beat) + 1):
    t = i * beat
    root, notes = chords[(i // 4) % 4]
    add(music, t, kick(), .7)
    add(music, t + beat / 2, noise(.05, 7000, 14000, .012), .5)
    if i % 2:
        add(music, t, noise(.18, 900, 3500, .045), .35)
    for j, mul in enumerate((2, 4)):
        add(music, t + j * beat / 2, tone(root * mul, .22, .12), .28)
    for j in range(2):
        k = hook[(i * 2 + j) % 8]
        if k is not None:
            add(music, t + j * beat / 2, tone(notes[k] * 2, .32, .12, (1, .15, .1)), .14)
    if i % 4 == 0:
        for f in notes:
            add(music, t, tone(f, beat * 4, 1.4, (1, .15)), .06)
music /= np.abs(music).max()

env = np.convolve(np.abs(vo), np.ones(int(.18 * SR)) / int(.18 * SR), 'same')
music *= 1 - .62 * np.clip(env / .05, 0, 1)
music[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))
music[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))

# ---- sound effects ----
def whoosh(d=.45):
    t = t_(d); return filt(rng.standard_normal(len(t)), [400, 4500], 'bandpass') * np.sin(np.pi * t / d) ** 2
def pop():
    t = t_(.12); return np.sin(2 * np.pi * (500 * t + 3500 * t ** 2)) * np.exp(-t / .03)
def boing():
    t = t_(.42)
    f = 190 + 260 * np.exp(-t / .12) * np.abs(np.sin(2 * np.pi * 9 * t)) + 120 * t
    return sweep(f, t) * np.exp(-t / .13) * np.minimum(1, t / .004)
def ding():
    t = t_(.55); return (np.sin(2 * np.pi * 1568 * t) + .5 * np.sin(2 * np.pi * 2349 * t) + .25 * np.sin(2 * np.pi * 3136 * t)) * np.exp(-t / .14) / 1.75
def splash():
    y = noise(.35, 600, 6000, .08) * .7
    for k in range(5):                                            # bubbles
        t = t_(.09); b = sweep(500 + k * 140 + 4200 * t, t) * np.sin(np.pi * t / .09)
        i = int((.02 + .055 * k) * SR); y[i:i + len(b)] += b[:len(y) - i] * .5
    return y
def stamp():
    y = kick() * 1.2
    n = noise(.12, 200, 2500, .03); y[:len(n)] += n
    return y
def rip():                                                   # torn paper: grainy noise with a rising edge
    t = t_(.42)
    grit = np.repeat(rng.random(len(t) // 96 + 1) ** 2, 96)[:len(t)]
    return filt(rng.standard_normal(len(t)), [1200, 9000], 'bandpass') * grit * np.sin(np.pi * (t / .42) ** .7) ** 2
def snap():                                                  # a card slapped on the table
    return noise(.09, 700, 7000, .016) * 1.3 + np.pad(tone(150, .05, .02), (0, len(t_(.09)) - len(t_(.05))))
def coin():
    t = t_(.3); return (np.sin(2 * np.pi * 1975 * t) * (t < .07) + np.sin(2 * np.pi * 2637 * t) * (t >= .07)) * np.exp(-t / .1)

sfx = np.zeros(N)
for c in C['whooshes']:
    add(sfx, c - .2, whoosh(.4), .35)
    add(sfx, c - .2, rip(), .75)
for p in C['pops']:
    add(sfx, p, pop(), .2)
for p in C['bounces']:
    add(sfx, max(0, p), boing(), .32)
for p in C['snaps']:
    add(sfx, p, snap(), .45)
for p in C['dings']:
    add(sfx, p, ding(), .2)
for p in C['splashes']:
    add(sfx, p, splash(), .3)
for p in C['stamps']:
    add(sfx, p, stamp(), .55)
for p in C['typing']:
    add(sfx, p, noise(.035, 1800, 7000, .006) * (.7 + .6 * rng.random()), .42)
for p in C['coins']:
    for k in range(9):
        add(sfx, p + k * .13 + rng.random() * .04, coin(), .13)
mix = vo + .22 * music + .42 * sfx
mix /= max(1, np.abs(mix).max() / .97)
assert np.abs(vo[int((DUR - .3) * SR):]).max() < .02, 'voice-over runs past the end of the film'
wavfile.write(ROOT/'out/mix.wav', SR, (mix * 32767).astype(np.int16))
