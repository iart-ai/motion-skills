"""Penapis air ikut family — 9:16, 50 s. The whole picture is built and rendered in Blender (bpy).

  python film.py stills 1.0 9.5 ...   -> out/still-<t>.png
  python film.py blend                -> out/lg-air.blend (keyframed, packed) + out/cues.json
  python film.py render A B           -> out/f/<frame>.jpg for the missing frames in A..B of the .blend
"""
import json, math, random, sys
from pathlib import Path
import bpy
from mathutils import Matrix
from fontTools.ttLib import TTFont
from PIL import Image

ROOT = Path(__file__).resolve().parent
A, OUT = ROOT / 'assets', ROOT / 'out'
F = json.loads((ROOT / 'film.json').read_text())
FPS, DUR, LEAD, S = F['fps'], F['dur'], F['lead'], F['scenes']
FONTS = ROOT.parent / 'lg-topload/fonts'
W, H, DIST = 1080, 1920, 6000.0
vo = lambda t: t + LEAD                                     # VO time -> film time
CUES = {k: [] for k in ('whooshes', 'pops', 'bounces', 'dings', 'splashes', 'stamps', 'typing', 'coins')}
NODES = []

# ---------- easing ----------
clamp = lambda x: max(0.0, min(1.0, x))
def back(p):
    p = clamp(p) - 1
    return 1 + 2.7 * p ** 3 + 1.7 * p ** 2
def elastic(p):
    p = clamp(p)
    return 1.0 if p >= 1 else 0.0 if p <= 0 else 1 + 2 ** (-9 * p) * math.sin((p * 10 - .75) * 2 * math.pi / 3)
out3 = lambda p: 1 - (1 - clamp(p)) ** 3

# ---------- materials and meshes ----------
MATS = {}
def lin(c):
    c = c.lstrip('#')
    v = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    a = int(c[6:8], 16) / 255 if len(c) == 8 else 1.0
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v] + [a]

def mat(color='#ffffff', image=None):
    key = (color, str(image))
    if key not in MATS:
        m = bpy.data.materials.new('m')
        m.diffuse_color = lin(color)
        if image:
            m.use_nodes = True
            t = m.node_tree.nodes.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(str(image), check_existing=True)
            t.extension = 'CLIP'
            m.node_tree.nodes.active = t
        MATS[key] = m
    return MATS[key]

def obj(me):
    o = bpy.data.objects.new(me.name, me)
    bpy.context.scene.collection.objects.link(o)
    return o

def poly(pts, color):
    """Flat shape from screen-style points (x right, y down) around the node origin."""
    me = bpy.data.meshes.new('poly')
    me.from_pydata([(x, 0, -y) for x, y in pts], [], [list(range(len(pts)))[::-1]])
    me.materials.append(mat(color))
    return obj(me)

def rrect(w, h, r, color, n=8):
    r = min(r, w / 2, h / 2)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, -h / 2 + r, -90), (w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180)):
        pts += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return poly(pts, color)

def disc(r, color, n=48):
    return poly([(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)], color)

