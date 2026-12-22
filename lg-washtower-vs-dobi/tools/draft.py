"""Draft cut, 1080x1920 30 fps: product shots and type in place, placeholders where people go.

Needs: sh refs/fetch.sh, and optionally audio/vo.mp3 (one take, the six lines separated by pauses).
Without it the draft has music and captions only, timed by line length.
python3 tools/draft.py            -> out/draft.mp4
python3 tools/draft.py --stills   -> out/draft-stills.png (middle frame of every shot)
"""
import re
import subprocess
import sys
from functools import lru_cache

from PIL import Image, ImageDraw, ImageFilter

from boards import F, INK, RED, ROOT, TIMES, ref

W, H, FPS, DUR = 1080, 1920, 30, 60.0
FADE = 0.25
YELLOW = '#ffd400'
SPANS = [tuple(map(float, t.split('-'))) for t in TIMES]
VO_AT = [0.5, 8.5, 18.0, 25.5, 38.5, 50.5]
CAPTIONS = [  # per VO line, split into caption-sized chunks
    ['Setiap minggu kena angkut baju,', 'pergi dobi,', 'lepas tu kena tunggu lagi?'],
    ['Belum kira masa perjalanan,', 'kos dobi dan masa menunggu.'],
    ['Sekarang, bawa pengalaman', 'dobi ke rumah.', 'Ini LG WashTower.'],
    ['Basuh sampai 25KG.', 'Kering sampai 20KG.', 'Dua dalam satu menara,', 'panel kawalan di tengah.'],
    ['Tak perlu lagi beratur di dobi.', 'Masa yang ada boleh', 'diluangkan bersama keluarga.'],
    ['Stop beratur di dobi!', 'Datang ke LG Subscribe', 'KIPMall Bangi,', 'atau WhatsApp sekarang.'],
]
PEOPLE = {  # shot number -> what has to be filmed or generated
    1: 'Dobi sesak, semua mesin jalan,\norang beratur',
    2: 'Pelanggan masuk bawa\ndua bakul berat',
    3: 'Muka penat, barisan\nkabur di belakang',
    4: 'Duduk menunggu,\ntengok telefon',
    5: 'Jam berpusing,\norang lalu-lalang (time-lapse)',
    6: 'Barisan bakul penuh',
    13: 'Masukkan baju, tutup pintu,\ntekan mula (unit showroom)',
    14: 'Keluarga berehat,\nWashTower di belakang',
    15: 'Ibu bapa dan anak\nketawa bersama',
}


def words(d, text, y, size, fill='white', stroke=INK):
    for line in text.split('\n'):
        s = size
        while d.textlength(line, font=F(s)) > W - 140:
            s -= 2
        d.text((W / 2, y), line, font=F(s), fill=fill, anchor='ma', stroke_width=7, stroke_fill=stroke)
        y += s * 1.18


def gradient(top, bottom):
    g = Image.new('RGB', (1, 2))
    g.putpixel((0, 0), top)
    g.putpixel((0, 1), bottom)
    return g.resize((W, H), Image.BILINEAR)


ROOM = gradient((245, 241, 234), (214, 204, 190))
ImageDraw.Draw(ROOM).rectangle([0, 1500, W, H], fill=(177, 148, 116))


@lru_cache(None)
def photo(name):
    return ref(name)


def product(name, height, bottom=1520, cx=W / 2, bg=None):
    """Official photo placed on the room, never reshaped: uniform scale only."""
    im = photo(name)
    w = int(im.width * height / im.height)
    out = (bg or ROOM).copy()
    x, y = int(cx - w / 2), int(bottom - height)
    shadow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shadow).ellipse([x - 60, bottom - 30, x + w + 60, bottom + 40], fill=110)
    out.paste((60, 48, 36), mask=shadow.filter(ImageFilter.GaussianBlur(18)))
    out.paste(im.resize((w, int(height)), Image.BICUBIC), (x, y))
    return out


def view(name, cx, cy, width):
    """Macro move: a 9:16 window on a studio-white card holding the whole official photo."""
    card = studio(name)
    h = width * H / W
    return card.resize((W, H), Image.BICUBIC, box=(cx - width / 2, cy - h / 2, cx + width / 2, cy + h / 2))


@lru_cache(None)
def studio(name):
    im = photo(name)
    k = 1000 / im.width
    card = Image.new('RGB', (1400, 2489), 'white')
    card.paste(im.resize((1000, int(im.height * k)), Image.LANCZOS), (200, int(1244 - im.height * k / 2)))
    return card


