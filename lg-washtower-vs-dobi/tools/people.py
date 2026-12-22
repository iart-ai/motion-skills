"""The human scenes (shots 1-6, 13-15) as flat illustrated animation. Product stays LG's photo."""
import math

from PIL import Image, ImageDraw

from boards import F, INK, RED, ref

W, H, S = 1080, 1920, 2  # drawn at 2x and reduced, for smooth edges
SKIN, HAIR, SHIRT, PANTS = '#d99a6c', '#2b1d18', '#2f6f8f', '#33384a'
CLOTHES = ['#e8574a', '#f2b134', '#4b8fd0', '#66b37a', '#c77dbb', '#f4f1ea']


class Pen:
    """ImageDraw in 1x coordinates on a 2x canvas."""

    def __init__(self, bg):
        self.im = Image.new('RGB', (W * S, H * S), bg)
        self.d = ImageDraw.Draw(self.im)

    def rect(self, x0, y0, x1, y1, fill, r=0, outline=None, width=0):
        self.d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], r * S, fill=fill, outline=outline, width=width * S)

    def oval(self, x, y, rx, ry, fill, outline=None, width=0):
        self.d.ellipse([(x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S], fill=fill, outline=outline,
                       width=int(width * S))

    def poly(self, pts, fill):
        self.d.polygon([(x * S, y * S) for x, y in pts], fill=fill)

    def limb(self, pts, width, fill):
        self.d.line([(x * S, y * S) for x, y in pts], fill=fill, width=int(width * S), joint='curve')
        for x, y in (pts[0], pts[-1]):
            self.oval(x, y, width / 2, width / 2, fill)

    def arc(self, x, y, r, a0, a1, fill, width):
        self.d.arc([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], a0, a1, fill=fill, width=int(width * S))

    def text(self, x, y, s, size, fill=INK):
        self.d.text((x * S, y * S), s, font=F(size * S), fill=fill, anchor='mm')

    def out(self):
        return self.im.resize((W, H), Image.LANCZOS)


def face(c, x, y, r, mood, t):
    """mood: 'tired' or 'happy'."""
    blink = (t % 2.7) < 0.12
    for dx in (-0.36, 0.36):
        if blink:
            c.limb([(x + (dx - .1) * r, y), (x + (dx + .1) * r, y)], r * .07, INK)
        else:
            c.oval(x + dx * r, y, r * .09, r * .11, INK)
    tilt = .1 if mood == 'tired' else 0
    for side in (-1, 1):
        c.limb([(x + side * .52 * r, y - (.3 - tilt) * r), (x + side * .2 * r, y - (.3 + tilt) * r)], r * .07, HAIR)
    if mood == 'happy':
        c.arc(x, y + .15 * r, r * .4, 25, 155, INK, r * .09)
    else:
        c.arc(x, y + .72 * r, r * .3, 215, 325, INK, r * .08)


def person(c, x, ground, h, mood='happy', t=0.0, shirt=SHIRT, hijab=None, walk=None, arms='down', sit=False):
    """A standing or seated figure, h tall when standing. Returns hand positions."""
    u = h / 100
    bob = math.sin(t * 3.2) * .5 * u
    hip = ground - (26 if sit else 44) * u
    neck = hip - 33 * u + bob
    head = neck - 11 * u
    step = math.sin(walk * math.pi * 2) if walk is not None else 0
    for side in (-1, 1):
        hipx = x + side * 6 * u
        if sit:
            knee = (hipx + side * 8 * u, hip + 2 * u)
            foot = (knee[0], ground)
        else:
            lift = max(0, side * step) * 5 * u
            knee = (hipx + side * step * 6 * u, hip + 22 * u - lift / 2)
            foot = (hipx + side * step * 11 * u, ground - lift)
        c.limb([(hipx, hip), knee, foot], 9 * u, PANTS)
        c.oval(foot[0] + side * u, foot[1], 6 * u, 3 * u, INK)
    if hijab:
        c.oval(x, head + u, 13.5 * u, 14.5 * u, hijab)
        c.poly([(x - 13 * u, head + 4 * u), (x + 13 * u, head + 4 * u), (x + 17 * u, neck + 13 * u),
                (x - 17 * u, neck + 13 * u)], hijab)
    c.rect(x - 14 * u, neck, x + 14 * u, hip + 4 * u, shirt, r=10 * u)
    hands = []
    for side in (-1, 1):
        shoulder = (x + side * 12 * u, neck + 6 * u)
        if arms == 'carry':
            elbow, hand = (x + side * 22 * u, neck + 21 * u), (x + side * 24 * u, neck + 34 * u)
        elif arms == 'phone':
            elbow, hand = (x + side * 17 * u, neck + 23 * u), (x + side * 5 * u, neck + 20 * u)
        else:
            elbow, hand = (x + side * 18 * u, neck + 21 * u), (x + side * (19 - step * side * 3) * u, neck + 35 * u)
        c.limb([shoulder, elbow, hand], 7 * u, shirt)
        c.oval(*hand, 3.6 * u, 3.6 * u, SKIN)
        hands.append(hand)
    if hijab:
        c.oval(x, head + u, 8.5 * u, 10 * u, SKIN)
        face(c, x, head + u, 9 * u, mood, t)
        c.arc(x, head + u, 10.5 * u, 180, 360, hijab, 3.5 * u)
    else:
        c.oval(x, head, 11 * u, 12 * u, SKIN)
        c.d.chord([(x - 12 * u) * S, (head - 13 * u) * S, (x + 12 * u) * S, (head + 4 * u) * S], 180, 360, fill=HAIR)
        face(c, x, head + u, 11 * u, mood, t)
    return hands


def basket(c, x, y, w, seed=0):
    """Laundry basket with its rim at y."""
    for i in range(7):
        c.oval(x - w * .36 + i * w * .12, y - w * .06 * (1 + (i + seed) % 3), w * .14, w * .13,
               CLOTHES[(i + seed) % len(CLOTHES)])
    c.poly([(x - w / 2, y), (x + w / 2, y), (x + w * .38, y + w * .55), (x - w * .38, y + w * .55)], '#c98b4a')
    c.rect(x - w * .54, y - w * .04, x + w * .54, y + w * .08, '#a96f35', r=w * .05)
    for i in range(-2, 3):
        c.limb([(x + i * w * .15, y + w * .16), (x + i * w * .13, y + w * .45)], w * .035, '#a96f35')


def washer(c, x, y, s, t, seed):
    """A generic coin washer: no brand, on purpose."""
    c.rect(x, y, x + s, y + s * 1.2, '#e9edf0', r=14, outline='#8d99a3', width=4)
    c.rect(x + 14, y + 14, x + s - 14, y + s * .2, '#56636f', r=6)
    c.oval(x + s - 34, y + s * .11, 7, 7, '#ff5b4d' if int(t * 2 + seed) % 2 else '#7a2a25')
    cx, cy = x + s / 2, y + s * .7
    c.oval(cx, cy, s * .37, s * .37, '#8d99a3')
    c.oval(cx, cy, s * .29, s * .29, '#3f5a73')
    for k in range(3):
        a = t * 260 + k * 120 + seed * 47
        c.oval(cx + math.cos(math.radians(a)) * s * .15, cy + math.sin(math.radians(a)) * s * .15, s * .09, s * .07,
               CLOTHES[(seed + k) % len(CLOTHES)])
    c.arc(cx, cy, s * .22, 200, 260, '#cfe3f5', 8)


def laundromat(t, pan=0.0):
    c = Pen('#bfd3d6')
    for i in range(0, 17):
        c.limb([(i * 80 - pan % 80, 0), (i * 80 - pan % 80, 1250)], 3, '#adc4c8')
    for j in range(16):
        c.limb([(0, j * 80), (W, j * 80)], 3, '#adc4c8')
    for lx in (200, 760):  # tube lights
        c.rect(lx, 500, lx + 190, 525, '#f7fffb', r=12)
    c.rect(330, 540, 750, 625, '#2f5763', r=16)
    c.text(540, 582, 'DOBI 24 JAM', 46, 'white')
    for i in range(-1, 6):
        washer(c, i * 230 - pan % 230 - 20, 680, 210, t, i + int(pan // 230))
        washer(c, i * 230 - pan % 230 - 20, 940, 210, t, i + 3 + int(pan // 230))
    c.rect(0, 1200, W, H, '#7f8b90')
    for i in range(-6, 14):
        c.limb([(i * 180, 1200), (i * 320 - 700, H)], 3, '#72797f')
    return c


def clock(c, x, y, r, hours):
    c.oval(x, y, r, r, 'white', outline=INK, width=14)
    for k in range(12):
        a = math.radians(k * 30)
        c.limb([(x + math.sin(a) * r * .72, y - math.cos(a) * r * .72),
                (x + math.sin(a) * r * .82, y - math.cos(a) * r * .82)], 9, INK)
    for turns, length, width, colour in ((hours / 12, .45, 18, INK), (hours, .68, 12, RED)):
        a = turns * math.tau
        c.limb([(x, y), (x + math.sin(a) * r * length, y - math.cos(a) * r * length)], width, colour)


def home(t):
    c = Pen('#efe6d8')
    c.rect(90, 420, 520, 900, '#ffffff', r=18)
    c.rect(112, 442, 498, 878, '#a9d8f0', r=8)
    c.oval(400, 540, 55, 55, '#ffd766')
    c.oval(180 + (t * 14) % 180, 640, 80, 34, 'white')
    c.limb([(305, 442), (305, 878)], 14, 'white')
    c.limb([(112, 660), (498, 660)], 14, 'white')
    c.rect(0, 1450, W, H, '#b99a77')
    for j in range(5):
        c.limb([(0, 1450 + j * 110), (W, 1450 + j * 110)], 4, '#a7885f')
    c.oval(520, 1640, 480, 110, '#d9c7aa')
    return c


def tower(im, height, cx, bottom):
    """LG's own photo, uniformly scaled, composited over the drawing."""
    p = ref('nhegr-01-front-lightoff')
    w = int(p.width * height / p.height)
    im.paste(p.resize((w, height), Image.LANCZOS), (int(cx - w / 2), int(bottom - height)))


def sofa(c, x, y):
    c.rect(x - 330, y - 300, x + 330, y - 40, '#5f7f8c', r=60)
    for side in (-1, 1):
        c.rect(x + side * 330 - 60, y - 190, x + side * 330 + 60, y + 40, '#547280', r=40)
    c.rect(x - 310, y - 60, x + 310, y + 60, '#6d909e', r=36)


def heart(c, x, y, s, fill):
    c.oval(x - s * .5, y, s * .55, s * .55, fill)
    c.oval(x + s * .5, y, s * .55, s * .55, fill)
    c.poly([(x - s * 1.02, y + s * .2), (x + s * 1.02, y + s * .2), (x, y + s * 1.3)], fill)


def scene(n, p, t):
    """Shot n at progress p (0..1), global time t."""
    if n == 1:
        c = laundromat(t, 60 * p)
        for i, (x, col) in enumerate([(190, '#9c5b4a'), (420, '#55705a'), (660, '#6b5a8a'), (900, '#8a7a4a')]):
            hands = person(c, x - 40 * p, 1330, 560, 'tired', t + i * .7, col, hijab='#4d5a6a' if i % 2 else None,
                           arms='carry')
            basket(c, x - 40 * p, hands[0][1] - 20, 190, i)
        return c.out()
    if n == 2:
        c = laundromat(t)
        x = -160 + 700 * min(1, p * 1.15)
        hands = person(c, x, 1340, 760, 'tired', t, walk=p * 3 if p < .87 else None, arms='carry')
        basket(c, hands[0][0] - 20, hands[0][1] - 20, 240)
        basket(c, hands[1][0] + 20, hands[1][1] - 20, 240, 2)
        return c.out()
    if n == 3:
        c = laundromat(t)
        for i, x in enumerate((130, 960)):
            person(c, x, 1220, 500, 'tired', t + i, '#8b949b')
        person(c, 540, 2150, 1750, 'tired', t, walk=None)
        d = 40 * ((t * 1.4) % 1)  # one falling bead of sweat
        c.oval(705, 700 + d, 20, 28, '#7fc4ee')
        c.poly([(687, 692 + d), (723, 692 + d), (705, 645 + d)], '#7fc4ee')
        return c.out()
    if n == 4:
        c = laundromat(t, 40 * p)
        c.rect(150, 1180, 830, 1220, '#8a6a4c', r=14)
        for x in (190, 780):
            c.limb([(x, 1220), (x, 1340)], 22, '#5b4a3a')
        hands = person(c, 450, 1340, 700, 'tired', t, sit=True, arms='phone')
        c.rect(hands[0][0] - 5, hands[0][1] - 55, hands[1][0] + 5, hands[1][1] + 30, INK, r=14)
        basket(c, 850, 1200, 250, 1)
        return c.out()
    if n == 5:
        c = laundromat(t * 4)
        for i in range(3):  # other customers rushing past
            person(c, (i * 480 + p * 2600) % 1500 - 200, 1320, 520, 'happy', t * 5, '#a3adb3', walk=t * 3 + i)
        person(c, 540, 1360, 650, 'tired', t, '#2f6f8f', arms='phone')
        clock(c, 540, 560, 240, 2 + p * 3)
        return c.out()
    if n == 6:
        c = laundromat(t, 300 * p)
        for i in range(5):
            basket(c, i * 300 + 90 - 260 * p, 1180 - 14 * abs(math.sin(t * 3 + i)), 260, i)
        return c.out()
    if n == 13:
        return loading(p)
    if n == 14:
        c = home(t)
        sofa(c, 340, 1500)
        person(c, 215, 1520, 700, 'happy', t, '#c2654f', hijab='#7a4f6d', sit=True)
        person(c, 475, 1520, 730, 'happy', t + .9, '#2f6f8f', sit=True)
        person(c, 345, 1580, 440, 'happy', t * 2, '#f2b134', sit=True)
        im = c.out()
        tower(im, 900, 880, 1500)
        return im
    c = home(t)
    sofa(c, 300, 1500)
    hop = abs(math.sin(t * 5)) * 45
    person(c, 150, 1580, 750, 'happy', t, '#c2654f', hijab='#7a4f6d')
    person(c, 540, 1580, 790, 'happy', t + .5, '#2f6f8f')
    person(c, 345, 1600 - hop, 450, 'happy', t * 2, '#f2b134')
    for i in range(3):
        rise = (p * 1.6 + i / 3) % 1
        heart(c, 260 + i * 90 + math.sin(rise * 7) * 20, 800 - rise * 260, 16 + 14 * rise, '#e8574a')
    im = c.out()
    tower(im, 900, 890, 1500)
    return im


def loading(p):
    """Clothes into the drum, then the finger presses start. Both on LG's photos."""
    from draft import view  # draft imports this module, so import late
    if p < .55:
        q = p / .55
        im = view('nhegr-03-frontopen', 680, 1620, 880).convert('RGBA')
        c = Image.new('RGBA', (W, H))
        d = ImageDraw.Draw(c)
        for i in range(9):
            k = (q * 1.9 - i * .11)
            if 0 < k < 1:
                x, y = 120 + (762 - 120) * k, 1750 + (975 - 1750) * k - math.sin(k * math.pi) * 520
                s = 85 - 55 * k
                d.ellipse([x - s, y - s * .7, x + s, y + s * .7], fill=CLOTHES[i % len(CLOTHES)])
        im.alpha_composite(c)
        pen = Pen('black')
        basket(pen, 170, 1730, 330)
        drawn = pen.out()
        im.paste(drawn, (0, 0), drawn.convert('L').point(lambda v: 255 if v else 0))
        return im.convert('RGB')
    q = (p - .55) / .45
    im = view('nhegr-11-panelon', 760, 1244, 595)
    push = min(1, q / .5)
    x, y = 1000 - 259 * push, 1500 - 504 * push
    pen = Pen('black')
    if q > .5:
        r = 40 + 220 * (q - .5)
        pen.oval(741, 996, r, r, None, outline='#35c6ff', width=9)
    pen.limb([(x + 30, y + 45), (x + 190, y + 330)], 92, SKIN)
    pen.oval(x + 215, y + 390, 120, 140, SKIN)
    pen.limb([(x + 250, y + 450), (x + 430, y + 960)], 210, SHIRT)
    pen.oval(x + 22, y + 26, 22, 30, '#eebb95')
    drawn = pen.out()
    im.paste(drawn, (0, 0), drawn.convert('L').point(lambda v: 255 if v else 0))
    return im
