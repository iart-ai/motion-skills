"""LG photos (assets/raw) -> paper stickers (assets/st): cut out, cream edge, drop shadow. Product pixels are LG's."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
from rembg import new_session, remove

A = Path(__file__).resolve().parents[1] / 'assets'
(A / 'st').mkdir(exist_ok=True)
session = new_session('isnet-general-use')
rng = np.random.default_rng(3)
for name, h in (('wd516', 760), ('wd516s', 700), ('wd518', 620), ('wd518s', 620)):
    im = Image.open(A / 'raw' / (name + '.jpg')).convert('RGB')
    rgb = np.array(im)
    matte = np.array(remove(im, session=session, only_mask=True))
    lab, _ = ndimage.label(rgb.min(axis=2) > 251)                     # studio white connected to the border
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fg = (matte > 128) | (~np.isin(lab, edge[edge > 0]) & (matte > 20))
    lab, n = ndimage.label(ndimage.binary_opening(fg, iterations=1))
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    fg = ndimage.binary_fill_holes(lab == 1 + size.argmax())
    out = Image.fromarray(np.dstack([rgb, (ndimage.gaussian_filter(fg.astype(float), .7) * 255).astype(np.uint8)]))
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    out = out.resize((round(out.width * h / out.height), h), Image.LANCZOS)
    P = 46
    a = Image.new('L', (out.width + 2 * P, h + 2 * P))
    a.paste(out.getchannel('A'), (P, P))
    d = ndimage.distance_transform_edt(np.array(a) < 128)
    wob = ndimage.gaussian_filter(rng.standard_normal(d.shape), 5) * 22     # torn, not die-cut
    border = Image.fromarray((np.clip(15 + wob - d, 0, 1) * 255).astype(np.uint8))
    st = Image.new('RGBA', a.size)
    shadow = Image.new('RGBA', a.size, (20, 10, 5, 0))
    shadow.putalpha(border.point(lambda v: v * .4).filter(ImageFilter.GaussianBlur(10)))
    st.alpha_composite(shadow, (8, 14))
    cream = Image.new('RGBA', a.size, (247, 243, 233, 0))
    cream.putalpha(border)
    st.alpha_composite(cream)
    st.alpha_composite(out, (P, P))
    st.save(A / 'st' / (name + '.webp'), quality=94)
    print(name, st.size)
