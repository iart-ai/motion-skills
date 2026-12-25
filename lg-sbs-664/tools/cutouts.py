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
bg = ndimage.binary_dilation(bg, iterations=0, mask=bg | (sheet.min(axis=2) > 243))   # 0 = until nothing changes
fg = ~ndimage.binary_dilation(bg, iterations=20, mask=bg | (sheet.min(axis=2) > 218))
# garbled AI chest badges, as boxes (x0, y0, x1, y1) on the saved cutout: painted over with shirt white
BADGE = {'salam': [(262, 290, 330, 324)], 'present': [(138, 224, 194, 268)], 'think': [(160, 172, 224, 193)],
         'thumb': [(200, 294, 275, 328)], 'ok': [(208, 260, 268, 286)], 'ajak': [(155, 252, 204, 282)], 'jemput': [(270, 231, 316, 250)]}

# leftover cream sticker glow (flooded from a seed inside it) and accent strokes to drop
GLOW = {'ok': [(100, 200), (60, 182), (15, 138)], 'salam': [(70, 120)], 'thumb': [(285, 130)]}
ERASE = {'salam': [(296, 30, 391, 108)], 'thumb': [(268, 30, 372, 182)], 'ok': [(0, 80, 56, 153), (0, 80, 14, 168)]}

def clean(path, name):
    a = np.array(Image.open(path))
    pale, _ = ndimage.label((a[..., :3].min(axis=2) > 228) & (a[..., 3] > 0))
    for x, y in GLOW.get(name, []):
        if pale[y, x]:
            a[..., 3][ndimage.binary_dilation(pale == pale[y, x])] = 0
    for x0, y0, x1, y1 in ERASE.get(name, []):
        a[y0:y1, x0:x1, 3] = 0
    Image.fromarray(a).save(path)

def wipe(path, boxes):
    a = np.array(Image.open(path))
    for x0, y0, x1, y1 in boxes:
        part = a[y0:y1, x0:x1, :3]
        r, g, b = (part[..., i].astype(int) for i in range(3))
        marks, _ = ndimage.label((r - g > 28) | (g < 165) | (b - r > 12))       # ink, not shirt shading
        edge = np.unique(np.concatenate([marks[0], marks[-1], marks[:, 0], marks[:, -1]]))
        ink = ndimage.binary_dilation((marks > 0) & ~np.isin(marks, edge), iterations=2)
        _, (iy, ix) = ndimage.distance_transform_edt(ink, return_indices=True)
        filled = part[iy, ix].astype(float)
        soft = np.dstack([ndimage.gaussian_filter(filled[..., i], 3) for i in range(3)])
        part[ink] = soft[ink].astype(np.uint8)
    Image.fromarray(a).save(path)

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
    f = np.isin(lab, keep)
    save(crop, f, OUT / f'p-{name}.png')
    clean(OUT / f'p-{name}.png', name)
    if name in BADGE:
        wipe(OUT / f'p-{name}.png', BADGE[name])
