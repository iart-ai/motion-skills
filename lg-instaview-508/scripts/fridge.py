"""public/video/3527.mp4 at 1 s -> public/img/fridge.png: the filmed fridge cut out along its edges, white sticker border. Pixels inside are untouched."""
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

P = Path(__file__).resolve().parents[1] / 'public'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '1', '-i', P / 'video/3527.mp4', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
im = Image.frombytes('RGB', (1080, 1920), raw)
edge = [(205, 405), (572, 419), (580, 419), (933, 430), (915, 1000), (906, 1212), (893, 1839), (232, 1900), (219, 1040)]
big = Image.new('L', (2160, 3840))
ImageDraw.Draw(big).polygon([(x * 2, y * 2) for x, y in edge], fill=255)
mask = big.resize(im.size, Image.LANCZOS)
out = Image.new('RGBA', im.size, (255, 255, 255, 0))
out.putalpha(mask.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(1)))
out.paste(im, (0, 0), mask)
out.crop((184, 384, 954, 1920)).save(P / 'img/fridge.png')
