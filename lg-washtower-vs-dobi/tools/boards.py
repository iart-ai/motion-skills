"""Layout boards for the storyboard. Run after refs/fetch.sh: python3 tools/boards.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT.parent / 'lg-washtower/fonts'
F = lambda s, n='display': ImageFont.truetype(str(FONT / f'{n}.otf'), s)
W, H = 360, 640
RED, INK = '#a50034', '#1c1c1e'

def ref(name):
    im = Image.open(ROOT / 'refs' / f'{name}.jpg').convert('RGB')
    box = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox()
    return im.crop(box)

def fit(im, card, w, h, cx, cy):
    k = min(w / im.width, h / im.height)
    r = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    card.paste(r, (int(cx - r.width / 2), int(cy - r.height / 2)))

def text(d, lines, y, size, fill='white', stroke=INK):
    for line in lines:
        s = size
        while d.textlength(line, font=F(s)) > W - 32: s -= 1
        d.text((W / 2, y), line, font=F(s), fill=fill, anchor='ma', stroke_width=3, stroke_fill=stroke)
        y += s + 6

def person(d, x, y, s, fill='#4a4a52'):
    d.ellipse([x - 18*s, y - 118*s, x + 18*s, y - 82*s], fill=fill)
    d.rounded_rectangle([x - 30*s, y - 78*s, x + 30*s, y], 20*s, fill=fill)

def basket(d, x, y, s=1.0):
    d.polygon([(x - 34*s, y - 34*s), (x + 34*s, y - 34*s), (x + 26*s, y), (x - 26*s, y)], fill='#c98b4a')
    d.ellipse([x - 30*s, y - 52*s, x + 30*s, y - 24*s], fill='#6f93b8')

def dobi(d, busy=True):
    d.rectangle([0, 0, W, H], fill='#c9cfd4')
    for r in range(2):
        for c in range(4):
            x, y = 12 + c * 86, 190 + r * 92
            d.rounded_rectangle([x, y, x + 78, y + 84], 8, fill='#eef0f2')
            d.ellipse([x + 14, y + 18, x + 64, y + 68], fill='#56606b' if busy else '#9aa3ac')
    d.rectangle([0, 470, W, H], fill='#8d8f93')

def room(d):
    d.rectangle([0, 0, W, 500], fill='#ece6dd')
    d.rectangle([0, 500, W, H], fill='#b99a77')

def card(kind):
    im = Image.new('RGB', (W, H), '#111114')
    d = ImageDraw.Draw(im)
    if kind.startswith('dobi') or kind in ('clock', 'baskets'):
        dobi(d)
    else:
        room(d)
    return im, d

def shot(i):
    kind = {1:'dobi',2:'dobi',3:'dobi',4:'dobi',5:'clock',6:'baskets'}.get(i, 'room')
    im, d = card(kind)
    if i == 1:
        for x in (90, 180, 270): person(d, x, 530, 1.1)
        text(d, ['MASIH NAK BERATUR', 'DI DOBI,'], 40, 30); text(d, ['SEDANGKAN BOLEH', 'BASUH DI RUMAH?'], 118, 30, '#ffd400')
    elif i == 2:
        person(d, 180, 540, 1.9); basket(d, 115, 500, 1.3); basket(d, 245, 500, 1.3)
    elif i == 3:
        person(d, 180, 760, 4.0); person(d, 45, 470, .9, '#777c84'); person(d, 320, 470, .9, '#777c84')
    elif i == 4:
        d.rectangle([60, 470, 300, 488], fill='#5b4a3a'); person(d, 180, 470, 1.7); basket(d, 290, 540, 1.1)
    elif i == 5:
        d.ellipse([90, 120, 270, 300], fill='white', outline=INK, width=8)
        d.line([180, 210, 180, 140], fill=INK, width=8); d.line([180, 210, 230, 235], fill=RED, width=8)
        person(d, 180, 540, 1.3); text(d, ['time-lapse'], 320, 22)
    elif i == 6:
        for x in (80, 180, 280): basket(d, x, 560, 1.3)
        for y, t in ((70, 'PERJALANAN'), (130, 'KOS DOBI'), (190, 'MENUNGGU')): text(d, [t], y, 34)
    elif i == 7:
        d.rectangle([0, 0, W, H], fill=INK)
        d.ellipse([40, 180, 320, 460], outline='#c9cfd4', width=26)
        d.arc([80, 220, 280, 420], 20, 250, fill='#6f93b8', width=18)
        text(d, ['MATCH CUT', 'drum dobi > drum LG'], 500, 24)
    elif i in (8, 16):
        fit(ref('nhegr-01-front-lightoff'), im, 300, 430 if i == 8 else 400, 180, 330 if i == 8 else 390)
        if i == 8:
            d.line([330, 500, 330, 140], fill=RED, width=5); d.polygon([(320, 145), (340, 145), (330, 122)], fill=RED)
        else:
            text(d, ['STOP BERATUR', 'DI DOBI!'], 26, 38, '#ffd400'); text(d, ['BAWA PENGALAMAN DOBI', 'KE RUMAH ANDA.'], 118, 20)
            text(d, ['LG WASHTOWER 25KG / 20KG'], 600, 22)
    elif i == 9:
        fit(ref('nhegr-11-panelon').crop((0, 0, *ref('nhegr-11-panelon').size)), im, 344, 380, 180, 310)
        text(d, ['LG WASHTOWER', '25KG / 20KG'], 530, 30)
    elif i in (10, 11):
        fit(ref('nhegr-03-frontopen'), im, 320, 420, 180, 350)
        y = 420 if i == 10 else 220
        d.ellipse([190, y - 50, 290, y + 50], outline=RED, width=6)
        text(d, ['BASUH 25KG' if i == 10 else 'KERING 20KG'], 50, 46, '#ffd400')
    elif i == 12:
        p = ref('nhegr-11-panelon'); w, h = p.size
        fit(p.crop((0, int(h*.38), w, int(h*.6))), im, 350, 300, 180, 320)
        text(d, ['SATU MENARA,', 'KAWALAN DI TENGAH'], 70, 30, '#ffd400')
    elif i == 13:
        fit(ref('nhegr-01-front-lightoff'), im, 200, 430, 245, 300)
        person(d, 85, 520, 1.6); basket(d, 140, 570, 1.2)
        text(d, ['RAKAMAN SEBENAR', 'di showroom'], 40, 26)
    elif i in (14, 15):
        fit(ref('nhegr-01-front-lightoff'), im, 130, 320, 285, 340)
        d.rounded_rectangle([20, 440, 230, 520], 24, fill='#6d7f8c')
        person(d, 70, 480, 1.2); person(d, 180, 480, 1.2); person(d, 125, 500, .8, '#a0522d')
        if i == 14: text(d, ['Tak perlu lagi', 'beratur di dobi'], 50, 32)
        else: text(d, ['Masa untuk', 'keluarga'], 50, 36, '#ffd400')
    elif i == 17:
        d.rectangle([0, 0, W, H], fill=RED)
        fit(ref('nhegr-01-front-lightoff'), im, 140, 260, 180, 170)
        text(d, ['JOM DATANG KE', 'LG SUBSCRIBE', 'KIPMALL BANGI'], 330, 34, stroke=RED)
        d.rounded_rectangle([30, 480, 330, 545], 32, fill='#25d366')
        text(d, ['WHATSAPP SEKARANG!'], 500, 24, stroke='#25d366')
        text(d, ['[nombor WhatsApp]'], 565, 20, stroke=RED)
    return im

TIMES = ['0-2.5','2.5-5.5','5.5-8','8-11','11-13.5','13.5-16','16-18','18-22','22-25','25-28.5','28.5-31.5','31.5-35','35-38','38-43','43-50','50-55','55-60']
COLS, GAP, CAP = 6, 14, 34
sheet = Image.new('RGB', (COLS*(W+GAP)+GAP, 3*(H+CAP+GAP)+GAP), 'white')
d = ImageDraw.Draw(sheet)
for n, t in enumerate(TIMES):
    x, y = GAP + (n % COLS)*(W+GAP), GAP + (n//COLS)*(H+CAP+GAP)
    d.text((x, y+4), f'SHOT {n+1}  |  {t}s', font=F(24, 'ui'), fill=INK)
    sheet.paste(shot(n+1), (x, y+CAP))
sheet.save(ROOT / 'out/storyboard-boards.png')
