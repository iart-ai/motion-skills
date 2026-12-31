"""presenter photos 1..4.webp -> public/img/p1..p4.png: background removed, white sticker border. The person is untouched. Needs rembg."""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
from rembg import new_session, remove

OUT = Path(__file__).resolve().parents[1] / 'public/img'
K = 2                                                  # the photos are only 512 px: enlarge before cutting so the edge is smooth
s = new_session('isnet-general-use')
for n in (1, 2, 3, 4):
    im = Image.open(Path(sys.argv[1]) / f'{n}.webp').convert('RGB')
    im = im.resize((im.width * K, im.height * K), Image.LANCZOS)
    a = remove(im, session=s).getchannel('A').point(lambda v: 0 if v < 40 else v)
    pad = 30
    mask = Image.new('L', (im.width + 2 * pad, im.height + pad))
    mask.paste(a, (pad, pad))
    border = mask.filter(ImageFilter.MaxFilter(27)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new('RGBA', mask.size, (255, 255, 255, 0))
    out.putalpha(border)
    out.paste(im, (pad, pad), a)
    out.crop(border.point(lambda v: 255 * (v > 128)).getbbox()).save(OUT / f'p{n}.png')
