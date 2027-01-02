"""python3 -I scripts/combo_prep.py <folder with the 3 raw clips> <folder with presenter 1..4.webp> <LG Subscribe logo> [only these clips, e.g. b257]
Raw clips -> public/video/{wd518,b257,wt1410}.mp4 (uniform scale, light grade) and sticker cut-outs in public/img/combo:
products are cut by hand-traced outlines from the raw frames (pixels untouched), presenter by rembg. Originals are only read."""
import io, subprocess, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import numpy as np
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1]
RAW, PEOPLE, LOGO = map(Path, sys.argv[1:4])
ONLY = sys.argv[4:]
OUT, VID = ROOT / 'public/img/combo', ROOT / 'public/video'
OUT.mkdir(parents=True, exist_ok=True); VID.mkdir(parents=True, exist_ok=True)

# name: (file pattern, second of the cut-out frame, enlargement, outline in source pixels)
CLIPS = {
    'wd518': ('*IMG_3038.mp4', 9.0, 1, [(386, 487), (724, 498), (740, 520), (752, 566), (862, 585), (834, 800), (806, 1148), (760, 1635), (738, 1630), (718, 1662), (672, 1690), (650, 1696), (646, 1745), (600, 1785), (520, 1797), (440, 1787), (392, 1755), (384, 1560), (351, 1553), (355, 985), (361, 565), (385, 565)]),
    'b257': ('*IMG_3039.mp4', 0.3, 1, [(104, 141), (480, 138), (1002, 129), (1003, 180), (964, 1786), (500, 1778), (152, 1773)]),
    'wt1410': ('*video*.mp4', 1.0, 3, [(67, 52), (356, 24), (416, 94), (391, 440), (374, 722), (322, 845), (89, 782), (80, 480)]),
}

def sticker(rgb, alpha, edge, name):
    """Crop, white paper border, save."""
    pad = edge + 6
    box = alpha.point(lambda v: 255 * (v > 128)).getbbox()
    rgb, alpha = rgb.crop(box), alpha.crop(box)
    mask = Image.new('L', (rgb.width + 2 * pad, rgb.height + 2 * pad)); mask.paste(alpha, (pad, pad))
    border = mask
    for _ in range(edge // 4):
        border = border.filter(ImageFilter.MaxFilter(9))
    out = Image.new('RGBA', mask.size, (255, 255, 255, 0))
    out.putalpha(border.filter(ImageFilter.GaussianBlur(2.5)).point(lambda v: max(0, min(255, (v - 90) * 4))))
    out.paste(rgb, (pad, pad), alpha)
    out.save(OUT / f'{name}.png'); print(name, out.size)

jobs = []
for name, (pat, at, k, poly) in CLIPS.items():
    if ONLY and name not in ONLY:
        continue
    src = next(RAW.glob(pat))
    jobs.append(subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.5:3:3:0,eq=contrast=1.06:saturation=1.1:brightness=0.02',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-g', '15', '-pix_fmt', 'yuv420p', VID / f'{name}.mp4']))
    png = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(at), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(png)).convert('RGB')
    im = im.resize((im.width * k, im.height * k), Image.LANCZOS)
    if k > 1:
        im = im.filter(ImageFilter.UnsharpMask(4, 90, 2))
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in poly], fill=255)
    sticker(im, m.filter(ImageFilter.GaussianBlur(1)), 12, name)

if ONLY:
    sys.exit(any(j.wait() for j in jobs))

s = new_session('isnet-general-use')
for n in (1, 2, 3, 4):
    im = Image.open(PEOPLE / f'{n}.webp').convert('RGB')
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    a = remove(im, session=s).getchannel('A').point(lambda v: 0 if v < 60 else v)
    sticker(im, a, 12, f'p{n}')

im = Image.open(LOGO).convert('RGB'); im.crop((150, 60, 1850, 600)).resize((850, 270), Image.LANCZOS).save(OUT / 'logo.png')

# paper fibre, multiplied over the flat colours
rng = np.random.default_rng(38)
g = sum(np.asarray(Image.fromarray((rng.random((1920 // d, 1080 // d)) * 255).astype('uint8')).resize((1080, 1920), Image.BICUBIC), float) * w for d, w in ((1, .5), (4, .3), (40, .2)))
Image.fromarray(np.clip(244 + (g - g.mean()) * .28, 0, 255).astype('uint8')).save(OUT / 'paper.png')
if any(j.wait() for j in jobs):
    sys.exit('ffmpeg failed')
