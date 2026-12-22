# Original background bed: 120 bpm, C-G-Am-F, 60 s. python3 audio/music.py out.wav
import sys, wave
import numpy as np

SR, DUR, BEAT = 48000, 60.0, 0.5
mix = np.zeros(int(SR * DUR))
rng = np.random.default_rng(1)

def add(at, sig, gain):
    i = int(at * SR)
    n = min(len(sig), len(mix) - i)
    if n > 0:
        mix[i:i + n] += sig[:n] * gain

def t(sec):
    return np.arange(int(SR * sec)) / SR

def note(midi, sec, decay, partials=(1, .35, .12)):
    x, f = t(sec), 440 * 2 ** ((midi - 69) / 12)
    s = sum(a * np.sin(2 * np.pi * f * (k + 1) * x) for k, a in enumerate(partials))
    return s * np.exp(-x * decay) * np.minimum(1, x / .005) * np.minimum(1, (sec - x) / .02)

x = t(.18)
kick = np.sin(2 * np.pi * (48 * x + 70 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 18)
hat = np.diff(rng.standard_normal(int(SR * .05) + 1)) * np.exp(-t(.05) * 90)

CHORDS = [(48, 60, 64, 67), (43, 59, 62, 67), (45, 60, 64, 69), (41, 60, 65, 69)]
for beat in range(int(DUR / BEAT)):
    at, root, *tri = beat * BEAT, *CHORDS[(beat // 4) % 4]
    add(at, kick, .55)
    add(at + BEAT / 2, hat, .10)
    add(at + BEAT / 2, note(root, .22, 6), .30)
    for k in range(2):
        add(at + k * BEAT / 2, note(tri[(beat * 2 + k) % 3] + 12, .4, 9), .14)
    if beat % 4 == 0:
        for m in tri:
            add(at, note(m, 2.0, .9, (1, .15)), .06)

mix *= np.minimum(1, t(DUR) / .3) * np.minimum(1, (DUR - t(DUR)) / 1.5)
mix /= np.abs(mix).max() / .8
assert len(mix) == SR * 60 and np.abs(mix).max() <= .81
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
