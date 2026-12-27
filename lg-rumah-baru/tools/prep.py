"""Green-screen characters -> paper stickers, closed-mouth patches for lip sync, happy casual couple, product cut-outs."""
from pathlib import Path
import json
import cv2, numpy as np
from scipy import ndimage

A = Path(__file__).resolve().parents[1] / 'assets'
rd = lambda n: cv2.imread(str(A / 'raw' / n))

def happy():
    """The wedding faces (same characters, same style, eyes 5/6 px apart) cloned onto the casual bodies."""
    wed, out = rd('couple_wed.jpg'), rd('couple_confused.jpg')
    for (cx, cy), (rx, ry), (dx, dy) in (((286, 390), (44, 61), (2, 6)), ((492, 441), (43, 52), (5, 6))):
        m = np.zeros(wed.shape[:2], np.uint8)
        cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 255, -1)
        moved = np.roll(wed, (dy, dx), (0, 1)).astype(float)
        a = cv2.GaussianBlur(np.roll(m, (dy, dx), (0, 1)), (15, 15), 0)[..., None] / 255.
        out = (moved * a + out * (1 - a)).astype(np.uint8)
    cv2.imwrite(str(A / 'raw' / 'couple_happy.jpg'), out, [cv2.IMWRITE_JPEG_QUALITY, 96])

def closed(img, box, smile):
    """Patch with the open mouth painted out and a closed one drawn in. Returns (bgra patch, x, y)."""
    x0, y0, x1, y1 = box
    P = 14
    X, Y = x0 - P, y0 - P
    roi = img[Y:y1 + P, X:x1 + P].copy()
    h, w = roi.shape[:2]
    m = np.zeros((h, w), np.uint8)
    c = ((x1 - x0) // 2 + P, (y1 - y0) // 2 + P)
    cv2.ellipse(m, c, ((x1 - x0) // 2 + 6, (y1 - y0) // 2 + 6), 0, 0, 360, 255, -1)
    lips = roi[m > 0].reshape(-1, 3).astype(float)
    ring = (cv2.dilate(m, np.ones((13, 13))) > 0) & (m == 0)
    red = lips[:, 2] - lips[:, 1]
    lip = np.median(lips[(red > np.percentile(red, 60)) & (lips[:, 2] > 120)], axis=0)
    # skin = a smooth quadratic surface fitted to the ring around the mouth (robust to lip/shadow outliers) + grain
    yy, xx = np.mgrid[0:h, 0:w] / max(h, w)
    D = np.stack([np.ones_like(xx), xx, yy, xx * xx, xx * yy, yy * yy], -1)
    keep = ring.copy()
    for _ in range(3):
        coef = np.linalg.lstsq(D[keep], roi[keep].astype(float), rcond=None)[0]
        err = np.abs(D @ coef - roi).sum(-1)
        keep = ring & (err < np.percentile(err[ring], 75))
    skin = D @ coef + np.random.default_rng(1).normal(0, 2.2, (h, w, 1))
    soft = cv2.GaussianBlur(m, (11, 11), 0)[..., None] / 255.
    base = np.clip(skin * soft + roi * (1 - soft), 0, 255).astype(np.uint8)
    S = 6
    big = cv2.resize(base, (w * S, h * S), interpolation=cv2.INTER_CUBIC)
    half, mid = (x1 - x0) * .36, ((x1 - x0) / 2 + P, (y1 - y0) * .42 + P)
    u = np.linspace(-1, 1, 80)
    line = mid[1] + smile * (1 - u ** 2) - smile * .5
    pts = lambda off: np.stack([(mid[0] + u * half) * S, (line + off) * S], 1).astype(np.int32)
    cv2.fillPoly(big, [np.concatenate([pts(-3.2 * (1 - u ** 2)), pts(0)[::-1]])], (lip * .86).tolist(), cv2.LINE_AA)
    cv2.fillPoly(big, [np.concatenate([pts(0), pts(4.6 * (1 - u ** 2))[::-1]])], np.minimum(lip * 1.06, 255).tolist(), cv2.LINE_AA)
    cv2.polylines(big, [pts(0)], False, (lip * .45).tolist(), int(1.5 * S), cv2.LINE_AA)
    base = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA)
    alpha = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (9, 9), 0)
    return np.dstack([base, alpha]), X, Y

def key(img, spill=(), leaves=None):
    f = img.astype(float)
    B, G, R = f[..., 0], f[..., 1], f[..., 2]
    g = (G - np.maximum(R, B)) / np.maximum(G, 1)
    bg = g > .33
    lab, n = ndimage.label(bg)
    size = ndimage.sum(bg, lab, range(1, n + 1))
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    at = ndimage.center_of_mass(bg, lab, range(1, n + 1))
    kept = lambda y, x: leaves and leaves[0] < x < leaves[2] and leaves[1] < y < leaves[3]     # bouquet leaves stay
    drop = [i + 1 for i in range(n) if i + 1 in edge or (size[i] > 25 and not kept(*at[i]))]
    bg = np.isin(lab, drop)
    near = ndimage.binary_dilation(bg, iterations=4)
    out = img.copy()
    out[..., 1] = np.where(near, np.minimum(G, np.maximum(R, B)), G)
    for x0, y0, x1, y1 in spill:                                       # green showing through the veil and tiara
        r = out[y0:y1, x0:x1].astype(int)
        r[..., 1] = np.minimum(r[..., 1], np.maximum(r[..., 0], r[..., 2]) + 4)
        out[y0:y1, x0:x1] = r
    alpha = cv2.GaussianBlur(ndimage.binary_erosion(~bg, iterations=1).astype(np.float32), (3, 3), 0)
    return np.dstack([out, (alpha * 255).astype(np.uint8)])

def sticker(bgra, border=9):
    """Cut-out look: a thin cream paper edge around the figure. Canvas grows by nothing, so mouth boxes stay valid."""
    a = bgra[..., 3].astype(float) / 255
    ring = cv2.GaussianBlur(cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (border * 2 + 1,) * 2)), (3, 3), 0)
    out = bgra.astype(float)
    cream = np.array([233, 243, 250])
    out[..., :3] = out[..., :3] * a[..., None] + cream * (1 - a[..., None])
    out[..., 3] = np.maximum(a, ring) * 255
    return out.astype(np.uint8)

