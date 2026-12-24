"""3D model of GC-B257KLJR (913 x 1790 x 735 mm) textured with the LG photos -> transparent frames.
python3 tools/blender.py            all unique frames -> out/fridge/*.png + index.json
python3 tools/blender.py 0 23.6 31  stills at those times -> out/fridge/still-*.png
Materials are emission only, so the photo pixels come out unchanged."""
import json, math, sys
from pathlib import Path
import bpy
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
A, OUT = ROOT / 'assets', ROOT / 'out/fridge'
TEX = ROOT / 'out/tex'
OUT.mkdir(parents=True, exist_ok=True)
TEX.mkdir(parents=True, exist_ok=True)
F = json.loads((ROOT / 'film.json').read_text())
W, H, D = .913, 1.79, .735
FOOT, DOOR = .032, .085

# ---- textures ----
front = Image.open(A / 'cut/front.png').convert('RGBA')
SEAM, BOTTOM = 251, 1063                      # measured on cut/front.png (571 x 1082)
def flat(im, name, under=(150, 152, 156)):
    bg = Image.new('RGB', im.size, under)
    bg.paste(im, (0, 0), im)
    bg.save(TEX / name)
flat(front.crop((13, 7, SEAM - 1, BOTTOM)), 'door-l.png')
flat(front.crop((SEAM + 2, 7, front.width - 13, BOTTOM)), 'door-r.png')
open_ = Image.open(A / 'cut/frontopen-food.png').convert('RGBA')
k = open_.width / 798                        # quads below were measured at 798 px width
q = lambda *p: tuple(v * k for xy in p for v in xy)
def quad(pts, size, name):                    # pts: top-left, bottom-left, bottom-right, top-right
    flat(open_.transform(size, Image.QUAD, q(*pts), Image.BICUBIC), name, (235, 236, 238))
def shade(name, stops):                       # vertical gradient, top to bottom
    g = Image.new('RGB', (1, len(stops)))
    g.putdata(stops)
    g.resize((64, 900), Image.BICUBIC).save(TEX / name)
shade('side.png', [(124, 126, 131), (108, 110, 115), (96, 98, 103), (84, 86, 91), (70, 72, 77)])
shade('edge.png', [(168, 170, 175), (150, 152, 157), (136, 138, 143), (120, 122, 127), (102, 104, 109)])
quad([(29, 22), (29, 835), (185, 818), (185, 35)], (420, 1800), 'inner-l.png')
quad([(558, 35), (558, 818), (772, 836), (772, 20)], (540, 1800), 'inner-r.png')
quad([(185, 22), (185, 832), (553, 832), (553, 22)], (900, 1980), 'cavity.png')

# ---- scene ----
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
light_nodes = []

def lin(c):
    return [(v / 255 / 12.92) if v <= 10 else (((v / 255) + .055) / 1.055) ** 2.4 for v in c]

def material(name, image=None, colour=None, lit=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    em, out = nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], out.inputs[0])
    if image:
        tx = nt.nodes.new('ShaderNodeTexImage')
        tx.image = bpy.data.images.load(str(TEX / image))
        tx.extension = 'EXTEND'
        nt.links.new(tx.outputs[0], em.inputs[0])
    else:
        em.inputs[0].default_value = (*lin(colour), 1)
    if lit:
        light_nodes.append(em.inputs[1])
    return m

M = {
    'door-l': material('door-l', 'door-l.png'), 'door-r': material('door-r', 'door-r.png'),
    'inner-l': material('inner-l', 'inner-l.png', lit=True), 'inner-r': material('inner-r', 'inner-r.png', lit=True),
    'cavity': material('cavity', 'cavity.png', lit=True),
    'side': material('side', 'side.png'), 'edge': material('edge', 'edge.png'),
    'top': material('top', colour=(70, 72, 76)), 'trim': material('trim', colour=(176, 178, 182)),
    'liner': material('liner', colour=(214, 218, 222), lit=True), 'foot': material('foot', colour=(48, 49, 53)),
}

root = bpy.data.objects.new('fridge', None)
sc.collection.objects.link(root)
root.location = (0, D / 2, 0)

