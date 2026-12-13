"""Original procedural SFX + music bed (no third-party assets). Writes public/audio/{sfx,music}.wav. numpy only."""
import json, wave, os, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(f"{R}/src/timeline.json")); OFF = T["off"]; V = lambda t: t + OFF
sr = 44100; N = T["total"] * sr; rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * sr)) / sr
noise = lambda d: rng.standard_normal(int(d * sr))
ex = lambda d, k: np.exp(-tt(d) * k)
def lp(x, fc):  # one-pole lowpass as an exponential-kernel convolution
    a = 1 - np.exp(-2 * np.pi * fc / sr); k = a * (1 - a) ** np.arange(min(len(x), int(8 / a) + 1)); return np.convolve(x, k)[: len(x)]
hp = lambda x, fc: x - lp(x, fc)
def sweep(d, f0, f1): f = f0 * (f1 / f0) ** (tt(d) / d); return np.sin(2 * np.pi * np.cumsum(f) / sr)
def whoosh(d, up=True, lo=300, hi=5000):  # noise whose lowpass cutoff sweeps lo<->hi (blend of 6 fixed lowpasses)
    u = tt(d) / d; u = u if up else 1 - u; x = noise(d); fcs = lo * (hi / lo) ** np.linspace(0, 1, 6)
    out = sum(lp(x, fc) * np.clip(1 - np.abs(u * 5 - i), 0, 1) for i, fc in enumerate(fcs))
    return out * np.sin(np.pi * tt(d) / d) ** 1.5 * 3
def thump(f=110, d=0.2): return sweep(d, f * 1.6, f) * ex(d, 18) + lp(noise(d), 600) * ex(d, 35) * 0.4
def click(): return hp(noise(0.03), 2000) * ex(0.03, 150) * 0.8 + np.sin(2 * np.pi * 1700 * tt(0.03)) * ex(0.03, 120) * 0.5
def pop(f=620): return sweep(0.12, f, f * 1.6) * ex(0.12, 28)
def bell(f, d=0.9): return (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt(d))) * ex(d, 5)
def saw(f, d): return 2 * ((f * tt(d)) % 1) - 1
def add(buf, t, sig, g=1.0):
    i = int(t * sr); sig = sig[: max(0, N - i)]
    if i < N and len(sig): buf[i:i + len(sig)] += sig * g
sfx = np.zeros(N)
for s in T["scenes"].values():
    if s[0] > 0: add(sfx, s[0] - 0.12, whoosh(0.45), 0.35)
add(sfx, 0.15, bell(1318, 0.6), 0.3); add(sfx, 0.15, bell(1760, 0.5), 0.3); add(sfx, 0.5, bell(1760, 0.5), 0.3)       # alert beeps (hook)
add(sfx, V(8.4), click(), 0.9); add(sfx, V(8.45), thump(180, 0.12), 0.5)                                         # plug out
add(sfx, V(13.4), thump(95, 0.3), 0.9); add(sfx, V(13.45), whoosh(0.7, True, 400, 3000), 0.3)                    # cover opens
for t in (V(16.4), V(17.3)): [add(sfx, t + j * 0.12, click(), 0.5) for j in range(4)]                            # twist
for t in (V(17.0), V(17.9)): add(sfx, t, whoosh(0.8, False, 300, 3500), 0.45)                                   # old filter out
for t in (V(20.9), V(21.6)): add(sfx, t, whoosh(0.7, True, 300, 3000), 0.4); add(sfx, t + 0.75, thump(100, 0.25), 0.9)  # new in
for t in (V(24.2), V(25.4)): add(sfx, t, pop(700), 0.5)
add(sfx, V(26.8), bell(1046, 0.8), 0.3); add(sfx, V(28.9), thump(90, 0.3), 0.9)                                  # cover closes
add(sfx, V(32.35), click(), 0.9); add(sfx, V(32.4), thump(160, 0.12), 0.5)                                        # plug in
add(sfx, V(33.8), click(), 1.0)                                                                                  # reset press
add(sfx, V(33.8), 0.12 * sweep(1.2, 500, 1500) * np.minimum(tt(1.2) * 5, 1) * np.minimum((1.2 - tt(1.2)) * 8, 1), 0.7)
for i, f in enumerate((523, 659, 784, 1046)): add(sfx, V(35.3) + i * 0.09, bell(f, 1.2), 0.4)                    # success chime
add(sfx, V(37.0), lp(noise(2.6), 3500) * 0.25 * np.minimum(tt(2.6) * 6, 1) * np.minimum((2.6 - tt(2.6)) * 4, 1), 0.5)  # water
add(sfx, V(40.3), pop(900), 0.5)
# music: 108 bpm, soft, ducked under the voice
bpm = 108; beat = 60 / bpm; mus = np.zeros(N); ch = [(110, 130.8, 164.8), (87.3, 130.8, 174.6), (98, 123.5, 146.8), (82.4, 123.5, 164.8)]
for b in range(int(T["total"] / beat)):
    t = b * beat; c = ch[(b // 8) % 4]
    add(mus, t, sweep(0.25, 140, 45) * ex(0.25, 11), 0.5 if t > 6 else 0.3)
    add(mus, t + beat / 2, hp(noise(0.05), 7000) * ex(0.05, 90), 0.1)
    add(mus, t + beat / 2, lp(saw(c[0] / 2, 0.3), 260) * ex(0.3, 6), 0.4)
    for k in range(4): add(mus, t + k * beat / 4, lp(saw(c[[0, 1, 2, 1][k]] * 2, 0.15), 3500) * ex(0.15, 14), 0.1)
duck = np.ones(N)
for a, b, *_ in T["cap"]: duck[int(V(a) * sr): int(V(b) * sr)] = 0.4
duck = lp(duck, 6)
mus *= duck
fade = np.minimum(1, np.minimum(tt(T["total"]) , T["total"] - tt(T["total"])) * 1.0)
def save(name, x, peak):
    x = x / max(1e-9, np.abs(x).max()) * peak; st = np.stack([x, x], 1)
    with wave.open(f"{R}/public/audio/{name}.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st * 32767).astype("<i2").tobytes())
save("sfx", sfx, 0.8); save("music", mus * fade, 0.35)
print("ok")
