"""Diagram crops from the owner's LG training slides -> assets/slides (not committed: LG material, public repo).
usage: python3 tools/slides.py STERILISE.jpg ENERGY.jpg BENEFIT.png TANKLESS.png"""
import sys
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'slides'
OUT.mkdir(parents=True, exist_ok=True)
# name: (slide number, box in that slide's reference size)
REF = [(1125, 797), (1118, 1280), (1125, 656), (1125, 771)]
BOXES = {'pipe': (0, (214, 362, 425, 581)), 'outlet': (0, (699, 363, 911, 582)), 'heater': (1, (746, 286, 970, 400)),
         'coil': (1, (262, 265, 398, 437)), 'filters': (2, (90, 473, 226, 591)), 'taps': (3, (86, 512, 365, 667))}
for name, (i, box) in BOXES.items():
    im = Image.open(sys.argv[i + 1]).convert('RGB')
    sx, sy = im.width / REF[i][0], im.height / REF[i][1]
    c = im.crop((round(box[0] * sx), round(box[1] * sy), round(box[2] * sx), round(box[3] * sy)))
    c.resize((c.width * 3, c.height * 3), Image.LANCZOS).save(OUT / f'{name}.png')
    print(name, c.size)
