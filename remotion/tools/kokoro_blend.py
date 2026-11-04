"""Render a whole VO script with a WEIGHTED blend of Kokoro voices (one stitched audition WAV).

  .tts/Scripts/python -I tools/kokoro_blend.py --script public/reels/<slug>/vo.json --out <file.wav> \
      --mix hf_beta:0.75,hm_psi:0.25 [--lang a] [--speed 1.0] [--gap 0.4]

Kokoro voices are style tensors, so a weighted average borrows delivery/timbre from each.
Keep the dominant voice >= 0.6 if you want its gender and pitch to stay.
"""
import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

ap = argparse.ArgumentParser()
ap.add_argument('--script', required=True, type=Path)
ap.add_argument('--out', required=True, type=Path)
ap.add_argument('--mix', required=True)
ap.add_argument('--lang', default='a')
ap.add_argument('--speed', type=float, default=1.0)
ap.add_argument('--gap', type=float, default=0.4)
args = ap.parse_args()

pipe = KPipeline(lang_code=args.lang, repo_id='hexgrad/Kokoro-82M')
parts = [(n, float(w)) for n, w in (p.split(':') for p in args.mix.split(','))]
total = sum(w for _, w in parts)
voice = sum(pipe.load_voice(n) * (w / total) for n, w in parts)

lines = json.loads(args.script.read_text(encoding='utf-8'))
sr = 24000
chunks = []
for text in lines.values():
    audio = [r.audio.numpy() if isinstance(r.audio, torch.Tensor) else np.asarray(r.audio) for r in pipe(text, voice=voice, speed=args.speed) if r.audio is not None]
    chunks += [np.concatenate(audio), np.zeros(int(sr * args.gap), dtype=np.float32)]
wav = np.concatenate(chunks)
wav = wav / (np.abs(wav).max() + 1e-9) * 0.85
args.out.parent.mkdir(parents=True, exist_ok=True)
sf.write(args.out, wav, sr)
print(f'{args.out.name}: {len(wav) / sr:.1f}s  mix={args.mix}')