@lru_cache(None)
def placeholder(n):
    dobi = n <= 6
    im = gradient((92, 104, 112), (52, 58, 66)) if dobi else gradient((196, 176, 152), (128, 108, 90))
    d = ImageDraw.Draw(im)
    for y in (540, 1320):  # dashed rules: clearly not final footage
        for x in range(60, 1000, 50):
            d.line([(x, y), (x + 24, y)], fill='white', width=4)
    words(d, f'[ RAKAMAN / AI · SHOT {n} ]', 700, 46, YELLOW)
    words(d, PEOPLE[n], 820, 54)
    if n in (14, 15):
        small = photo('nhegr-01-front-lightoff')
        im.paste(small.resize((int(small.width * 330 / small.height), 330), Image.LANCZOS), (870, 950))
    return im


def shot(n, p):
    """Frame of shot n at progress p (0..1)."""
    e = p * p * (3 - 2 * p)
    if n in PEOPLE:
        z = 1 + 0.05 * e
        im = placeholder(n).resize((W, H), Image.BILINEAR, box=(W * (1 - 1 / z) / 2, H * (1 - 1 / z) / 2,
                                                               W * (1 + 1 / z) / 2, H * (1 + 1 / z) / 2))
        d = ImageDraw.Draw(im)
        if n == 1:
            words(d, 'MASIH NAK BERATUR DI DOBI,', 170, 66)
            words(d, 'SEDANGKAN BOLEH\nBASUH DI RUMAH?', 260, 76, YELLOW)
        if n == 6:
            for i, t in enumerate(['PERJALANAN', 'KOS DOBI', 'MENUNGGU']):
                if p > i * 0.25:
                    words(d, t, 150 + i * 90, 70, YELLOW)
        return im
    if n == 7:  # drum ring closes, opens onto the product
        if p < 0.55:
            im = Image.new('RGB', (W, H), INK)
            d = ImageDraw.Draw(im)
            r = 260 + 900 * (p / 0.55) ** 3
            d.ellipse([540 - r, 900 - r, 540 + r, 900 + r], outline='#c9cfd4', width=60)
            d.arc([640 - r, 1000 - r, 440 + r, 800 + r], p * 1400, p * 1400 + 250, fill='#6f93b8', width=44)
            return im
        im = shot(8, 0)
        mask = Image.new('L', (W, H), 0)
        r = 1300 * (p - 0.55) / 0.45
        ImageDraw.Draw(mask).ellipse([540 - r, 900 - r, 540 + r, 900 + r], fill=255)
        return Image.composite(im, Image.new('RGB', (W, H), INK), mask)
    if n == 8:  # rise from the base to the whole tower
        k = min(1, e * 1.5)
        return product('nhegr-01-front-lightoff', 1900 - 620 * k, bottom=1500 + 40 * (1 - k))
    if n == 9:
        im = view('nhegr-11-panelon', 700, 1244, 595 - 45 * e)
        words(ImageDraw.Draw(im), 'LG WASHTOWER\n25KG / 20KG', 1180, 76, stroke=INK)
        return im
    if n in (10, 11):
        cy = 1600 + 40 * e if n == 10 else 830 - 40 * e
        im = view('nhegr-03-frontopen', 680, cy, 900 - 40 * e)
        words(ImageDraw.Draw(im), 'BASUH 25KG' if n == 10 else 'KERING 20KG', 150, 130, YELLOW)
        return im
    if n == 12:
        im = view('nhegr-11-panelon', 510 + 390 * e, 1244, 595)
        words(ImageDraw.Draw(im), 'SATU MENARA,\nKAWALAN DI TENGAH', 240, 80, YELLOW)
        return im
    if n == 16:
        im = product('nhegr-01-front-lightoff', 960 + 40 * e, bottom=1600)
        d = ImageDraw.Draw(im)
        words(d, 'STOP BERATUR\nDI DOBI!', 150, 112, YELLOW)
        words(d, 'BAWA PENGALAMAN DOBI\nKE RUMAH ANDA.', 420, 52)
        words(d, 'LG WASHTOWER 25KG / 20KG', 1625, 56)
        return im
    im = Image.new('RGB', (W, H), RED)
    d = ImageDraw.Draw(im)
    tile = photo('nhegr-01-front-lightoff')
    d.rounded_rectangle([370, 150, 710, 870], 40, fill='white')
    im.paste(tile.resize((int(tile.width * 660 / tile.height), 660), Image.LANCZOS),
             (540 - int(tile.width * 330 / tile.height), 180))
    words(d, 'JOM DATANG KE\nLG SUBSCRIBE\nKIPMALL BANGI', 940, 92, stroke=RED)
    d.rounded_rectangle([120, 1320, 960, 1470], 75, fill='#1faa52')
    words(d, 'WHATSAPP SEKARANG!', 1362, 60, stroke='#1faa52')
    words(d, '[ nombor WhatsApp ]', 1520, 52, stroke=RED)
    return im


