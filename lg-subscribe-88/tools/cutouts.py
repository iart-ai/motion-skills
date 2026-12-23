"""White-background photos -> RGBA cutouts. Product pixels are never altered, only alpha."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
P = ROOT.parent / 'jannah-lg-site/public/img/p'
OUT = ROOT / 'assets/cut'
OUT.mkdir(parents=True, exist_ok=True)

PRODUCTS = {  # name: source photo
    'sbs': P/'j257-3.jpg', 'french': P/'jbqrc-1.jpg', 'instaview': P/'x257-4.jpg',
    'frontload': P/'fx1411-1.jpg', 'washtower': P/'wt2520-3.jpg',
    'combo': P.parent/'f2515.jpg', 'dryer': P/'rx10-1.jpg', 'dualcool': P/'ac12-1.jpg', 'aidualcool': P/'acai15-1.jpg',
    'tankless': P/'wd516-3.jpg', 'tabletop': P/'wd518-4.jpg', 'puricare': P/'as10-1.jpg', 'aeromini': P/'as30-1.jpg',
    'oled': ROOT/'assets/oled.jpg', 'qned': P/'qned65-1.jpg', 'nano': P/'nu65-1.jpg',
}

def background(rgb, tol):
    """Near-white pixels connected to the image border."""
    near = (255 - rgb.min(axis=2)) <= tol
    lab, _ = ndimage.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    return np.isin(lab, edge[edge > 0])

def save(rgb, alpha, path):
    im = Image.fromarray(np.dstack([rgb, alpha]))
    im.crop(im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()).save(path)

for name, src in PRODUCTS.items():
    rgb = np.array(Image.open(src).convert('RGB'))
    fg = ~background(rgb, 3 if name in ('dualcool', 'aidualcool', 'aeromini', 'frontload', 'tabletop', 'combo') else 8)
    fg = ndimage.binary_fill_holes(ndimage.binary_opening(fg, iterations=1))
    lab, n = ndimage.label(fg)
    size = ndimage.sum(fg, lab, range(1, n + 1))
    fg = np.isin(lab, 1 + np.where(size > size.max() * .02)[0])
    alpha = (ndimage.gaussian_filter(fg.astype(float), .7) * 255).astype(np.uint8)
    save(rgb, alpha, OUT/f'{name}.png')

# Presenter stickers: (x0, y0, x1, y1) on the 1254px sheet; keep the largest blob plus nearby accents.
POSES = {
    'welcome': (0, 0, 420, 630), 'wow': (415, 0, 690, 312), 'think': (690, 0, 940, 312), 'idea': (932, 0, 1235, 312),
    'thumb': (453, 325, 718, 630), 'phone': (940, 325, 1236, 630),
    'present': (254, 935, 525, 1250),
    'point': (505, 935, 765, 1250), }
TRIM = {'thumb': (22, 14)}
sheet = np.array(Image.open(ROOT/'assets/presenter-sheet.webp').convert('RGB'))
fg = ~background(sheet, 6)
lab, n = ndimage.label(ndimage.binary_fill_holes(fg))
for name, (x0, y0, x1, y1) in POSES.items():
    l = lab[y0:y1, x0:x1]
    f = l > 0
    l2, k = ndimage.label(f)
    size = ndimage.sum(f, l2, range(1, k + 1))
    keep = 1 + np.where(size > 60)[0]
    # drop slivers of neighbouring stickers: small blobs touching the crop border
    edge = set(np.unique(np.concatenate([l2[0], l2[-1], l2[:, 0], l2[:, -1]])))
    keep = [i for i in keep if size[i - 1] > size.max() * .3 or i not in edge]
    f = np.isin(l2, keep)
    lt, rt = TRIM.get(name, (0, 0))
    f[:, :lt] = False
    f[:, f.shape[1] - rt:] = False
    save(sheet[y0:y1, x0:x1], (ndimage.gaussian_filter(f.astype(float), .6) * 255).astype(np.uint8), OUT/f'p-{name}.png')

names = sorted(OUT.glob('*.png'))
S = 300
board = Image.new('RGB', (S * 6, S * ((len(names) + 5) // 6)), (20, 160, 90))
for i, f in enumerate(names):
    a = Image.open(f); a.thumbnail((S - 8, S - 8))
    board.paste(a, (i % 6 * S + 4, i // 6 * S + 4), a)
    ImageDraw.Draw(board).text((i % 6 * S + 6, i // 6 * S + 6), f.stem, fill='white')
board.save('/tmp/claude-0/s/354312342595/scratchpad/cuts.png')
print(len(names))
