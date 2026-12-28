# vlog-flyers

79 s TikTok vlog cut (1080x1920, 30 fps) of a landscape selfie clip: jump cuts, face-tracked
vertical reframe, AI upscale, old burned-in captions removed, new word-highlight captions,
stickers, SFX and music.

`public/` (footage, voice, music, SFX) is not in git: this repo is public.

1. `python3 scripts/prep.py in.mp4 sr.onnx yunet.onnx public/clean.mp4 lama.onnx`
   - `sr.onnx`: `tamnvcc/Real-ESRGAN-General-x4v3_float`
   - `yunet.onnx`: `opencv/face_detection_yunet`; `lama.onnx`: `Carve/LaMa-ONNX` (all Hugging Face)
2. `sh scripts/voice.sh in.mp4 public/voice.wav`
3. Put `public/music.wav` and `public/sfx/{whoosh,pop,cash,ding}.mp3` (HeyGen audio catalog).
4. `npm install && npm run render && npm run master`

Cut list, captions and stickers are in `src/data.ts`.
