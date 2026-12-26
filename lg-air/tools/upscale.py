"""Presenter sheet (assets/sheet.png, 512 px) -> assets/sheet-hd.png, 2048 px, with Real-ESRGAN x4 (ONNX)."""
import sys
import numpy as np
import onnxruntime as ort
from PIL import Image

sess = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider'])
i = sess.get_inputs()[0]
a = np.array(Image.open('assets/sheet.png').convert('RGB'), np.float32).transpose(2, 0, 1)[None] / 255
T = i.shape[2] if isinstance(i.shape[2], int) else 128   # fixed-size models are fed tile by tile
P = 8
pad = np.pad(a, ((0, 0), (0, 0), (P, T), (P, T)), mode='edge')
out = np.zeros((3, a.shape[2] * 4, a.shape[3] * 4), np.float32)
step = T - 2 * P
for y in range(0, a.shape[2], step):
    for x in range(0, a.shape[3], step):
        r = sess.run(None, {i.name: pad[:, :, y:y + T, x:x + T]})[0][0]
        h, w = min(step, a.shape[2] - y) * 4, min(step, a.shape[3] - x) * 4
        out[:, y * 4:y * 4 + h, x * 4:x * 4 + w] = r[:, P * 4:P * 4 + h, P * 4:P * 4 + w]
Image.fromarray((out.clip(0, 1).transpose(1, 2, 0) * 255 + .5).astype(np.uint8)).save('assets/sheet-hd.png')
