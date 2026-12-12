"""Original procedural SFX + music bed (no third-party assets). Writes public/audio/{sfx,music}.wav, ducked under the voice-over."""
import json, wave, numpy as np, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(f"{R}/src/timeline.json")); E = T["ev"]
sr = 44100; N = T["total"] * sr; rng = np.random.default_rng(7)
def zeros(): return np.zeros((N, 2))
def tt(d): return np.arange(int(d * sr)) / sr
def noise(d): return rng.standard_normal(int(d * sr))
def lp(x, fc):  # one-pole lowpass, fc scalar or array
    fc = np.broadcast_to(fc, x.shape).astype(float); a = 1 - np.exp(-2 * np.pi * fc / sr); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def add(buf, t, sig, g=1.0, pan=0.0):
    i = int(t * sr); sig = sig[: max(0, N - i)]
    if i >= N or len(sig) == 0: return
    buf[i:i + len(sig), 0] += sig * g * (1 - max(pan, 0)); buf[i:i + len(sig), 1] += sig * g * (1 + min(pan, 0))
def mix(*a):
    n = max(len(x) for x in a); o = np.zeros(n)
    for x in a: o[: len(x)] += x
    return o
def ex(d, k): return np.exp(-tt(d) * k)
def sweep(d, f0, f1):  # exponential freq sweep -> sine
    f = f0 * (f1 / f0) ** (tt(d) / d); return np.sin(2 * np.pi * np.cumsum(f) / sr)
def whoosh(d, up=True, lo=300, hi=6000):
    x = noise(d); u = tt(d) / d; sh = np.sin(np.pi * u) ** 1.5
    fc = lo * (hi / lo) ** (u if up else 1 - u); return lp(x, fc) * sh * 3
def impact(d=1.4, f=48):
    x = sweep(d, 140, f) * ex(d, 3.2) + lp(noise(d), 900) * ex(d, 6) * 0.5
    return x + 0.35 * lp(noise(d), 400) * ex(d, 2.2)
def click(): return (hp(noise(0.03), 2000) * ex(0.03, 150) * 0.8 + np.sin(2 * np.pi * 1700 * tt(0.03)) * ex(0.03, 120) * 0.5)
def pop(f=620): return sweep(0.12, f, f * 1.6) * ex(0.12, 28)
def bell(f, d=0.9): return (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt(d))) * ex(d, 5)
def tick(): return hp(noise(0.012), 3000) * ex(0.012, 380) * 0.7
def thump(f=110, d=0.18): return sweep(d, f * 1.6, f) * ex(d, 20) + lp(noise(d), 600) * ex(d, 35) * 0.4
def saw(f, d): ph = (np.cumsum(np.broadcast_to(f, (int(d * sr),))) / sr) % 1; return 2 * ph - 1
sfx = zeros()
# --- hook + transitions
add(sfx, E["hit0"], impact(1.0, 55), 0.5); add(sfx, E["hit1"], impact(1.5), 0.8); add(sfx, E["notif"], mix(bell(1318, 0.7), bell(1760, 0.7) * 0.6), 0.3)
for k in ("swipe1", "swipe2", "swipe3"): add(sfx, E[k], whoosh(0.28, True, 1500, 9000), 0.35)
for k in ("whoosh1", "whoosh2", "zoom2", "whoosh3", "whoosh4", "whoosh5"): add(sfx, E[k] if k != "whoosh1" else E[k], whoosh(1.1 if k != "whoosh4" else 0.7, k not in ("whoosh2",)), 0.5)
# --- site / UI
for k in ("click2", "click2b", "click3", "click4"): add(sfx, E[k], click(), 0.9); add(sfx, E[k] + 0.02, pop(700), 0.35)
add(sfx, E["load3"], mix(pop(500), pop(750)), 0.4)
for i, t in enumerate(E["cardpop"]): add(sfx, t, pop(480 + 70 * i), 0.3, pan=(-0.4, 0.4)[i % 2])
for t in E["hover3"]: add(sfx, t, tick() * 2, 0.5)
for t in E["typing"]:
    for j in range(7): add(sfx, t + j * 0.11 + rng.random() * 0.03, tick(), 0.6)
