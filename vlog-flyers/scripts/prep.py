"""Raw 848x464 selfie clip -> caption-free, face-tracked, upscaled 1080x1920.
needs: pip install numpy opencv-python-headless onnx onnxruntime
usage: python3 prep.py in.mp4 sr.onnx yunet.onnx public/clean.mp4 lama.onnx [--test t1,t2,.. | --range first_frame end_frame]"""
import os, sys, subprocess, numpy as np, cv2, onnx, onnxruntime as ort

src, sr_path, fd_path, out, lama_path = sys.argv[1:6]
test = [int(float(t) * 30) for t in sys.argv[7].split(",")] if "--test" in sys.argv else None
CUTS = [2.533, 15.233, 25.7, 42.533, 52.2, 62.233, 67.733]  # shot changes in the source
BROLL = (62.233, 67.733)                      # flyers going into mailboxes, no face
CW = 261                                      # 464 * 9/16

# the source is variable frame rate (20 fps avg): resample to CFR 30 so frame i == i/30 s
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "fps=30", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
                     capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, 464, 848, 3)
N = len(F)
assert abs(N / 30 - 88.17) < .5, N

def text_mask(i):
    """Old burned-in captions: thin white strokes that hold still for a few frames."""
    y0, y1, x0, x1 = 398, 462, 170, 690
    def white(j):
        b = F[min(max(j, 0), N - 1)][y0:y1, x0:x1]
        hat = cv2.morphologyEx(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), cv2.MORPH_TOPHAT, np.ones((7, 7)))
        return (b.min(2) > 160) & (np.ptp(b, axis=2) < 55) & (hat > 40)
    held = (white(i) & white(i + 3) & white(i + 6)) | (white(i) & white(i - 3) & white(i - 6))
    m = np.zeros((464, 848), np.uint8)
    t = i / 30
    if t > 2.4 and not BROLL[0] <= t < BROLL[1] and held.sum() > 60:
        line = cv2.morphologyEx(held.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((9, 31)))   # whole words, not strokes
        m[y0:y1, x0:x1] = cv2.dilate(line, np.ones((15, 11)))
    return m

fd = cv2.FaceDetectorYN.create(fd_path, "", (848, 464), 0.6)
cx = np.full(N, np.nan)
for i, f in enumerate(F):
    faces = fd.detect(f)[1]
    if faces is not None:
        b = max(faces, key=lambda v: v[2] * v[3])
        cx[i] = b[0] + b[2] / 2
edges = [0] + [round(t * 30) for t in CUTS] + [N]
for a, b in zip(edges, edges[1:]):            # smooth per shot so the crop never glides over a cut
    s = cx[a:b]; ok = ~np.isnan(s)
    s = np.interp(np.arange(b - a), np.flatnonzero(ok), s[ok]) if ok.any() else np.full(b - a, 424.)
    k = np.exp(-.5 * (np.arange(-36, 37) / 12) ** 2)
    cx[a:b] = np.convolve(np.pad(s, 36, "edge"), k / k.sum(), "valid")
a, b = round(BROLL[0] * 30), round(BROLL[1] * 30)
cx[a:b] = np.linspace(430, 640, b - a)        # pan to the slot the flyers go into

so = ort.SessionOptions()
so.intra_op_num_threads = int(os.environ.get("THREADS", 0))   # set when running chunks in parallel
m = onnx.load(sr_path)                        # published with a fixed 128x128 input: make H/W dynamic
for t in (m.graph.input[0], m.graph.output[0]):
    d = t.type.tensor_type.shape.dim
    d[2].dim_param, d[3].dim_param = t.name + "h", t.name + "w"
del m.graph.value_info[:]
sr = ort.InferenceSession(m.SerializeToString(), so)
lama = ort.InferenceSession(lama_path, so)

def inpaint(f, m, x):
    """LaMa on a 512x512 window around the crop (frame padded to 512 tall)."""
    wx = int(np.clip(x + CW // 2 - 256, 0, 848 - 512))
    win = cv2.copyMakeBorder(f[:, wx:wx + 512], 0, 48, 0, 0, cv2.BORDER_REFLECT)
    mw = np.pad(m[:, wx:wx + 512], ((0, 48), (0, 0)))
    y = lama.run(None, {"image": win[:, :, ::-1].transpose(2, 0, 1)[None].astype(np.float32) / 255,
                        "mask": (mw[None, None] > 0).astype(np.float32)})[0][0]
    y = y.transpose(1, 2, 0).clip(0, 255).astype(np.uint8)[:464, :, ::-1]
    f = f.copy()
    np.copyto(f[:, wx:wx + 512], y, where=m[:, wx:wx + 512, None] > 0)
    return f

last = [None, None]

def render(i):
    f = F[i]; m = text_mask(i)
    x = int(np.clip(cx[i] - CW / 2, 0, 848 - CW))
    key = np.dstack([f[:, x:x + CW], m[:, x:x + CW]])
    if last[0] is not None and np.array_equal(key, last[0]):   # duplicated frame: reuse
        return last[1]
    if m[:, x:x + CW].any():
        f = inpaint(f, m, x)
    crop = f[:, x:x + CW]
    y = sr.run(None, {"image": crop[:, :, ::-1].transpose(2, 0, 1)[None].astype(np.float32) / 255})[0][0]
    y = (y.transpose(1, 2, 0).clip(0, 1)[:, :, ::-1] * 255).astype(np.float32)
    y = cv2.resize(y, (1080, 1920), interpolation=cv2.INTER_LANCZOS4)
    base = cv2.resize(crop, (1080, 1920), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    y = .8 * y + .2 * base                    # keep some real texture, avoid plastic skin
    y += .35 * (y - cv2.GaussianBlur(y, (0, 0), 1.6))
    last[:] = key, y.clip(0, 255).astype(np.uint8)
    return last[1]

if test:
    cv2.imwrite(out, np.hstack([cv2.resize(render(i), (360, 640)) for i in test]))
    sys.exit()
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", "30",
                      "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-g", "15", "-pix_fmt", "yuv420p", out],
                     stdin=subprocess.PIPE)
a, b = map(int, sys.argv[7:9]) if "--range" in sys.argv else (0, N)
for i in range(a, min(b, N)):
    p.stdin.write(render(i).tobytes())
    if (i - a) % 50 == 0:
        print(i, "/", b, flush=True)
p.stdin.close()
assert p.wait() == 0