def vo_segments():
    """Cut the single take at its five longest silences: one (start, end) per line."""
    src = str(ROOT / 'audio/vo.mp3')
    log = subprocess.run(['ffmpeg', '-i', src, '-af', 'silencedetect=noise=-38dB:d=0.25', '-f', 'null', '-'],
                         capture_output=True, text=True, check=True).stderr
    total = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                           '-of', 'csv=p=0', src]))
    starts = [float(x) for x in re.findall(r'silence_start: ([-\d.]+)', log)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    inner = [(a, b) for a, b in zip(starts, ends) if a > 0.3 and b < total - 0.3]
    cuts = sorted(sorted(inner, key=lambda s: s[0] - s[1])[:len(VO_AT) - 1])
    assert len(cuts) == len(VO_AT) - 1, f'expected 5 pauses, found {len(cuts)}'
    edges = [0.0] + [t for a, b in cuts for t in (a + 0.08, b - 0.08)] + [total]
    return list(zip(edges[::2], edges[1::2]))


def schedule(segs):
    """(speed, spoken length) per line, sped up only as far as needed to fit its slot."""
    out = []
    for i, (a, b) in enumerate(segs):
        slot = (VO_AT[i + 1] if i + 1 < len(VO_AT) else DUR) - VO_AT[i] - 0.2
        speed = max(1.0, (b - a) / slot)
        assert speed <= 1.2, f'VO line {i + 1} is {b - a:.1f}s for a {slot:.1f}s slot'
        out.append((speed, (b - a) / speed))
    return out


def frame(t, timing):
    n = next((i for i, (a, b) in enumerate(SPANS) if t < b), len(SPANS) - 1)
    a, b = SPANS[n]
    im = shot(n + 1, (t - a) / (b - a))
    if n and t - a < FADE and n + 1 not in (2, 7, 8):
        im = Image.blend(shot(n, 1.0), im, (t - a) / FADE)
    d = ImageDraw.Draw(im)
    for line, at, (_, length) in zip(CAPTIONS, VO_AT, timing):
        if at <= t < at + length and n + 1 != 17:
            total, acc = sum(map(len, line)), 0
            for chunk in line:  # time share by character count
                acc += len(chunk)
                if t - at < length * acc / total:
                    words(d, chunk, 1770 if n + 1 == 16 else 1400, 54)
                    break
    d.text((W - 30, 40), 'DRAF · bukan untuk disiarkan', font=F(28, 'ui'), fill='white', anchor='ra',
           stroke_width=3, stroke_fill=INK)
    return im


def main():
    out = ROOT / 'out'
    out.mkdir(exist_ok=True)
    vo = ROOT / 'audio/vo.mp3'
    segs = vo_segments() if vo.exists() else []
    # no recording yet: about 14 characters a second
    timing = schedule(segs) if segs else [(1.0, len(' '.join(line)) / 14) for line in CAPTIONS]
    for (a, b), (speed, length), at in zip(segs, timing, VO_AT):
        print(f'VO {at:5.1f}s  take {a:5.2f}-{b:5.2f}  x{speed:.2f}  {length:.2f}s')
    if '--stills' in sys.argv:
        sheet = Image.new('RGB', (6 * 370 + 10, 3 * 650 + 10), 'white')
        for i, (a, b) in enumerate(SPANS):
            sheet.paste(frame(a + (b - a) * 0.7, timing).resize((360, 640)), (10 + i % 6 * 370, 10 + i // 6 * 650))
        sheet.save(out / 'draft-stills.png')
        return
    subprocess.run([sys.executable, str(ROOT.parent / 'lg-aircond-tips/audio/music.py'), str(out / 'music.wav')],
                   check=True)
    filters = [f'[1:a]volume={0.22 if segs else 0.6}[m]']
    for i, ((a, b), (speed, _), at) in enumerate(zip(segs, timing, VO_AT)):
        ms = int(at * 1000)
        filters.append(f'[2:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={speed:.3f},adelay={ms}:all=1[v{i}]')
    filters.append('[m]' + ''.join(f'[v{i}]' for i in range(len(segs))) +
                   (f'amix=inputs={len(segs) + 1}:duration=first:normalize=0,' if segs else '') +
                   f'loudnorm=I=-14:TP=-1.5[a]')
    enc = subprocess.Popen(
        ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
         '-i', '-', '-i', str(out / 'music.wav'), *(['-i', str(vo)] if segs else []), '-filter_complex',
         ';'.join(filters), '-map', '0:v', '-map', '[a]', '-t', str(DUR), '-c:v', 'libx264', '-crf', '20',
         '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
         str(out / 'draft.mp4')], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        enc.stdin.write(frame(i / FPS, timing).tobytes())
    enc.stdin.close()
    assert enc.wait() == 0, 'ffmpeg failed'


if __name__ == '__main__':
    main()