for k in ("send1", "send2"): add(sfx, E[k], sweep(0.18, 500, 1100) * ex(0.18, 14), 0.5)
for k in ("notif1", "notif2"): add(sfx, E[k], mix(bell(1046, 0.5), bell(1568, 0.6) * 0.8), 0.35)
# --- confirm
for i, f in enumerate((523, 659, 784, 1046)): add(sfx, E["chime5"] + i * 0.09, bell(f, 1.2), 0.35)
add(sfx, E["hit5"], impact(1.2, 60), 0.6); add(sfx, E["box5"], whoosh(0.6, False), 0.4); add(sfx, E["hit5b"], impact(1.4, 52), 0.7)
# --- truck: engine + driving, brake, door, steps, handling
d = 6.2; u = tt(d) / d; rpm = 32 + 20 * np.sin(np.minimum(u, 1) * np.pi * 0.5) * (1 - u) ** 0.3
eng = (saw(rpm * 1.0, d) + 0.6 * saw(rpm * 2.01, d) + 0.3 * saw(rpm * 3.02, d)) * (0.75 + 0.25 * np.sin(2 * np.pi * rpm * 0.5 * tt(d)))
eng = lp(eng, 380 + 120 * u) * np.minimum(tt(d) * 2, 1) * np.minimum((d - tt(d)) * 1.5, 1) * 0.7 + lp(noise(d), 200) * 0.25 * np.minimum(tt(d), 1)
add(sfx, E["truckStart"], eng, 0.7, pan=0.2)
idle = lp(saw(np.full(int(5 * sr), 27.0), 5) , 250) * 0.5 * np.minimum(tt(5) * 3, 1) * np.minimum((5 - tt(5)) * 1.0, 1); add(sfx, E["brake"] + 0.9, idle, 0.5)
add(sfx, E["brake"], hp(noise(1.2), 2500) * ex(1.2, 3) * 0.7 + np.sin(2 * np.pi * (2600 - 600 * tt(1.2)) * tt(1.2)) * ex(1.2, 4) * 0.1, 0.6)
add(sfx, E["door"], thump(90, 0.3), 0.9); add(sfx, E["door"] + 0.35, hp(noise(0.7), 800) * np.sin(np.pi * tt(0.7) / 0.7) * 0.25, 0.5); add(sfx, E["door"] + 0.8, thump(70, 0.35), 0.9)
for i, t in enumerate(E["steps"]): add(sfx, t, thump(140 - 12 * (i % 2), 0.1) * 0.8, 0.5, pan=-0.2 + 0.4 * (i % 2))
add(sfx, E["thunk"], thump(85, 0.25), 0.9); add(sfx, E["thunk"] + 1.6, thump(90, 0.25), 0.7)
rs = E["riserEnd"] - 41.0; x = lp(noise(rs), np.linspace(300, 9000, int(rs * sr))) * np.linspace(0, 1, int(rs * sr)) ** 2
add(sfx, 41.0, x, 0.45)
add(sfx, E["hit7"], impact(2.2, 45), 1.0); add(sfx, E["hit7"], whoosh(0.9, True), 0.4)
add(sfx, E["logo7"], impact(2.5, 42), 1.0); add(sfx, E["logo7"], mix(bell(1046, 2), bell(2093, 2) * 0.5), 0.3)
# --- music: 124 bpm
bpm = 124; beat = 60 / bpm; mus = zeros()
sec = lambda t: 0 if t < 11 else 1 if t < 32 else 2 if t < 40 else 3 if t < 53 else 4
chords = [(110, 130.8, 164.8), (87.3, 130.8, 174.6), (98, 123.5, 146.8), (82.4, 123.5, 164.8)]  # Am F G Em
nb = int(T["total"] / beat)
for b in range(nb):
    t = b * beat; s = sec(t); ch = chords[(b // 8) % 4]
    if s in (1, 2, 3, 4) or b % 2 == 0: add(mus, t, sweep(0.28, 150, 45) * ex(0.28, 11), 0.55 if s else 0.3)
    if s >= 1:
        add(mus, t + beat / 2, hp(noise(0.05), 7000) * ex(0.05, 90), 0.12)
        if b % 2 == 1: add(mus, t, lp(noise(0.16), 5000) * ex(0.16, 22) * 0.7 + hp(noise(0.16), 1500) * ex(0.16, 30) * 0.3, 0.3)
    bass = ch[0] / 2; add(mus, t + beat / 2, lp(saw(bass, 0.3), 260) * ex(0.3, 6), 0.4 if s >= 1 else 0.22)
    if s >= 1:
        for k in range(4):
            f = ch[[0, 1, 2, 1][k]] * 2 * (2 if s >= 3 else 1); add(mus, t + k * beat / 4, lp(saw(f, 0.16), 3500) * ex(0.16, 14), 0.14 if s < 3 else 0.17, pan=0.3 * (k % 2 * 2 - 1))
    if b % 8 == 0 and s >= 2:
        pad = sum(lp(saw(f * (1 + dt), 8 * beat), 1200 + 600 * (s == 3)) for f in ch for dt in (-0.004, 0.004)); pad *= np.minimum(tt(8 * beat) * 2, 1) * np.minimum((8 * beat - tt(8 * beat)) * 2, 1)
        add(mus, t, pad, 0.07 if s == 2 else 0.1)
add(mus, 53.0, lp(sum(saw(f * 2, 7.0) for f in (110, 164.8, 220, 329.6)), 2500) * np.minimum(tt(7.0) * 4, 1) * np.minimum((7.0 - tt(7.0)) * 0.8, 1), 0.07)
# --- duck under voice-over
vo = np.zeros(N)
for k, t0 in T["vo"].items():
    w = wave.open(f"{R}/public/audio/{k}.wav"); d_ = w.getnframes(); i = int(t0 * sr); vo[i:i + d_] = 1; w.close()
env = lp(vo[:N], 6.0); duck = lambda g: 1 - g * np.clip(env * 1.3, 0, 1)
mus *= duck(0.45)[:, None]; sfx *= duck(0.3)[:, None]
for name, buf, peak in (("sfx", sfx, 0.9), ("music", mus, 0.8)):
    m = np.abs(buf).max(); buf *= peak / max(m, 1e-9)
    f = np.int16(np.clip(buf, -1, 1) * 32767); w = wave.open(f"{R}/public/audio/{name}.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(f.tobytes()); w.close()
print("ok")
