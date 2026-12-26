"""Mascot sheet (assets/sheet-hd.png, 2048 px) -> RGBA pose cutouts in assets/cut/. From lg-basuh."""
from pathlib import Path
import sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove
SESSION = new_session('isnet-general-use')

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

# Presenter stickers, boxes on the 2048 px sheet (4 rows x 5); red label bars are cut off.
sheet = np.array(Image.open(A / 'sheet-hd.png').convert('RGB'))
COLS = [(0, 410), (410, 820), (820, 1230), (1230, 1640), (1640, 2048)]
ROWS = [(0, 450), (520, 950), (1030, 1475), (1545, 1975)]
POSES = {'salam': (0, 0), 'thumb': (0, 1), 'ajak': (0, 2), 'present': (0, 3), 'mega': (0, 4), 'wow': (1, 0),
         'think': (1, 1), 'yakin': (1, 2), 'ok': (1, 3), 'whatsapp': (2, 0), 'semangat': (2, 3), 'dengar': (2, 4),
         'jemput': (3, 0), 'love': (3, 1), 'tips': (3, 3)}
bg = background(sheet, 8)
# eat the soft white sticker outline: grow the background a few px into light pixels only
bg = ndimage.binary_dilation(bg, iterations=0, mask=bg | (sheet.min(axis=2) > 243))   # 0 = until nothing changes
fg = ~ndimage.binary_dilation(bg, iterations=20, mask=bg | (sheet.min(axis=2) > 218))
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

# garbled AI chest badges: box (x0, y0, x1, y1) on the saved cutout
BADGE = {'ajak': (183, 274, 197, 292), 'dengar': (221, 279, 282, 298), 'jemput': (270, 234, 312, 249), 'ok': (214, 263, 264, 291),
         'present': (163, 240, 178, 261), 'salam': (243, 297, 336, 326), 'semangat': (249, 240, 297, 257), 'think': (158, 276, 220, 298),
         'thumb': (205, 300, 270, 330), 'tips': (188, 250, 233, 263), 'yakin': (150, 254, 205, 277)}

def wipe_badge(path, box):
    """The upscaler garbles the chest badge: paint over its ink and print the real Pioneer logo there."""
    if not box:
        return
    a = np.array(Image.open(path))
    x0, y0, x1, y1 = box
    part = np.ascontiguousarray(a[y0:y1, x0:x1, :3])
    rg = part[..., 0].astype(int) - part[..., 1]
    ink = (rg > np.median(rg) + 12) | (part.mean(axis=2) < np.median(part.mean(axis=2)) - 25)
    lab, n = ndimage.label(ink)
    edge = set(np.unique(np.concatenate([lab[:, 0], lab[:, -1], lab[0], lab[-1]])))   # the shirt's own stripes
    hole = ndimage.binary_dilation(np.isin(lab, [i for i in range(1, n + 1) if i not in edge]), iterations=2)
    a[y0:y1, x0:x1, :3] = cv2.inpaint(part, hole.astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA)
    im = Image.fromarray(a)
    logo = Image.open(A / 'logo-pioneer.webp').convert('RGBA')
    logo = logo.crop(logo.getbbox())
    w = int((x1 - x0) * .8)
    mark = logo.resize((w, max(1, round(w * logo.height / logo.width))), Image.LANCZOS)
    red = Image.new('RGBA', mark.size, (190, 12, 30, 255))
    red.putalpha(mark.getchannel('A'))
    im.alpha_composite(red, (x0 + (x1 - x0 - w) // 2, y0 + (y1 - y0 - mark.height) // 2))
    im.save(path)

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
    # sticker white trapped between arm and head: the matting model calls it background
    matte = np.array(remove(Image.fromarray(crop), session=SESSION, only_mask=True))
    f &= ~((matte < 90) & (crop.min(axis=2) > 228))
    f = ndimage.binary_opening(f, iterations=1)
    save(crop, f, OUT / f'p-{name}.png')
    clean(OUT / f'p-{name}.png', name)
    if '--raw' not in sys.argv:
        wipe_badge(OUT / f'p-{name}.png', BADGE.get(name))
