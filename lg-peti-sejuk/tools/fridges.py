"""LG photos (assets/raw) -> RGBA cut-outs (assets/fridge). Only the alpha changes: the product pixels are LG's."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove

A = Path(__file__).resolve().parents[1] / 'assets'
(A / 'fridge').mkdir(exist_ok=True)
session = new_session('isnet-general-use')
for f in sorted((A / 'raw').glob('*.jpg')):
    im = Image.open(f).convert('RGB')
    rgb = np.array(im)
    matte = np.array(remove(im, session=session, only_mask=True))
    lab, _ = ndimage.label(rgb.min(axis=2) > 250)                     # studio white connected to the border
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fg = (matte > 128) | (~np.isin(lab, edge[edge > 0]) & (matte > 20))
    lab, n = ndimage.label(ndimage.binary_opening(fg, iterations=1))
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    fg = ndimage.binary_fill_holes(lab == 1 + size.argmax())
    if f.stem.endswith('_open'):
        fg[:30] &= rgb[:30].min(axis=2) <= 235
    else:                                  # closed front views are rectangles (the matte alone leaves ragged edges)
        rows = np.where(fg.any(axis=1))[0]
        mid = rows[len(rows) // 2:int(len(rows) * .95)]            # ignore soft shadow at the sides
        x0 = int(np.median([np.argmax(fg[y]) for y in mid]))
        x1 = int(np.median([fg.shape[1] - 1 - np.argmax(fg[y][::-1]) for y in mid]))
        dark = (rgb[:, x0:x1 + 1].mean(axis=2) < 215).mean(axis=1)
        bottom = rows[dark[rows] > .7].max()
        fg[:, :x0] = False
        fg[:, x1 + 1:] = False
        fg[rows[0]:bottom + 1, x0:x1 + 1] = True
    alpha = (ndimage.gaussian_filter(fg.astype(float), .7) * 255).astype(np.uint8)
    out = Image.fromarray(np.dstack([rgb, alpha]))
    out.crop(out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()).save(A / 'fridge' / (f.stem + '.png'))
    print(f.stem, out.getchannel('A').getbbox())