def img(path, w=None, h=None, anchor='c'):
    iw, ih = Image.open(path).size
    w = w or h * iw / ih
    h = h or w * ih / iw
    z0, z1 = (0, h) if anchor == 'b' else (-h / 2, h / 2)
    me = bpy.data.meshes.new('img')
    me.from_pydata([(-w / 2, 0, z0), (w / 2, 0, z0), (w / 2, 0, z1), (-w / 2, 0, z1)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    me.materials.append(mat('#ffffff', path))
    return obj(me)

FONT = {}
def font(name):
    if name not in FONT:
        FONT[name] = bpy.data.fonts.load(str(FONTS / f'{name}.otf'))
    return FONT[name]

def textmesh(s, size, color, f='display', side=None, depth=0, offset=0, align='CENTER'):
    c = bpy.data.curves.new('t', 'FONT')
    c.body, c.font, c.size, c.align_x, c.align_y = s, font(f), size, align, 'CENTER'
    c.offset, c.extrude = offset, depth / 2
    tmp = obj(c)
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(c)
    me.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
    me.materials.clear()
    me.materials.append(mat(color))
    if depth:                                               # toy-block look: sheared extrusion, darker sides
        me.materials.append(mat(side))
        me.update()
        for p in me.polygons:
            p.material_index = 0 if p.normal.y < -.9 else 1
        front = min(v.co.y for v in me.vertices)
        for v in me.vertices:
            v.co.y -= front
            v.co.z -= .9 * v.co.y
    return obj(me)

def width(o):
    xs = [v.co.x for v in o.data.vertices]
    return max(xs) - min(xs) if xs else 0

# ---------- nodes: an empty with meshes, placed in screen pixels ----------
class Node:
    def __init__(self, x, y, layer, a=0.0, b=DUR + 1, anim=None):
        self.x, self.y, self.layer, self.a, self.b, self.anim = x, y, layer, a, b, anim
        self.e = bpy.data.objects.new('n', None)
        bpy.context.scene.collection.objects.link(self.e)
        self.meshes = []
        NODES.append(self)

    def add(self, o, dx=0, dy=0, dl=0, rot=0):
        o.parent = self.e
        o.location = (dx, -dl * 3, -dy)
        o.rotation_euler.y = rot
        self.meshes.append(o)
        return o

    def seek(self, t):
        vis = self.a <= t < self.b
        for m in self.meshes:
            m.hide_render = m.hide_viewport = not vis
        if not vis:
            return
        v = self.anim(t - self.a, t) if self.anim else {}
        d = -self.layer * 40.0
        k = (DIST + d) / DIST                               # keeps the layout pixel-exact at every depth
        sc = v.get('s', 1.0)
        sx, sy = sc if isinstance(sc, tuple) else (sc, sc)
        x, y = self.x + v.get('dx', 0), self.y + v.get('dy', 0)
        self.e.location = (540 + (x - 540) * k, d, 960 + (960 - y) * k)
        self.e.scale = (max(sx, 1e-4) * k, k, max(sy, 1e-4) * k)
        self.e.rotation_euler = (v.get('rx', 0), v.get('rot', 0), v.get('ry', 0))

def pop(dur=.45, wob=0.0, rot=0.0):
    return lambda l, t: {'s': back(l / dur), 'dy': wob * math.sin(t * 2.6), 'rot': rot * math.sin(t * 2.1)}
def slide(dx, dur=.45):
    return lambda l, t: {'dx': dx * (1 - back(l / dur))}
def rise(dy, dur=.5):
    return lambda l, t: {'dy': dy * (1 - back(l / dur))}

def card(x, y, w, h, a, b, anim=None, color='#ffffff', layer=3, r=40, cue='pops'):
    n = Node(x, y, layer, a, b, anim or pop())
    n.add(rrect(w, h, r, '#14000866'), dy=18, dl=-1)
    n.add(rrect(w, h, r, color))
    if cue:
        CUES[cue].append(a)
    return n

def label(n, s, size, color='#1a1d24', dx=0, dy=0, f='display', align='CENTER', maxw=None, dl=2):
    o = n.add(textmesh(s, size, color, f, align=align), dx, dy, dl)
    if maxw and width(o) > maxw:
        o.scale.x = o.scale.z = maxw / width(o)
    return o

def words3d(s, x, y, size, a, b, color='#ffffff', side='#8c0c1f', edge='#3a0410', layer=6, maxw=1000, gap=.045):
    """Extruded letters that drop in one by one and bounce."""
    whole = textmesh(s, size, color)
    k = min(1.0, maxw / width(whole))
    bpy.data.objects.remove(whole)
    size *= k
    tt = TTFont(FONTS / 'display.otf')
    cmap, hm = tt.getBestCmap(), tt['hmtx']
    adv = [hm[cmap.get(ord(c), '.notdef')][0] for c in s]
    ref = textmesh(s, size, color, align='LEFT')
    unit = (max(v.co.x for v in ref.data.vertices) - min(v.co.x for v in ref.data.vertices)) / sum(adv)
    bpy.data.objects.remove(ref)
    cx = x - sum(adv) * unit / 2
    for i, c in enumerate(s):
        w = adv[i] * unit
        if c != ' ':
            def anim(l, t, i=i):
                e = elastic(l / .9)
                return {'dy': -500 * (1 - out3(l / .28)) + 7 * math.sin(t * 3 + i * .7), 's': .4 + .6 * e,
                        'rx': -1.4 * (1 - e), 'ry': .12 * math.sin(t * 1.7 + i * .5)}
            n = Node(cx + w / 2, y, layer, a + i * gap, b, anim)
            n.add(textmesh(c, size, color, side=side, depth=size * .2))
            n.add(textmesh(c, size, edge, offset=size * .045), dy=size * .09, dl=-18)
        cx += w
    CUES['bounces'].append(a)

def badge(s, y, a, b, color='#111318', ink='#ffffff', size=48, x=540, layer=6):
    t = textmesh(s, size, ink)
    n = Node(x, y, layer, a, b, pop(.4, 0, .02))
    n.add(rrect(width(t) + 80, size * 1.75, size, '#00000055'), dy=12, dl=-1)
    n.add(rrect(width(t) + 80, size * 1.75, size, color))
    n.add(t, dl=2)
    CUES['pops'].append(a)
    return n

def foot(lines, y, a, b):
    n = Node(540, y, 9, a, b)
    n.add(rrect(1000, 22 + 36 * len(lines), 20, '#0a0005e0'))
    for i, s in enumerate(lines):
        label(n, s, 27, '#ffffff', dy=(i - (len(lines) - 1) / 2) * 36, f='ui', maxw=960)

def mascot(pose, x, h, a, b, layer=7):
    def anim(l, t):
        s = back(l / .5)
        return {'s': (s * (1 - .006 * math.sin(t * 5)), s * (1 + .014 * math.sin(t * 5))), 'rot': .018 * math.sin(t * 2.3)}
    p = A / f'cut/p-{pose}.png'
    iw, ih = Image.open(p).size
    h = min(h, 480)                                          # keeps the head below the captions
    n = Node(x, 1925, layer, a, b, anim)
    n.add(img(p, w=min(600, h * iw / ih), anchor='b'))

def check(n, dx, dy, r=42, color='#18a558'):
    n.add(disc(r, color), dx, dy, 2)
    for x0, y0, x1, y1 in ((-20, 2, -5, 17), (-9, 17, 22, -15)):
        L = math.hypot(x1 - x0, y1 - y0)
        n.add(rrect(L + 11, 13, 6, '#ffffff'), dx + (x0 + x1) / 2, dy + (y0 + y1) / 2, 4, math.atan2(y1 - y0, x1 - x0))

def drop(r, color):
    pts = [(0, -1.75 * r)] + [(r * math.cos(a), r * math.sin(a)) for a in [math.radians(d) for d in range(-30, 211, 12)]]
    return poly(pts, color)

# ---------- generated textures ----------
def textures():
    d = OUT / 'tex'
    d.mkdir(parents=True, exist_ok=True)
    for name, top, bot in (('masalah', '#2a0613', '#8a1030'), ('tip', '#0a4f9e', '#22b8e0'), ('solusi', '#dff6ff', '#7fd0f0'),
                           ('subscribe', '#c3082b', '#ff5a4c'), ('cta', '#8d0520', '#e8173c')):
        c0, c1 = (tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in (top, bot))
        im = Image.new('RGB', (1, 256))
        for y in range(256):
            im.putpixel((0, y), tuple(round(a + (b - a) * y / 255) for a, b in zip(c0, c1)))
        im.resize((540, 960)).save(d / f'bg-{name}.png')
    for name, src in (('p518', ROOT.parent / 'jannah-lg-site/public/img/p/wd518-3.jpg'), ('p518w', A / 'wd518-white.jpg'),
                      ('p516', A / 'wd516-navy.jpg')):          # original LG photos, only cropped to the product
        im = Image.open(src).convert('RGB')
        box = Image.eval(im.convert('L'), lambda v: 255 if v < 251 else 0).getbbox()
        im.crop((box[0] - 20, box[1] - 20, box[2] + 20, box[3] + 20)).save(d / f'{name}.png')
    for name in ('logo-subscribe', 'logo-pioneer'):
        im = Image.open(A / f'{name}.webp').convert('RGBA')
        im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()).save(d / f'{name}.png')
    return d

# ---------- the film ----------
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); FONT.clear(); NODES.clear()
    for v in CUES.values():
        v.clear()
    sc = bpy.context.scene
    r = sc.render
    r.engine, r.resolution_x, r.resolution_y, r.fps = 'BLENDER_WORKBENCH', W, H, FPS
    sc.frame_start, sc.frame_end = 1, round(DUR * FPS)
    sc.view_settings.view_transform = 'Standard'
    sc.display.render_aa = '8'
    sc.display.shading.light, sc.display.shading.color_type = 'FLAT', 'TEXTURE'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    cam.location, cam.rotation_euler, sc.camera = (540, -DIST, 960), (math.pi / 2, 0, 0), cam
    cam.data.sensor_fit, cam.data.sensor_height, cam.data.lens = 'VERTICAL', 36, 36 * DIST / H
    cam.data.clip_start, cam.data.clip_end = 4000, 8000          # tight range, or the thin layers z-fight
    tex = textures()
    rnd = random.Random(7)

    starts = list(S.values()) + [DUR + 1]
    for i, name in enumerate(S):
        a, b = starts[i], starts[i + 1]
        Node(540, 960, -6, a, b).add(img(tex / f'bg-{name}.png', w=1100, h=1960))
        rays = Node(540, 620, -5, a, b, lambda l, t: {'rot': t * .12})
        for k in range(18):                                  # sunburst as geometry: textures cannot be half-transparent here
            a0 = math.radians(k * 20)
            rays.add(poly([(0, 0)] + [(1700 * math.cos(a0 + d), 1700 * math.sin(a0 + d)) for d in (0, .08, .16)], '#ffffff1c'))
    for i in range(16):                                     # bubbles rising behind everything
        x, size, sp, ph = rnd.choice((0, 920)) + rnd.uniform(20, 140), rnd.uniform(40, 130), rnd.uniform(70, 190), rnd.uniform(0, 2100)
        n = Node(x, 0, -4, anim=lambda l, t, sp=sp, ph=ph: {'dy': 2050 - (t * sp + ph) % 2150, 'dx': 24 * math.sin(t + ph)})
        n.add(disc(size / 2, '#ffffff30'))
        n.add(disc(size / 9, '#ffffffaa'), -size * .18, -size * .2, 1)

    for c in list(S.values())[1:]:                          # water-wave wipe on every scene change
        CUES['whooshes'].append(c)
        for k, (col, lag) in enumerate((('#8fe3ff', 0.0), ('#0b78d0', .07))):
            top = [(x, -1180 - 60 * math.sin(x / 110 + k * 2)) for x in range(-600, 601, 40)]
            bot = [(x, 1180 + 60 * math.sin(x / 130 + k)) for x in range(600, -601, -40)]
            a = c - .36 + lag
            Node(540, 960, 12 + k, a, a + .66, lambda l, t: {'dy': 2250 - 4500 * (l / .66)}).add(poly(top + bot, col))

    # ===== 1. MASALAH =====
    e = S['tip']
    badge('MASALAH!', 150, -.5, e, '#ffd21e', '#2a0613', 56)
    words3d('AIR PAIP', 540, 310, 170, -1.5, e, '#ffffff', '#c3082b')
    words3d('BERSIH KE?', 540, 500, 170, vo(1.44), e, '#ffd21e', '#b25a00')
    g = Node(540, 930, 3, -.6, vo(2.85), pop(.5, 10, .03))   # glass of doubtful water
    g.add(poly([(-190, -260), (190, -260), (140, 270), (-140, 270)], '#ffffff55'))
    g.add(poly([(-170, -90), (170, -90), (130, 250), (-130, 250)], '#c9a24add'), dl=2)
    for i in range(22):
        g.add(disc(rnd.uniform(6, 16), '#6b4a17'), rnd.uniform(-115, 115), rnd.uniform(-55, 225), 4)
    for dx, dy, sz in ((-260, -190, 150), (265, -90, 190)):
        label(Node(540 + dx, 930 + dy, 5, vo(2.0), vo(2.85), pop(.4, 18, .15)), '?', sz, '#ffd21e')
    CUES['stamps'].append(.05)
    CUES['splashes'].append(.5)
    c1 = card(540, 760, 960, 250, vo(2.9), e, slide(-1200), cue='stamps')
    c1.add(disc(88, '#ffe9d6'), -350, 0, 2)                  # kettle
    c1.add(rrect(100, 96, 26, '#e0621d'), -354, 14, 3)
    c1.add(poly([(-12, -8), (50, -44), (62, -30), (6, 16)], '#e0621d'), -314, -2, 4)
    c1.add(rrect(70, 20, 10, '#7a2e08'), -354, -46, 5)
    label(c1, 'NAK MINUM?', 70, '#c3082b', -215, -42, align='LEFT', maxw=640)
    label(c1, 'Kena masak dulu...', 56, '#1a1d24', -215, 48, f='ui', align='LEFT', maxw=640)
    c2 = card(540, 1055, 960, 250, vo(4.85), e, slide(1200), cue='stamps')
    c2.add(disc(88, '#d9f1ff'), -350, 0, 2)                  # bottles
    for dx, h in ((-390, 104), (-350, 128), (-310, 104)):
        c2.add(rrect(34, h, 12, '#1e8fd5'), dx, 62 - h / 2, 3)
        c2.add(rrect(18, 18, 5, '#0b4f86'), dx, 62 - h - 6, 4)
    label(c2, 'AIR BOTOL?', 70, '#c3082b', -215, -42, align='LEFT', maxw=640)
    label(c2, 'Penat nak angkut!', 56, '#1a1d24', -215, 48, f='ui', align='LEFT', maxw=640)
    mascot('think', 800, 640, -.6, vo(2.85))
    mascot('wow', 300, 640, vo(2.85), e)

    # ===== 2. TIGA TIP =====
    a, e = e, S['solusi']
    words3d('3 TIP PILIH', 540, 200, 135, a + .15, e, '#ffffff', '#08386f', '#04203f')
    words3d('IKUT FAMILY!', 540, 370, 135, vo(9.9), e, '#ffd21e', '#b25a00', '#04203f')
    def tip(i, t0, title):
        y = 610 + i * 275
        n = card(540, y, 980, 245, t0, e, slide(-1200 if i % 2 == 0 else 1200), cue='stamps')
        n.add(disc(58, '#e8173c'), -410, -48, 2)
        label(n, str(i + 1), 76, '#ffffff', -410, -48, dl=4)
        label(n, title, 56, '#08386f', -325, -54, align='LEFT', maxw=780)
        return n, y
    n, y = tip(0, vo(10.96), 'KIRA AHLI & KEKERAPAN')
    for i in range(6):                                       # family pops in one by one
        t0 = vo(11.7) + i * .22
        p = Node(225 + i * 105, y + 60, 5, t0, e, pop(.35))
        col = ('#e8173c', '#1e8fd5', '#18a558', '#f0a500', '#8b5cf6', '#ec4899')[i]
        size = 1.0 if i < 2 else .78
        p.add(disc(24 * size, col), 0, -34 * size + 6)
        p.add(rrect(58 * size, 66 * size, 26, col), 0, 26)
        CUES['pops'].append(t0)
    for i in range(3):
        p = Node(890 + i * 36, y + 68 - i * 6, 5, vo(13.4) + i * .2, e, pop(.35, 6))
        p.add(drop(17 + i * 4, '#1e8fd5'))
    n, y = tip(1, vo(14.72), 'TAPIS APA? PASTIKAN...')
    for i, (s, t0) in enumerate((('LOGAM BERAT', vo(16.45)), ('BAKTERIA', vo(17.35)), ('VIRUS', vo(18.25)))):
        x, w = ((250, 380), (595, 290), (872, 230))[i]
        p = card(x, y + 52, w, 96, t0, e, pop(.35), '#e3f7ea', 5, 48, 'dings')
        check(p, -w / 2 + 48, 0, 32)
        label(p, s, 36, '#0b5c2e', -w / 2 + 92, 0, align='LEFT', maxw=w - 110)
    n, y = tip(2, vo(19.04), 'UKUR RUANG DAPUR')
    n.add(rrect(560, 20, 8, '#8a5a34'), -20, 92, 2)          # counter, machine outline, ruler
    n.add(rrect(96, 112, 14, '#1e8fd5'), -100, 30, 3)
    n.add(rrect(70, 24, 8, '#0b4f86'), -100, -2, 4)
    for x0 in (-228, 28):
        n.add(rrect(8, 118, 4, '#e8173c'), x0, 24, 3)
    n.add(rrect(256, 8, 4, '#e8173c'), -100, 74, 3)
    label(n, 'MUAT TAK?', 52, '#e8173c', 110, 34, align='LEFT')
    mascot('tips', 820, 520, a + .1, vo(14.7))
    mascot('think', 820, 520, vo(14.7), vo(19.0))
    mascot('present', 260, 520, vo(19.0), e)

    # ===== 3. SOLUSI =====
    a, e = e, S['subscribe']
    badge('PENYELESAIANNYA', 130, a + .1, e, '#18a558', '#ffffff', 52)
    words3d('TANPA TANGKI', 540, 290, 140, vo(23.4), e, '#08386f', '#2a9fdd', '#08386f')
    badge('LG PuriCare™', 430, vo(22.5), e, '#c3082b', '#ffffff', 46)
    def product(x, t0, path, name, sub, colors, ph=560):
        n = card(x, 870, 490, 720, t0, vo(26.9), rise(1400), cue='splashes')
        iw, ih = Image.open(path).size
        h = min(ph, 440 * ih / iw)
        n.add(img(path, h=h), 0, -64, 2)
        label(n, name, 62, '#c3082b', 0, 248)
        label(n, sub, 32, '#475569', 0, 298, f='ui', maxw=450)
        for i, col in enumerate(colors):
            d = (i - (len(colors) - 1) / 2) * 50
            n.add(disc(19, '#94a3b8'), d, 336, 2)
            n.add(disc(16, col), d, 336, 3)
    product(285, a + .25, tex / 'p518.png', 'WD518AN', 'Objet Collection · 5 warna', ('#d8c7ab', '#a9d3c4', '#9aa0a6', '#f3c9cf', '#5f7f9f'))
    product(795, a + .55, tex / 'p516.png', 'WD516AN', '4-WARDS+ · 3 warna', ('#22304d', '#f4f4f4', '#c4c7cc'))
    for x, t0 in ((285, vo(24.72)), (795, vo(25.92))):
        def ring(l, t):
            return {'s': back(l / .35), 'rot': .12 * math.sin(t * 8)}
        n = Node(x + 160, 560, 8, t0, vo(26.9), ring)
        n.add(disc(62, '#ffd21e'))
        label(n, 'PILIH!', 36, '#2a0613')
        CUES['dings'].append(t0)
    badge('4 PERINGKAT TAPISAN', 570, vo(26.95), vo(31.85), '#08386f', '#ffffff', 56)
    for i in range(4):
        t0 = vo(27.0) + i * .2
        n = Node(210 + i * 220, 760, 4, t0, vo(31.85), rise(-500, .45))
        n.add(rrect(150, 250, 44, '#00000033'), 0, 14, -1)
        n.add(rrect(150, 250, 44, ('#94d8f5', '#5cc0ee', '#2a9fdd', '#0b78c4')[i]))
        n.add(rrect(108, 34, 12, '#05284d'), 0, -130, 2)
        label(n, str(i + 1), 100, '#ffffff', 0, 14)
        CUES['pops'].append(t0)
    n = Node(540, 930, 6, vo(27.3), vo(28.75), lambda l, t: {'dx': -440 + 880 * clamp(l / 1.4), 'dy': 14 * math.sin(l * 14)})
    n.add(drop(34, '#1e8fd5'))
    for i, (s, sub, t0) in enumerate((('9 LOGAM BERAT', 'Pre Carbon Block+', vo(27.5)), ('BAKTERIA & VIRUS', 'Ultra Filtration*', vo(27.95)))):
        n = card(300 + i * 480, 1020, 450, 150, t0, vo(28.75), pop(), cue=None)
        label(n, s, 42, '#c3082b', 0, -28, maxw=410)
        label(n, sub, 32, '#475569', 0, 36, f='ui')
    for i, (s, col, t0) in enumerate((('PANAS', '#e8432c', vo(28.8)), ('SEJUK', '#1e8fd5', vo(29.52)), ('BIASA', '#17b3a3', vo(30.32)))):
        n = Node(220 + i * 320, 1090, 7, t0, vo(31.85), pop(.45, 9))
        n.add(disc(146, '#ffffff'))
        n.add(disc(132, col), dl=1)
        n.add(drop(30, '#ffffff'), 0, -26, 3)
        label(n, s, 54, '#ffffff', 0, 60, dl=3)
        CUES['dings'].append(t0)
    n = card(540, 890, 640, 780, vo(31.9), e, pop(.5), cue='stamps')
    iw, ih = Image.open(tex / 'p518w.png').size
    ph = 600
    pw = ph * iw / ih
    n.add(img(tex / 'p518w.png', h=ph), 0, -40, 2)
    for x0 in (-pw / 2 + 14, pw / 2 - 14):
        n.add(rrect(8, 70, 4, '#e8173c'), x0, 312, 2)
    n.add(rrect(pw - 24, 10, 5, '#e8173c'), 0, 312, 2)
    label(n, 'lebar ± 17 cm', 40, '#475569', 0, 358, f='ui')
    n = Node(850, 620, 8, vo(32.96), e, pop(.45, 0, .08))
    n.add(disc(150, '#ffffff'))
    n.add(disc(136, '#c3082b'), dl=1)
    label(n, '17cm', 90, '#ffffff', 0, -20, dl=3)
    label(n, 'LANGSING', 34, '#ffd21e', 0, 58, dl=3)
    CUES['stamps'].append(vo(32.96))
    foot(['*Ujian dalaman LG; liang UF 0.1–0.3 µm. Sistem All-Puri diperakui WQA.', 'Sumber: lg.com/my'], 1286, vo(26.95), vo(31.85))
    mascot('present', 830, 520, a + .15, vo(26.9))
    mascot('ok', 830, 520, vo(26.9), vo(31.85))
    mascot('yakin', 225, 500, vo(31.85), e)

    # ===== 4. SUBSCRIBE + PROMO =====
    a, e = e, S['cta']
    n = card(540, 210, 860, 240, a + .12, e, rise(-600), cue='stamps')
    n.add(img(tex / 'logo-subscribe.png', w=760), dl=2)
    promo = vo(39.6)
    badge('KELEBIHAN DIA:', 420, vo(35.0), promo, '#ffd21e', '#2a0613', 52)
    for i, (s, sub, t0) in enumerate((('TANPA DEPOSIT', 'Mula langgan tanpa modal besar', vo(36.0)),
                                      ('PASANG PERCUMA', 'Hantar & pasang di rumah', vo(36.76)),
                                      ('PENAPIS & SERVIS', 'Ikut pelan pilihan anda', vo(37.68)))):
        n = card(540, 600 + i * 230, 940, 196, t0, promo, slide(1200), cue='dings')
        check(n, -380, 0, 54)
        label(n, s, 64, '#c3082b', -290, -28, align='LEFT', maxw=720)
        label(n, sub, 42, '#475569', -290, 46, f='ui', align='LEFT', maxw=720)
    badge('PROMOSI! SERENDAH', 440, promo + .05, e, '#ffd21e', '#2a0613', 60)
    words3d('RM8', 540, 690, 400, vo(40.45), e, '#ffffff', '#7a0018', '#2a0008', gap=.1)
    n = card(540, 940, 760, 130, vo(41.2), e, pop(), '#111318', 6, 65)
    label(n, 'SEBULAN · 12 BULAN PERTAMA', 48, '#ffffff', maxw=700)
    n = card(540, 1085, 620, 100, vo(42.2), e, pop(), '#ffffff', 6, 50)
    label(n, 'kemudian RM70 sebulan', 44, '#1a1d24', f='ui', maxw=560)
    for x, p, s, t0 in ((915, 'p518', 'WD518AN', vo(40.1)), (165, 'p516', 'WD516AN', vo(40.35))):
        n = card(x, 1690, 280, 320, t0, e, pop(.45, 8), layer=8)
        iw, ih = Image.open(tex / f'{p}.png').size
        n.add(img(tex / f'{p}.png', h=min(230, 260 * ih / iw)), 0, -26, 2)
        label(n, s, 36, '#c3082b', 0, 124)
    foot(['Pelan 7 tahun Self Service · WD518AN / WD516AN', 'Sah hingga 31 Mac 2027 · tertakluk T&C LG Subscribe'], 1236, promo + .1, e)
    CUES['coins'].append(vo(40.45))
    mascot('semangat', 790, 560, a + .2, promo)
    mascot('wow', 540, 470, promo, e, layer=5)

    # ===== 5. CTA =====
    a, e = e, DUR + 1
    n = card(540, 160, 640, 180, a + .12, e, rise(-500), cue=None)
    n.add(img(tex / 'logo-subscribe.png', w=570), dl=2)
    words3d('JOM WALK IN!', 540, 370, 150, vo(43.6), e, '#ffd21e', '#a35200', '#3a0410')
    n = card(540, 640, 940, 320, vo(44.4), e, slide(-1200), cue='stamps')
    n.add(drop(62, '#e8173c'), -350, -6, 2, math.pi)         # map pin
    n.add(disc(26, '#ffffff'), -350, -6, 4)
    label(n, 'LG KIPMALL BANGI', 74, '#c3082b', -255, -70, align='LEFT', maxw=690)
    label(n, 'Lot L2-33A, Level 2', 52, '#1a1d24', -255, 22, f='ui', align='LEFT', maxw=690)
    label(n, 'Bandar Baru Bangi, Selangor', 40, '#475569', -255, 92, f='ui', align='LEFT', maxw=690)
    badge('ATAU LAYARI', 890, vo(45.7), e, '#111318', '#ffffff', 46)
    n = card(540, 1040, 940, 160, vo(46.2), e, pop(.5, 6), '#ffd21e', 6, 80, 'dings')
    label(n, 'lgsubscribe4u.my', 82, '#2a0613', maxw=860)
    CUES['typing'] += [vo(46.5) + i * .09 for i in range(16)]
    n = Node(540, 1215, 4, vo(44.0), e, pop(.5))
    n.add(img(tex / 'logo-pioneer.png', w=380))
    mascot('salam', 250, 580, a + .2, vo(46.4))
    mascot('jemput', 280, 560, vo(46.4), vo(47.9))
    mascot('love', 820, 560, vo(47.9), e)

    captions()

