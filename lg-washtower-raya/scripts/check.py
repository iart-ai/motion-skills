"""Render check: python3 scripts/check.py out/main.mp4 [first frame]. Fails on stale tiles: single-frame flicker, or a scene's paper colour covering the picture outside the wipes.
Also checks lg-sbs-635 and lg-fitmax-580 (timeline.json is found from the video's path). Their scenes have no paper colour, so only flicker is checked: render with concurrency 2 or more."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

T = json.loads((Path(sys.argv[1]).resolve().parents[1] / 'src/timeline.json').read_text())
FPS, W, H, off = T['fps'], 108, 192, int(sys.argv[2]) if len(sys.argv) > 2 else 0
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(int)[:, 52:138]      # below the headlines, above the sheet
lens = [round(s['dur'] * FPS) for s in T['scenes']]
starts = [sum(lens[:i]) for i in range(len(lens))]
bad = []
for i in range(len(f)):
    n = i + off
    if n >= sum(lens):
        break
    if any(abs(n - s) <= 8 for s in starts[1:]):
        continue
    k = max(j for j, s in enumerate(starts) if s <= n)
    paper, flat = T['scenes'][k].get('paper'), 0
    if paper:
        colour = np.array([int(paper[c:c + 2], 16) for c in (1, 3, 5)]) * .97
        flat = (np.abs(f[i] - colour).max(-1) < 14).mean()
    flick = 0
    if 0 < i < len(f) - 1:
        a, b, c = f[i - 1], f[i], f[i + 1]
        flick = ((np.abs(a - b).max(-1) > 50) & (np.abs(b - c).max(-1) > 50) & (np.abs(a - c).max(-1) < 25)).mean()
    if flat > .06 or flick > (.12 if paper else .03):
        bad.append(f'{n / FPS:.2f}s flat={flat:.2f} flicker={flick:.2f}')
print(f'{len(f)} frames,', 'OK' if not bad else 'STALE TILES:\n' + '\n'.join(bad))
sys.exit(bool(bad))
