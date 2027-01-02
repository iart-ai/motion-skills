"""python3 scripts/combo_repair.py out/X.mp4 '<props json>' [a-b ...]
Chromium sometimes drops raster tiles on a single frame. Finds such frames, renders them again and lays them over the video, in place.
Extra ranges (frames a to b) are rendered again too: use them after a small change instead of a full render. BROWSER as in combo_build.sh."""
import os, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
vid, props, extra = Path(sys.argv[1]).resolve(), sys.argv[2], [tuple(map(int, r.split('-'))) for r in sys.argv[3:]]
FPS, W, H, LIMIT = 30, 108, 192, .15                  # the film's own shakes and flashes stay under .12

def glitches(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(int)
    d = np.abs(f[1:] - f[:-1]).max(-1) > 50
    return [i for i in range(1, len(f) - 1) if (d[i - 1] & d[i] & (np.abs(f[i + 1] - f[i - 1]).max(-1) < 25)).mean() > LIMIT]

for attempt in range(3):
    spans = extra + [(i, i) for i in glitches(vid) if not any(a <= i <= b for a, b in extra)]
    if not spans:
        print(vid.name, 'clean'); break
    print(vid.name, 'render again:', spans, flush=True)
    parts = []
    for a, b in spans:
        q = vid.with_name(f'{vid.stem}-fix{a}.mp4'); parts.append(q)
        a0 = max(0, a - 3)                            # a short run-up, so a one-frame patch is not the browser's first frame
        subprocess.run(['npx', 'remotion', 'render', 'src/index.ts', 'Combo', q, f'--frames={a0}-{b}', f'--props={props}', '--codec=h264', '--crf=12', '--muted', '--log=error']
                       + ([f"--browser-executable={os.environ['BROWSER']}"] if os.environ.get('BROWSER') else []), cwd=ROOT, check=True)
    g, last = '', '0:v'
    for k, (a, b) in enumerate(spans, 1):
        a0 = max(0, a - 3)
        g += f"[{k}:v]setpts=PTS-STARTPTS+{a0}/{FPS}/TB[p{k}];[{last}][p{k}]overlay=eof_action=pass:enable='between(t,{(a - .5) / FPS:.5f},{(b + .5) / FPS:.5f})':format=yuv420[v{k}];"; last = f'v{k}'
    tmp = vid.with_name(vid.stem + '-tmp.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, *[x for q in parts for x in ('-i', q)], '-filter_complex', g.rstrip(';'), '-map', f'[{last}]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'fast', '-crf', '14', '-pix_fmt', 'yuv420p',
                    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'copy', tmp], check=True)
    tmp.replace(vid); extra = []
    for q in parts: q.unlink()
else:
    sys.exit(f'{vid.name}: still glitching at {glitches(vid)}')
