"""White-background photos -> RGBA cutouts. Product pixels are never altered, only alpha.
Inputs in assets/ (not in git): g-*.jpg (LG Malaysia gallery, GC-B257KLJR), sheet-hd.jpg (presenter sheet)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

A = Path(__file__).resolve().parents[1] / 'assets'
OUT = A / 'cut'
OUT.mkdir(parents=True, exist_ok=True)

def background(rgb, tol):
    """Near-white pixels connected to the image border."""
    lab, _ = ndimage.label((255 - rgb.min(axis=2)) <= tol)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    return np.isin(lab, edge[edge > 0])

def save(rgb, fg, path):
    alpha = (ndimage.gaussian_filter(fg.astype(float), .7) * 255).astype(np.uint8)
    im = Image.fromarray(np.dstack([rgb, alpha]))
    box = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
    im.crop(box).save(path)
    return box

for name in ['front', 'frontopen', 'frontopen-food', 'frontrightopen-food', 'leftside']:
    rgb = np.array(Image.open(A / f'g-{name}.jpg').convert('RGB'))
    fg = ~background(rgb, 3)
    fg = ndimage.binary_fill_holes(ndimage.binary_opening(fg, iterations=1))
    lab, n = ndimage.label(fg)
    size = ndimage.sum(fg, lab, range(1, n + 1))
    fg = lab == 1 + int(np.argmax(size))
    print(name, save(rgb, fg, OUT / f'{name}.png'))

# Presenter stickers, boxes on the 2048 px sheet (4 rows x 5); red label bars are cut off.
sheet = np.array(Image.open(A / 'sheet-hd.jpg').convert('RGB'))
COLS = [(0, 410), (410, 820), (820, 1230), (1230, 1640), (1640, 2048)]
ROWS = [(0, 450), (520, 950), (1030, 1475), (1545, 1975)]
POSES = {'salam': (0, 0), 'thumb': (0, 1), 'ajak': (0, 2), 'present': (0, 3), 'yakin': (1, 2), 'ok': (1, 3),
         'think': (1, 1), 'jemput': (3, 0), 'tips': (3, 3), 'love': (3, 1), 'semangat': (2, 3)}
bg = background(sheet, 8)
# eat the soft white sticker outline: grow the background a few px into light pixels only
fg = ~ndimage.binary_dilation(bg, iterations=20, mask=bg | (sheet.min(axis=2) > 218))
for name, (r, c) in POSES.items():
    (y0, y1), (x0, x1) = ROWS[r], COLS[c]
    crop, f = sheet[y0:y1, x0:x1], fg[y0:y1, x0:x1].copy()
    R, G, B = (crop[..., i].astype(int) for i in range(3))
    red = (R > 110) & (G < 70) & (B < 90)
    bar = np.where(red.mean(axis=1) > .55)[0]
    bar = bar[bar > f.shape[0] * .6]
    if len(bar):
        f[bar.min() - 4:] = False
    lab, n = ndimage.label(ndimage.binary_fill_holes(f))
    size = ndimage.sum(lab > 0, lab, range(1, n + 1))
    edge = set(np.unique(np.concatenate([lab[:, 0], lab[:, -1], lab[0]])))
    keep = [i + 1 for i in range(n) if size[i] > size.max() * .3 or (size[i] > 80 and i + 1 not in edge)]
    save(crop, np.isin(lab, keep), OUT / f'p-{name}.png')
