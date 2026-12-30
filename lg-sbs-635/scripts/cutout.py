"""public/img/front.jpg -> public/img/fridge.png: the filmed fridge cut out along its edges, white sticker border. Pixels inside are untouched."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

P = Path(__file__).resolve().parents[1] / 'public/img'
im = Image.open(P / 'front.jpg').convert('RGB')
edge = [(110, 429), (437, 418), (443, 413), (887, 395), (888, 1200), (894, 1871), (474, 1857), (157, 1846), (141, 1200)]
big = Image.new('L', (im.width * 2, im.height * 2))
ImageDraw.Draw(big).polygon([(x * 2, y * 2) for x, y in edge], fill=255)
mask = big.resize(im.size, Image.LANCZOS)
border = mask.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(1))
out = Image.new('RGBA', im.size, (255, 255, 255, 0))
out.putalpha(border)
out.paste(im, (0, 0), mask)
out.crop((90, 375, 914, 1891)).save(P / 'fridge.png')