def captions():
    """TikTok captions: up to 3 words at a time, the spoken one in a yellow box."""
    chunks, cur = [], []
    for w in F['words']:
        if cur and (len(cur) == 3 or len(' '.join(x[0] for x in cur + [w])) > 19):
            chunks.append(cur); cur = []
        cur.append(w)
        if w[0][-1] in '.,!?:':
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    size = 74
    for i, ch in enumerate(chunks):
        a = vo(ch[0][1])
        b = min(vo(ch[-1][2]) + .35, vo(chunks[i + 1][0][1])) if i + 1 < len(chunks) else vo(ch[-1][2]) + .8
        inks = [textmesh(w[0].upper() if '.my' not in w[0] else w[0], size, '#ffffff') for w in ch]
        ws = [width(o) for o in inks]
        gap = 34
        k = min(1.0, 940 / (sum(ws) + gap * (len(ws) - 1)))
        x = 540 - (sum(ws) + gap * (len(ws) - 1)) * k / 2
        for j, (w, o) in enumerate(zip(ch, inks)):
            cx = x + ws[j] * k / 2
            s = w[0].upper() if '.my' not in w[0] else w[0]
            on_a = vo(w[1]) if j else a
            on_b = vo(ch[j + 1][1]) if j + 1 < len(ch) else b
            intro = lambda l, t, k=k: {'s': k * (.7 + .3 * back(l / .18))}
            n = Node(cx, 1400, 10, a, b, intro)
            n.add(o, dl=12)
            edge = textmesh(s, size, '#14040b')              # outline = shifted copies (curve offset leaves spikes)
            for q in range(16):
                c = edge if q == 0 else obj(edge.data)
                n.add(c, 8 * math.cos(q * math.pi / 8), 8 * math.sin(q * math.pi / 8), 6)
            hi = Node(cx, 1400, 11, on_a, on_b, lambda l, t, k=k: {'s': k * (.85 + .15 * back(l / .15))})
            hi.add(rrect(ws[j] + 34, size * 1.3, 20, '#ffd21e'))
            dark = hi.add(textmesh(s, size, '#14040b'), dl=16)
            x += (ws[j] + gap) * k

