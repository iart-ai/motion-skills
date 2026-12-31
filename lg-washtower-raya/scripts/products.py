"""LG's product photos (white background) -> public/img/{big,small,small-open}.png with the white cut away and a 10 px sticker border. Product pixels are untouched.
Files come from the two lg.com/my LG Subscribe pages named in the README."""
import io, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

PAD = 10                                               # white sticker border
OUT = Path(__file__).resolve().parents[1] / 'public/img'
B = 'https://www.lg.com/content/dam/channel/wcms/my/image-update/washing-machine/'
SRC = {
    'big': B + 'wt2520nhegr-abgreml/gallery-new/2010x1334/washtower-wt-2025-w1s3cvkk2hm-wt2520nhegr-my-beige-green-01-front-lightoff.jpg',
    'small': B + 'wt1410nhb-apbrpml/gallery/2010x1334/wt2520nhba-2010x1334-1.jpg',
    'small-open': B + 'wt1410nhb-apbrpml/gallery/2010x1334/wt2520nhba-2010x1334-2.jpg',
}
for name, url in SRC.items():
    data = subprocess.run(['curl', '-sSf', '-A', 'Mozilla/5.0', url], capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(data)).convert('RGB')
    white = np.asarray(im).min(-1) >= (254 if name == 'big' else 246)       # the 25/20 washer body is nearly white itself
    lab, _ = ndimage.label(white)
    solid = ndimage.binary_fill_holes(lab != lab[0, 0])
    lab, n = ndimage.label(solid)
    solid = lab == 1 + np.argmax(ndimage.sum(solid, lab, range(1, n + 1)))
    solid = ndimage.binary_opening(solid, iterations=3)
    a = Image.fromarray((solid * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
    box = a.point(lambda v: 255 * (v > 128)).getbbox()
    a, im = a.crop(box), im.crop(box)
    mask = Image.new('L', (im.width + 2 * PAD, im.height + 2 * PAD))
    mask.paste(a, (PAD, PAD))
    out = Image.new('RGBA', mask.size, (255, 255, 255, 0))
    out.putalpha(mask.filter(ImageFilter.MaxFilter(2 * PAD - 3)).filter(ImageFilter.GaussianBlur(1)))
    out.paste(im, (PAD, PAD), a)
    im = out
    im.save(OUT / f'{name}.png')
    print(name, im.size, round(im.height / im.width, 3))
