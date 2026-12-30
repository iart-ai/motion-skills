"""public/audio/vo1..7.mp3 (ElevenLabs) + original synth music bed (ducked) + SFX on timeline.json cues -> public/audio/mix.wav, -14 LUFS."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'public/audio'
T = json.loads((ROOT / 'src/timeline.json').read_text())
SR, FPS = 48000, T['fps']
lens = [round(s['dur'] * FPS) / FPS for s in T['scenes']]
starts = [sum(lens[:i]) for i in range(len(lens))]
DUR = sum(lens)
N = int(DUR * SR)
rng = np.random.default_rng(508)
tt = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, kind: sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)

def add(bus, t, x, gain=1.0):
    i = max(0, int(round(t * SR)))
    if i < N:
        bus[i:i + len(x)] += x[:N - i] * gain

# ---- voice-over: one take per scene, sped up without changing pitch ----
vo = np.zeros(N)
for k, (s, t0) in enumerate(zip(T['scenes'], starts), 1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', A / f'vo{k}.mp3', '-af', f"atempo={T['tempo']},highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120",
                          '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    x /= np.abs(x).max() / .9
    assert s['vo'] + len(x) / SR <= s['dur'] + .15, f"vo{k} is longer than scene {s['id']}: {s['vo'] + len(x) / SR:.2f}s"
    add(vo, t0 + s['vo'], x)

# ---- music: 100 bpm, warm pad + soft pulse, Am-F-C-G ----
def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr)
    return e
def sine(f, d): return np.sin(2 * np.pi * f * tt(d))
def pad(f, d): return sum(sine(f * m, d) for m in (.997, 1, 1.003)) * env(int(d * SR), .5, .7) / 3
def pluck(f, d=.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.exp(-t / .16) * np.minimum(1, t / .004)
def kick(): t = tt(.3); return np.sin(2 * np.pi * (45 * t + 2.2 * (1 - np.exp(-t / .03)))) * np.exp(-t / .11)
def hat(): t = tt(.05); return filt(rng.standard_normal(len(t)), 8000, 'highpass') * np.exp(-t / .012)

def clap():
    t = tt(.16); return filt(rng.standard_normal(len(t)), [900, 5000], 'bandpass') * np.exp(-t / .035)
def bass(f, d=.24): t = tt(d); return np.tanh(2 * np.sin(2 * np.pi * f * t)) * env(len(t), .004, .08)

beat = 60 / 112; bar = beat * 4
chords = [(55.0, (220, 261.6, 329.6)), (43.65, (174.6, 220, 261.6)), (65.4, (196, 261.6, 329.6)), (49.0, (196, 246.9, 293.7))]
arp = [0, 1, 2, 1, 2, 0, 1, 2]
DROP = starts[0] + 3.1                                # beat drops on "Tengok yang ni!"
music = np.zeros(N)
off = DROP % bar - bar                                # bar line sits exactly on the drop
for b in range(int(DUR / bar) + 2):
    t0 = off + b * bar
    root, notes = chords[b % 4]
    if t0 >= 0:
        for f in notes:
            add(music, t0, pad(f, bar + .5), .13)
    for i in range(8):
        t = t0 + i * beat / 2
        if t < 0:
            continue
        add(music, t, pluck(notes[arp[i]] * 2), .10 if i % 2 else .14)
        if t < DROP - .01:
            continue
        add(music, t, bass(root * 2 if i != 5 else root * 3), .16 if i in (0, 3, 5, 6) else 0)
        add(music, t + (beat / 4 if i == 7 else 0), hat(), .20 if i % 2 else .10)
        if i % 2 == 0:
            add(music, t, kick(), .42)
        if i in (2, 6):
            add(music, t, clap(), .5)
music = filt(music, 6500, 'lowpass')
music /= np.abs(music).max()
w = int(.25 * SR)
c = np.cumsum(np.pad(np.abs(vo), (w // 2, w - w // 2)))
talk = np.clip((c[w:] - c[:-w]) / w / .04, 0, 1)
music *= .5 * (1 - .6 * talk)
k0, k1 = int((starts[2] + 1.0) * SR), int((starts[2] + 2.3) * SR)
music[k0:k1] *= .12                                    # near silence so the real knock is heard
music[:int(.3 * SR)] *= np.linspace(0, 1, int(.3 * SR))
music[-int(.6 * SR):] *= np.linspace(1, .2, int(.6 * SR))

# ---- sound effects ----
def whoosh(d=.4):
    t = tt(d); return filt(rng.standard_normal(len(t)), [500, 4000], 'bandpass') * np.sin(np.pi * t / d) ** 2
def rip():                                          # torn paper: grainy noise
    t = tt(.4); grit = np.repeat(rng.random(len(t) // 96 + 1) ** 2, 96)[:len(t)]
    return filt(rng.standard_normal(len(t)), [1200, 9000], 'bandpass') * grit * np.sin(np.pi * (t / .4) ** .7) ** 2
def impact():
    t = tt(.9); y = np.sin(2 * np.pi * (44 * t + 4 * (1 - np.exp(-t / .05)))) * np.exp(-t / .25)
    return y + filt(rng.standard_normal(len(t)), 700, 'lowpass') * np.exp(-t / .07) * .7
def pop():
    t = tt(.12); return np.sin(2 * np.pi * (480 * t + 3200 * t ** 2)) * np.exp(-t / .03)
def shine():
    t = tt(.8); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) * np.minimum(1, t / (.01 + i * .03)) for i, (f, d) in enumerate(((1568, .22), (2349, .18), (3136, .14)))) / 2
def tick():
    t = tt(.5); return np.sin(2 * np.pi * np.cumsum(500 + 1800 * t / .5) / SR) * (np.sin(2 * np.pi * 22 * t) > .6) * env(len(t), .01, .15)
def coin():
    t = tt(.35); return np.sin(2 * np.pi * np.where(t < .07, 1975, 2637) * t) * np.exp(-t / .11)

def knock():                                        # original sound of IMG_3534
    x = wavfile.read(A / 'knock.wav')[1].astype(float); return x / np.abs(x).max()

FX = {'knock': (knock, 1.5, 0), 'whoosh': (whoosh, .3, -.15), 'impact': (impact, .55, 0), 'pop': (pop, .2, 0), 'shine': (shine, .13, 0), 'tick': (tick, .2, 0), 'coin': (coin, .14, 0)}
sfx = np.zeros(N)
for s, t0 in zip(T['scenes'], starts):
    for kind, times in T['cues'].get(s['id'], {}).items():
        fn, gain, shift = FX[kind]
        for t in times:
            add(sfx, t0 + t + shift, fn(), gain)
for t0 in starts[1:]:                               # paper wipe between scenes
    add(sfx, t0 - .25, rip(), .6)
    add(sfx, t0 - .25, whoosh(.5), .3)

mix = vo + music + sfx * .6
mix /= max(1, np.abs(mix).max() / .97)
wavfile.write(A / 'premix.wav', SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))

# two-pass loudness for Reels/TikTok
LN = 'loudnorm=I=-14:TP=-1.5:LRA=11'
log = subprocess.run(['ffmpeg', '-i', A / 'premix.wav', '-af', LN + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
m = json.loads(log[log.rindex('{'):])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A / 'premix.wav', '-af', f"{LN}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}",
                '-ar', str(SR), A / 'mix.wav'], check=True)
(A / 'premix.wav').unlink()
print(f'mix.wav {DUR:.2f}s  voice/music in speech: {20 * np.log10(np.sqrt(np.mean(vo[talk > .9] ** 2)) / np.sqrt(np.mean(music[talk > .9] ** 2))):.1f} dB')
