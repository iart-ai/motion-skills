#!/usr/bin/env python3
"""Voice-over in the sample voice:  vo.py "teks" -o vo.mp3"""
import argparse, hashlib, json, os, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
HOME = Path(os.environ.get("VOICEBOX_HOME", Path.home() / ".voicebox-vo"))
API = "http://127.0.0.1:17493"


def api(path, body=None):
    req = urllib.request.Request(API + path, json.dumps(body).encode() if body else None,
                                 {"content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def up():
    try:
        return bool(api("/health"))
    except OSError:
        return False


def start_server():
    if up():  # the Voicebox desktop app serves the same API
        return
    if not (HOME / ".ready").exists():
        sys.exit(f"open the Voicebox app, or install the server: bash {HERE}/setup.sh")
    with open(HOME / "server.log", "ab") as log:
        subprocess.Popen([HOME / "venv/bin/uvicorn", "backend.main:app", "--host", "127.0.0.1",
                          "--port", "17493"], cwd=HOME / "voicebox", stdout=log, stderr=log,
                         start_new_session=True)
    for _ in range(90):
        time.sleep(2)
        if up():
            return
    sys.exit(f"server did not start, see {HOME / 'server.log'}")


def profile(sample, lang):
    # named by content hash, so replacing the sample makes a new voice
    name = "VO-" + hashlib.sha1(sample.read_bytes()).hexdigest()[:8]
    found = [p for p in json.loads(api("/profiles")) if p["name"] == name]
    p = found[0] if found else json.loads(api("/profiles", {"name": name, "language": lang}))
    if not json.loads(api(f"/profiles/{p['id']}/samples")):
        subprocess.run(["curl", "-sSf", "-o", os.devnull, "-F", f"file=@{sample}",
                        "--form-string", "reference_text=" + sample.with_suffix(".txt").read_text(encoding="utf-8").strip(),
                        f"{API}/profiles/{p['id']}/samples"], check=True)
    return p["id"]


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("text")
    ap.add_argument("-o", "--out", default="vo.mp3")
    ap.add_argument("--lang", default="ms")
    ap.add_argument("--seed", type=int, help="change for a different take")
    a = ap.parse_args()
    sample = next((f for f in sorted(HERE.glob("sample.*")) if f.suffix != ".txt"), None)
    if not sample or not sample.with_suffix(".txt").exists():
        sys.exit(f"put the voice recording at {HERE}/sample.mp3 and its transcript at {HERE}/sample.txt")
    start_server()
    gid = json.loads(api("/generate", {"profile_id": profile(sample, a.lang), "text": a.text,
                                       "language": a.lang, "engine": "chatterbox", "seed": a.seed}))["id"]
    deadline = time.time() + 3600  # first run downloads the model; CPU generation is slow
    while time.time() < deadline:
        with urllib.request.urlopen(f"{API}/generate/{gid}/status", timeout=600) as r:
            status = json.loads(r.readline().decode().removeprefix("data: "))
        if status["status"] == "completed":
            break
        if status["status"] == "failed":
            sys.exit(f"generation failed: {status.get('error')}")
        time.sleep(3)
    else:
        sys.exit("timed out")
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp, "vo.wav")
        wav.write_bytes(api(f"/audio/{gid}"))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), a.out], check=True)
    print(a.out)


if __name__ == "__main__":
    main()
