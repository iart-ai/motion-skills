"""Word timings for the edit. Usage: align.py <subtitles.srt> <a-roll seconds>  |  align.py --fake
Spreads each SRT cue's time over its words by character length (no ASR available here).
shortcut: proportional split inside a cue, upgrade to forced alignment if captions drift visibly."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ts(s): h, m, rest = s.replace(",", ".").split(":"); return int(h) * 3600 + int(m) * 60 + float(rest)
def spread(text, s, e, out):
    ws = text.split(); tot = sum(len(w) + 1 for w in ws); t = s
    for w in ws:
        d = (e - s) * (len(w) + 1) / tot; out.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)}); t += d
words = []
if sys.argv[1] == "--fake":  # placeholder for layout work before the A-roll exists (2.7 words/s)
    t = 0.4
    for para in open(f"{R}/scripts/script.txt").read().split("\n\n"):
        n = len(para.split()); spread(para, t, t + n / 2.7, words); t += n / 2.7 + 0.35
    dur = t + 0.6
else:
    blocks = re.split(r"\n\s*\n", open(sys.argv[1], encoding="utf-8-sig").read().strip())
    for b in blocks:
        ln = b.strip().splitlines(); i = next(k for k, l in enumerate(ln) if "-->" in l)
        a, z = [ts(x.strip()) for x in ln[i].split("-->")]; spread(" ".join(ln[i + 1:]), a, z, words)
    dur = float(sys.argv[2])
assert words and all(w["e"] >= w["s"] for w in words)
json.dump({"dur": round(dur, 3), "words": words}, open(f"{R}/src/timing.json", "w"), ensure_ascii=False, indent=0)
print(len(words), "words,", round(dur, 2), "s")
