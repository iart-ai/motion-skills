"""Procedural SFX one-shots + a soft music bed (no third-party audio). Writes public/audio/*.wav."""
import os, wave, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f"{R}/public/audio"; sr = 44100; rng = np.random.default_rng(11)
def tt(d): return np.arange(int(d * sr)) / sr
def noise(d): return rng.standard_normal(int(d * sr))
def lp(x, fc):
    fc = np.broadcast_to(fc, x.shape).astype(float); a = 1 - np.exp(-2 * np.pi * fc / sr); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def ex(d, k): return np.exp(-tt(d) * k)
def sweep(d, f0, f1): f = f0 * (f1 / f0) ** (tt(d) / d); return np.sin(2 * np.pi * np.cumsum(f) / sr)
def mix(*a):
    o = np.zeros(max(len(x) for x in a))
    for x in a: o[: len(x)] += x
    return o
def at(sig, t): return np.concatenate([np.zeros(int(t * sr)), sig])
def save(name, x, g=0.9):
    x = x / (np.abs(x).max() + 1e-9) * g; x = np.stack([x, x], 1)
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype("<i2").tobytes())

def whoosh(d=0.35, lo=400, hi=8000):
    u = tt(d) / d; return lp(noise(d), lo * (hi / lo) ** u) * np.sin(np.pi * u) ** 1.5
def bell(f, d=0.8): return (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt(d))) * ex(d, 6)

save("whoosh", whoosh(), 0.8)
save("pop", sweep(0.12, 600, 980) * ex(0.12, 28), 0.7)
save("thump", sweep(0.25, 170, 60) * ex(0.25, 14) + lp(noise(0.25), 500) * ex(0.25, 30) * 0.4, 0.9)
save("ding", mix(bell(1318), at(bell(1760), 0.09) * 0.7), 0.6)
save("buzz", np.sign(np.sin(2 * np.pi * 110 * tt(0.32))) * ex(0.32, 6) * 0.5 + lp(noise(0.32), 900) * ex(0.32, 10) * 0.2, 0.5)
# "ka-ching": bright click + two bells
save("cash", mix(hp(noise(0.04), 3000) * ex(0.04, 90), at(bell(2093, 0.9), 0.05), at(bell(2637, 0.9), 0.12) * 0.8), 0.7)
save("stamp", mix(sweep(0.3, 120, 45) * ex(0.3, 10), lp(noise(0.12), 2500) * ex(0.12, 40) * 0.8), 0.95)

# soft music bed: 96 bpm, warm pad + light kick/hat, 64 s
bpm = 96; beat = 60 / bpm; D = 64.0; bed = np.zeros(int(D * sr))
chords = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]]  # A, G, F, G
bar = beat * 4
for i in range(int(D / bar)):
    seg = tt(bar); env = np.minimum(1, seg / 0.4) * np.minimum(1, (bar - seg) / 0.4)
    pad = sum(np.sin(2 * np.pi * f * seg) + 0.4 * np.sin(2 * np.pi * f * 2.001 * seg) for f in chords[i % 4]) * env * 0.12
    s = int(i * bar * sr); bed[s:s + len(pad)] += pad[: len(bed) - s]
for j in range(int(D / beat)):
    s = int(j * beat * sr); k = sweep(0.2, 120, 45) * ex(0.2, 18) * 0.5; h = hp(noise(0.03), 6000) * ex(0.03, 120) * 0.12
    bed[s:s + len(k)] += k[: len(bed) - s]
    s2 = int((j + 0.5) * beat * sr); bed[s2:s2 + len(h)] += h[: max(0, len(bed) - s2)]
save("music", bed * np.minimum(1, tt(D) / 1.5), 0.6)
print("ok")
