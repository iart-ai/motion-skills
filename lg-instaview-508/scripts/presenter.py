"""presenter photos 1..3.webp -> public/img/p1..p3.png: background removed, cropped at the waist, white sticker border. The person is untouched. Needs rembg."""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
from rembg import new_session, remove

OUT = Path(__file__).resolve().parents[1] / 'public/img'
WAIST = {1: 1150, 2: 1024, 3: 1240}                    # below this the source photos fade out
s = new_session('isnet-general-use')
for n, bottom in WAIST.items():
    im = Image.open(Path(sys.argv[1]) / f'{n}.webp').convert('RGB')
    a = remove(im, session=s).getchannel('A').point(lambda v: 0 if v < 40 else v).crop((0, 0, im.width, bottom))
    pad = 30
    mask = Image.new('L', (im.width + 2 * pad, bottom + pad))
    mask.paste(a, (pad, pad))
    border = mask.filter(ImageFilter.MaxFilter(27)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new('RGBA', mask.size, (255, 255, 255, 0))
    out.putalpha(border)
    out.paste(im.crop((0, 0, im.width, bottom)), (pad, pad), a)
    out.crop(border.point(lambda v: 255 * (v > 128)).getbbox()).save(OUT / f'p{n}.png')
