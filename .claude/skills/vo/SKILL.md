---
name: vo
description: Use whenever a video or anything else needs a voice-over (VO, suara latar, narration, TTS). Generates it locally with Voicebox in the user's sample voice.
---

# VO

Always use this for voice-overs in this repo unless the user names another voice or tool.

1. On the user's computer, open the Voicebox app and skip this step (needs Python, curl, ffmpeg).
   In a cloud container, once: `bash tools/vo/setup.sh` (several minutes, about 2 GB).
2. `tools/vo/sample.mp3` and `tools/vo/sample.txt` (exact transcript) must exist. They are not in git
   (public repo). If missing, ask the user to upload the recording again.
3. One run per scene or sentence: `python3 tools/vo/vo.py "Teks skrip." -o path/to/scene1.mp3`
   - Default language is Malay; `--lang en` for English. `--seed N` for another take.
4. Send the audio to the user to approve before mixing it into a video. You cannot hear it.
- Error "Cannot copy out of meta tensor": run `pkill -f 'uvicorn backend.main:app'` and retry (seen after /transcribe was used).
