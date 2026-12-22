#!/usr/bin/env bash
# Install the Voicebox server (CPU only, Linux). Safe to re-run.
set -euo pipefail
H=${VOICEBOX_HOME:-$HOME/.voicebox-vo}
[ -f "$H/.ready" ] && exit 0
mkdir -p "$H" && cd "$H"
[ -d voicebox ] || git clone --depth 1 https://github.com/jamiepine/voicebox.git
[ -x venv/bin/python ] || uv venv -p 3.12 venv
export VIRTUAL_ENV=$H/venv
cd voicebox
idx=(--index https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match)
# without the +cpu pin uv pulls several GB of CUDA libraries
echo 'torch==2.14.1+cpu' > ../overrides.txt
uv pip install "${idx[@]}" torch==2.14.1+cpu torchaudio torchvision
uv pip install "${idx[@]}" --override ../overrides.txt -r backend/requirements.txt
uv pip install --no-deps -r backend/requirements-nodeps.txt
uv pip install --no-deps git+https://github.com/QwenLM/Qwen3-TTS.git
touch ../.ready
