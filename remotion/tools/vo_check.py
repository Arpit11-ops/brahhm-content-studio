"""Audit a Kokoro voiceover folder for pronunciation and breakage.

    .tts/Scripts/python tools/vo_check.py --script public/reels/<slug>/vo.json --vo public/reels/<slug>/vo

Per line it reports:
  1. the phonemes Kokoro actually used (markup errors are accepted silently, so look)
  2. a Whisper transcription compared word-by-word with the script
  3. tail energy — is the last word clipped by the silence trim?
  4. internal gaps > 280 ms — unnatural breaks inside a line
  5. clipping / sample discontinuities
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ap = argparse.ArgumentParser()
ap.add_argument('--script', required=True, type=Path)
ap.add_argument('--vo', required=True, type=Path)
ap.add_argument('--asr', default='openai/whisper-base.en')
args = ap.parse_args()

lines = json.loads(args.script.read_text(encoding='utf-8'))
items = list(lines.items()) if isinstance(lines, dict) else [(i['key'], i['text']) for i in lines]

from kokoro import KPipeline  # noqa: E402
from transformers import pipeline  # noqa: E402

g2p = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M', model=False)
asr = pipeline('automatic-speech-recognition', model=args.asr, device='cpu')

def plain(t):
    t = re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)  # strip phoneme markup
    return t

def norm(t):
    t = t.lower().replace("'", '')
    t = re.sub(r'[^a-z0-9 ]+', ' ', t)
    nums = {'sixty': '60', 'two': '2', 'four': '4', 'six': '6', 'ten': '10', 'three': '3'}
    return [nums.get(w, w) for w in t.split()]

for key, text in items:
    wav, sr = sf.read(args.vo / f'{key}.wav', dtype='float32')
    if wav.ndim > 1:
        wav = wav.mean(axis=1)
    phon = ' | '.join(r.phonemes for r in g2p(text))
    heard = asr({'raw': resample_poly(wav, 16000, sr).astype(np.float32), 'sampling_rate': 16000})['text'].strip()
    want, got = norm(plain(text)), norm(heard)
    miss = [w for w in want if w not in got]
    extra = [w for w in got if w not in want]

    # envelope in 10 ms frames
    hop = int(0.01 * sr)
    env = np.array([np.sqrt(np.mean(wav[i:i + hop] ** 2)) for i in range(0, len(wav) - hop, hop)])
    peak = env.max() + 1e-9
    db = 20 * np.log10(env / peak + 1e-9)
    voiced = db > -35
    # tail: energy in the final 80 ms relative to peak — high means the trim cut speech
    tail_db = db[-8:].max()
    # internal gaps
    gaps, run, first, last = [], 0, np.argmax(voiced), len(voiced) - np.argmax(voiced[::-1])
    for i in range(first, last):
        if not voiced[i]:
            run += 1
        else:
            if run * 10 > 280:
                gaps.append(((i - run) * 10, run * 10))
            run = 0
    clip = int((np.abs(wav) > 0.99).sum())
    jumps = int((np.abs(np.diff(wav)) > 0.5).sum())

    flags = []
    if miss:
        flags.append(f'ASR-MISSED {miss}')
    if tail_db > -18:
        flags.append(f'TAIL-CUT? last 80ms at {tail_db:.0f} dB of peak')
    if gaps:
        flags.append(f'GAPS {gaps}')
    if clip:
        flags.append(f'CLIPPED {clip} samples')
    if jumps:
        flags.append(f'DISCONTINUITIES {jumps}')
    print(f'\n[{key}] {len(wav)/sr:.2f}s  {"OK" if not flags else "CHECK"}')
    print(f'  script : {plain(text)}')
    print(f'  heard  : {heard}')
    print(f'  phon   : {phon}')
    for fl in flags:
        print(f'  !! {fl}')
    if extra:
        print(f'  (extra heard: {extra})')