def seek(t):
    for n in NODES:
        n.seek(t)

def bake():
    """Write every node's motion as keyframes, only where a value changes."""
    prev = {}
    for f in range(1, round(DUR * FPS) + 1):
        seek((f - 1) / FPS)
        for i, n in enumerate(NODES):
            hidden = n.meshes[0].hide_render if n.meshes else True
            for o, path, val in [(n.e, p, tuple(getattr(n.e, p))) for p in ('location', 'scale', 'rotation_euler')]:
                key = (i, path)
                last = prev.get(key)
                if last is None:
                    o.keyframe_insert(path, frame=f)
                    prev[key] = [val, f, f]
                elif val != last[0]:
                    if last[2] < f - 1:                     # hold the old value up to the frame before
                        setattr(o, path, last[0]); o.keyframe_insert(path, frame=f - 1); setattr(o, path, val)
                    o.keyframe_insert(path, frame=f)
                    prev[key] = [val, f, f]
            if prev.get((i, 'hide')) != hidden:
                for m in n.meshes:
                    m.keyframe_insert('hide_render', frame=f)
                    m.keyframe_insert('hide_viewport', frame=f)
                prev[(i, 'hide')] = hidden

if __name__ == '__main__':
    mode = sys.argv[1]
    OUT.mkdir(exist_ok=True)
    if mode == 'render':
        bpy.ops.wm.open_mainfile(filepath=str(OUT / 'lg-air.blend'))
        sc = bpy.context.scene
        sc.render.image_settings.file_format, sc.render.image_settings.quality = 'JPEG', 96
        for f in range(int(sys.argv[2]), int(sys.argv[3]) + 1):
            if (OUT / f'f/{f:04d}.jpg').exists():            # resume after a crash
                continue
            sc.frame_set(f)
            sc.render.filepath = str(OUT / f'f/{f:04d}.jpg')
            bpy.ops.render.render(write_still=True)
    else:
        build()
        (OUT / 'cues.json').write_text(json.dumps({'cues': CUES}))
        if mode == 'stills':
            for t in map(float, sys.argv[2:]):
                seek(t)
                bpy.context.scene.render.filepath = str(OUT / f'still-{t:05.2f}.png')
                bpy.ops.render.render(write_still=True)
        else:
            bake()
            sc = bpy.context.scene
            if (OUT / 'mix.wav').exists():                  # so the .blend plays with sound
                sc.sequence_editor_create().strips.new_sound('mix', str(OUT / 'mix.wav'), 1, 1)
            sc.frame_set(1)
            bpy.ops.file.pack_all()
            bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'lg-air.blend'), compress=True)