def face(name, pts, mat, parent=root, origin=(0, D / 2, 0)):
    """pts counter-clockwise from bottom-left as seen from outside; uv fills the image."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([[p[i] - origin[i] for i in range(3)] for p in pts], [], [list(range(len(pts)))])
    uv = me.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)][:len(pts)]):
        uv.data[i].uv = c
    me.materials.append(M[mat])
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    o.parent = parent
    return o

x0, x1 = -W / 2, W / 2
sx = x0 + W * SEAM / front.width
z0, z1 = FOOT, H

def door(name, a, b, hinge, outer, inner):
    e = bpy.data.objects.new(name, None)
    sc.collection.objects.link(e)
    e.parent = root
    e.location = (hinge, DOOR / 2 - D / 2, 0)
    o = (hinge, DOOR / 2, 0)
    f = lambda n, pts, m: face(name + n, pts, m, e, o)
    f('front', [(a, 0, z0), (b, 0, z0), (b, 0, z1), (a, 0, z1)], outer)
    f('back', [(b, DOOR, z0), (a, DOOR, z0), (a, DOOR, z1), (b, DOOR, z1)], inner)
    f('l', [(a, DOOR, z0), (a, 0, z0), (a, 0, z1), (a, DOOR, z1)], 'edge')
    f('r', [(b, 0, z0), (b, DOOR, z0), (b, DOOR, z1), (b, 0, z1)], 'edge')
    f('t', [(a, 0, z1), (b, 0, z1), (b, DOOR, z1), (a, DOOR, z1)], 'trim')
    f('b', [(a, DOOR, z0), (b, DOOR, z0), (b, 0, z0), (a, 0, z0)], 'top')
    return e

left = door('L', x0, sx - .0006, x0, 'door-l', 'inner-l')
right = door('R', sx + .0006, x1, x1, 'door-r', 'inner-r')

# cabinet
y0, y1, back = DOOR, D, DOOR + .075
face('ls', [(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], 'side')
face('rs', [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], 'side')
face('tp', [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], 'top')
face('bk', [(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)], 'side')
cx0, cx1, cz0, cz1 = -.39, .39, .085, 1.745            # opening, same aspect as cavity.png
face('cav', [(cx0, back, cz0), (cx1, back, cz0), (cx1, back, cz1), (cx0, back, cz1)], 'cavity')
face('wl', [(cx0, y0, cz0), (cx0, back, cz0), (cx0, back, cz1), (cx0, y0, cz1)], 'liner')
face('wr', [(cx1, back, cz0), (cx1, y0, cz0), (cx1, y0, cz1), (cx1, back, cz1)], 'liner')
face('wt', [(cx0, y0, cz1), (cx0, back, cz1), (cx1, back, cz1), (cx1, y0, cz1)], 'liner')
face('wb', [(cx0, back, cz0), (cx0, y0, cz0), (cx1, y0, cz0), (cx1, back, cz0)], 'liner')
for n, a, b, c, d in [('rl', x0, cx0, z0, z1), ('rr', cx1, x1, z0, z1), ('rb', cx0, cx1, z0, cz0), ('rt', cx0, cx1, cz1, z1)]:
    face(n, [(a, y0, c), (b, y0, c), (b, y0, d), (a, y0, d)], 'liner' if n != 'rb' else 'trim')
for fx in (x0 + .07, x1 - .07):
    face('ft', [(fx - .022, .06, .006), (fx + .022, .06, .006), (fx + .022, .06, z0), (fx - .022, .06, z0)], 'foot')

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.sensor_fit, cam.data.sensor_height = 'VERTICAL', 32
cam.data.shift_y = -160 / 1920                # target point lands at screen (540, 800)
cam.rotation_euler = (math.pi / 2, 0, 0)
LENS, PPM = 85, 520                           # pixels per metre at zoom 1
DIST = 1920 / PPM * LENS / 32

sc.render.engine = 'CYCLES'
sc.cycles.samples = 8
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 2
sc.cycles.filter_width = 1.2
sc.render.use_persistent_data = True
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.compression = 15

ease = lambda x: x * x * (3 - 2 * x)
def state(t):
    K = F['fridge']
    for a, b in zip(K, K[1:]):
        if t <= b[0]:
            u = ease(max(0, (t - a[0]) / (b[0] - a[0])))
            return tuple(round(p + (q_ - p) * u, 4) for p, q_ in zip(a[1:], b[1:]))
    return tuple(K[-1][1:])

def render(s, path):
    yaw, op, zoom, tx, tz, light = s
    root.rotation_euler = (0, 0, math.radians(yaw))
    left.rotation_euler = (0, 0, -math.radians(op))
    right.rotation_euler = (0, 0, math.radians(op))
    for n in light_nodes:
        n.default_value = light
    cam.data.lens = LENS * zoom
    cam.location = (tx, -DIST, tz)
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)

if len(sys.argv) > 1:
    for t in sys.argv[1:]:
        render(state(float(t)), OUT / f'still-{t}.png')
else:
    end, problem = F['dur'], (F['scenes']['problem'], F['scenes']['reveal'])   # no fridge on screen in between
    seen, index = {}, []
    for i in range(round(end * F['fps'])):
        t = i / F['fps']
        s = state(t)
        if problem[0] + .3 < t < problem[1] - .3:
            index.append(None)
            continue
        if s not in seen:
            seen[s] = f'{len(seen):05d}.png'
            if not (OUT / seen[s]).exists():
                render(s, OUT / seen[s])
        index.append(seen[s])
    (OUT / 'index.json').write_text(json.dumps(index))
    print('frames', len(index), 'unique', len(seen))