happy()
MOUTHS = {  # source px: (box of the open mouth, smile depth)
    'presenter': [((352, 317, 414, 343), 5)],
    'couple_happy': [((256, 409, 316, 441), 5), ((470, 459, 519, 486), 4)],
    'couple_confused': [((261, 419, 306, 447), -2), ((473, 461, 510, 482), -1)],
    'couple_wed': [((253, 403, 315, 435), 5), ((464, 453, 515, 480), 4)],
}
meta = {}
for name, mouths in MOUTHS.items():
    img = rd(name + '.jpg')
    wed = name == 'couple_wed'
    st = sticker(key(img, [(420, 285, 660, 600), (540, 600, 660, 980)] if wed else [], (415, 615, 550, 780) if wed else None))
    ys, xs = np.where(st[..., 3] > 20)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    cv2.imwrite(str(A / 'st' / f'{name}.webp'), st[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 95])
    meta[name] = {'w': int(x1 - x0), 'h': int(y1 - y0), 'm': []}
    for i, (box, smile) in enumerate(mouths):
        patch, X, Y = closed(img, box, smile)
        cv2.imwrite(str(A / 'st' / f'{name}-m{i}.png'), patch)
        meta[name]['m'].append([int(X - x0), int(Y - y0), patch.shape[1], patch.shape[0]])
(A / 'meta.js').write_text('const META = ' + json.dumps(meta) + ';\n')

from rembg import new_session, remove
from PIL import Image
S = new_session('isnet-general-use')
for n in ('ac09-1', 'nu55-1', 'b257-1', 'wt1410-3', 'wd516-3', 'as30-3', 'dw'):
    src = Image.open(A / 'prod' / f'{n}.jpg').convert('RGB')
    im = remove(src, session=S)
    box = im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()
    im.crop(box).save(A / 'st' / f'{n}.png')                                  # cut-out for the furnished-home shot
    x0, y0, x1, y1 = box                                                      # showcase: LG's own pixels, only the margin cropped
    src.crop((max(0, x0 - 8), max(0, y0 - 8), min(src.width, x1 + 8), min(src.height, y1 + 8))).save(A / 'prod' / f'{n}-c.jpg', quality=97)
print(json.dumps(meta))
