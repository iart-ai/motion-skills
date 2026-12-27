"""Downloads LG's manual figures and product photos (LG copyright, not committed) and makes the paper stickers."""
import subprocess, urllib.parse
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'assets'
for d in ('fig', 'raw', 'st'):
    (A / d).mkdir(parents=True, exist_ok=True)

def get(url, path):                          # curl: lg.com answers 403 to urllib
    if not path.exists():
        subprocess.run(['curl', '-sfL', '-A', 'Mozilla/5.0 (Windows NT 10.0) Chrome/126', '-o', path, url], check=True)

WT, FD = 'MFL72097585', 'MFL71989980'       # owner's manuals: WT1410NH* and F2515RN*
FIG = {'care': (WT, 't_00030037_r1/care_after_wash_1.png'),
       'drawer': (WT, 't_00097948_r1/cleaning_the_dispenser_drawer_push_230118.svg'),
       'pump': (WT, 't_00173854_r2/250702_00.svg'),
       'inlet': (WT, 't_00030040_r1/cleaning_the_water_inlet_filter_2_00.png'),
       'brush': (FD, 't_00118337_r3/maintenance_cleaning_the_drain_pump_filter_black_4.svg'),
       'lint': (WT, 't_00096379_r2/cleaning_the_double_lint_filter_01_v2.svg'),
       'water': (WT, 't_00096379_r2/maintenance_freezing_water.png')}
for name, (mfl, p) in FIG.items():
    get(f'https://gscs-manual.lge.com/DFZ/{mfl}/en-gb/res/fig/' + urllib.parse.quote(p), A / 'fig' / f'{name}.{p.rsplit(".", 1)[1]}')

shop = ROOT.parent / 'jannah-lg-site/public/img/p'
for name, src in (('fx1411', 'fx1411-1'), ('wt1410', 'wt1410-1'), ('wt2520', 'wt2520-1')):
    (A / 'raw' / f'{name}.jpg').write_bytes((shop / f'{src}.jpg').read_bytes())
get('https://www.lg.com/content/dam/channel/wcms/my/image-update/washing-machine/f2515rntkar-aebreml/h-a-wm-nt-slim-lcd-gp1-gallery/'
    '2010x1334/01-NT-Slim-LCD-EssenceGraphite-Front.jpg/jcr:content/renditions/thum-1600x1062.jpeg', A / 'raw/f2515.jpg')

session = new_session('isnet-general-use')
rng = np.random.default_rng(3)
for name, h in (('fx1411', 340), ('f2515', 340), ('wt1410', 560), ('wt2520', 560)):
    im = Image.open(A / 'raw' / f'{name}.jpg').convert('RGB')
    rgb = np.array(im)
    matte = np.array(remove(im, session=session, only_mask=True))
    lab, _ = ndimage.label(rgb.min(axis=2) > 251)                     # studio white connected to the border
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    fg = (matte > 128) | (~np.isin(lab, edge[edge > 0]) & (matte > 20))
    lab, n = ndimage.label(ndimage.binary_opening(fg, iterations=1))
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    fg = ndimage.binary_fill_holes(lab == 1 + size.argmax())
    if name in ('fx1411', 'f2515'):             # box-shaped front loaders: a white body on white confuses the matte
        ys, xs = np.where(rgb.min(axis=2) < 250)
        fg = np.zeros(fg.shape, bool)
        fg[ys.min():ys.max() + 1, xs.min():xs.max() + 1] = True
    out = Image.fromarray(np.dstack([rgb, (ndimage.gaussian_filter(fg.astype(float), .7) * 255).astype(np.uint8)]))
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    out = out.resize((round(out.width * h / out.height), h), Image.LANCZOS)
    P = 34
    a = Image.new('L', (out.width + 2 * P, h + 2 * P))
    a.paste(out.getchannel('A'), (P, P))
    d = ndimage.distance_transform_edt(np.array(a) < 128)
    wob = ndimage.gaussian_filter(rng.standard_normal(d.shape), 5) * 22     # torn, not die-cut
    border = Image.fromarray((np.clip(12 + wob - d, 0, 1) * 255).astype(np.uint8))
    st = Image.new('RGBA', a.size)
    shadow = Image.new('RGBA', a.size, (20, 10, 5, 0))
    shadow.putalpha(border.point(lambda v: v * .4).filter(ImageFilter.GaussianBlur(9)))
    st.alpha_composite(shadow, (6, 12))
    cream = Image.new('RGBA', a.size, (247, 243, 233, 0))
    cream.putalpha(border)
    st.alpha_composite(cream)
    st.alpha_composite(out, (P, P))
    st.save(A / 'st' / f'{name}.webp', quality=94)
    print(name, st.size)
