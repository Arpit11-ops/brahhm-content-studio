"""GPU transcription with word timings (faster-whisper on the RTX 4050).

Usage (from remotion/):
  .tts/Scripts/python tools/transcribe.py <audio-or-video> [--model small] [--out words.json] [--cpu]

Writes {"language", "segments": [{start, end, text, words: [{word, start, end}]}]}.
Brand words Whisper mishears (e.g. "pusht.in" -> "pushed.in") still need the
ALIAS fixes in align_vo.py; this tool reports what was heard, unaltered.
"""
from __future__ import annotations

import argparse
import json
import os
import site
import sys
import time


def _add_cuda_dlls() -> None:
    # ctranslate2 on Windows loads cuBLAS/cuDNN from the pip nvidia-* wheels only
    # when their bin folders are on the DLL search path.
    for sp in site.getsitepackages():
        for sub in (("nvidia", "cublas", "bin"), ("nvidia", "cudnn", "bin")):
            p = os.path.join(sp, *sub)
            if os.path.isdir(p):
                os.add_dll_directory(p)
                os.environ["PATH"] = p + os.pathsep + os.environ["PATH"]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("media")
    ap.add_argument("--model", default="small", help="tiny | base | small | medium | large-v3")
    ap.add_argument("--out", help="write JSON here (default: print summary only)")
    ap.add_argument("--cpu", action="store_true", help="force CPU int8")
    ap.add_argument("--lang", default=None, help="force a language code, e.g. en or hi")
    a = ap.parse_args()

    if not a.cpu:
        _add_cuda_dlls()
    from faster_whisper import WhisperModel

    device, ctype = ("cpu", "int8") if a.cpu else ("cuda", "float16")
    t0 = time.time()
    model = WhisperModel(a.model, device=device, compute_type=ctype)
    segs, info = model.transcribe(a.media, word_timestamps=True, language=a.lang)
    out = {
        "language": info.language,
        "segments": [
            {
                "start": round(s.start, 3),
                "end": round(s.end, 3),
                "text": s.text.strip(),
                "words": [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for w in (s.words or [])],
            }
            for s in segs
        ],
    }
    n_words = sum(len(s["words"]) for s in out["segments"])
    print(f"{device} {a.model} lang={out['language']} segments={len(out['segments'])} words={n_words} in {time.time() - t0:.1f}s")
    for s in out["segments"]:
        print(f"  [{s['start']:6.2f}-{s['end']:6.2f}] {s['text']}")
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=2)
        print(f"wrote {a.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
