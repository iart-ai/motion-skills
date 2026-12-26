"""LG photos (assets/raw) -> RGBA cut-outs (assets/ac). Only the alpha changes: the product pixels are LG's."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove

A = Path(__file__).resolve().parents[1] / 'assets'
(A / 'ac').mkdir(exist_ok=True)
session = new_session('isnet-general-use')
for f in sorted((A / 'raw').glob('*.jpg')):
    im = Image.open(f).convert('RGB')
    rgb = np.array(im)
    matte = np.array(remove(im, session=session, only_mask=True))
    lab, _ = ndimage.label(rgb.min(axis=2) > 251)                     # studio white connected to the border
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fg = (matte > 128) | (~np.isin(lab, edge[edge > 0]) & (matte > 20))
    lab, n = ndimage.label(ndimage.binary_opening(fg, iterations=1))
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    fg = ndimage.binary_fill_holes(lab == 1 + size.argmax())
    alpha = (ndimage.gaussian_filter(fg.astype(float), .7) * 255).astype(np.uint8)
    out = Image.fromarray(np.dstack([rgb, alpha]))
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    out.save(A / 'ac' / (f.stem + '.png'))
    print(f.stem, out.size)
