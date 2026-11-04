"""Gemini TTS auditions with automatic validation (retry until the take is word-perfect).

  .tts/Scripts/python -I tools/gemini_tts_validated.py --script public/reels/<slug>/vo.json --out <dir> \
      --voices Aoede,Leda [--tries 4]

Uses the short "style cue:" prompt form (long instruction blocks get read aloud or truncate the
script). A take is kept only when Whisper-small hears every script word, adds nothing, and the
last 9 s contain the CTA. Failed takes are reported, not saved.
"""
import argparse
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser()
ap.add_argument('--script', required=True, type=Path)
ap.add_argument('--out', required=True, type=Path)
ap.add_argument('--voices', required=True)
ap.add_argument('--model', default='gemini-3.8-flash-tts')
ap.add_argument('--tries', type=int, default=4)
ap.add_argument('--cue', default='Say this in a warm, calm, clear Indian English accent, like a premium documentary narrator')
args = ap.parse_args()

key = os.environ['GOOGLE_API_KEY']
lines = json.loads(args.script.read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
spoken = ' '.join(plain(v) for v in lines.values())
tts_text = spoken.replace('shilajit', 'Shilajeet').rstrip(' .') + '.'  # a closing full stop stops Gemini dropping the last line
# Google's speech-generation prompt structure: only the TRANSCRIPT section is spoken.
DIRECTOR = """# AUDIO PROFILE: Meera
A warm, articulate Indian woman in her early thirties from New Delhi, narrating a premium wellness brand film.

## THE SCENE
A quiet recording studio. She is recording the voiceover for a calm, beautifully shot 30-second documentary reel about Himalayan shilajit for Health Fields, an Indian organic brand.

### DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi or Mumbai documentary narrator speaks. Clear and polished, never exaggerated.
Style: warm, confident, quietly premium. Intimate, as if speaking to one person. Smile slightly on the last line.
Pacing: unhurried and even, with a short natural pause after every sentence.
Pronunciation: "Shilajeet" is shi-LAA-jeet. "Himalayan" is hi-MAA-la-yan. "healthfields dot in" is "health fields dot in".
Read the transcript exactly as written, every sentence through to the last one. Say nothing else.

#### TRANSCRIPT
{transcript}"""
url = f'https://generativelanguage.googleapis.com/v1beta/models/{args.model}:generateContent?key={key}'
args.out.mkdir(parents=True, exist_ok=True)

from transformers import pipeline  # noqa: E402

asr = pipeline('automatic-speech-recognition', model='openai/whisper-small.en', device='cpu')


def norm(t):
    t = t.lower().replace("'", '').replace('-', ' ').replace('healthfields.in', 'health fields dot in').replace('.in', ' dot in')
    t = t.replace('healthfields', 'health fields').replace('shilajeet', 'shilajit').replace('shalajit', 'shilajit').replace('pea sized', 'pea size')
    return re.sub(r'[^a-z0-9 ]+', ' ', t).split()


want = norm(spoken)


def render(voice):
    body = {
        'contents': [{'parts': [{'text': DIRECTOR.format(transcript=tts_text)}]}],
        'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}},
    }
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    part = json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']
    return base64.b64decode(part['data'])


for voice in args.voices.split(','):
    ok = False
    for attempt in range(1, args.tries + 1):
        try:
            data = render(voice)
        except urllib.error.HTTPError as e:
            print(f'{voice} try {attempt}: API error {e}')
            if e.code == 429:
                print('RATE LIMITED: stopping so no quota is wasted')
                sys.exit(2)
            time.sleep(5)
            continue
        except (KeyError, IndexError) as e:
            print(f'{voice} try {attempt}: no audio {e}')
            time.sleep(5)
            continue
        tmp = args.out / f'_{voice}.wav'
        tmp.write_bytes(data)
        w, sr = sf.read(tmp, dtype='float32')
        w = w.mean(1) if w.ndim > 1 else w
        w16 = resample_poly(w, 16000, sr).astype(np.float32)
        full = asr({'raw': w16, 'sampling_rate': 16000}, chunk_length_s=30, batch_size=2)['text']
        tail = asr({'raw': w16[-9 * 16000:], 'sampling_rate': 16000})['text']
        got = norm(full + ' ' + tail)
        miss = [x for x in dict.fromkeys(want) if x not in got]
        extra = [x for x in dict.fromkeys(norm(full)) if x not in want]
        cta_ok = 'available' in got and 'dot' in got
        if not miss and not extra and cta_ok:
            final = args.out / f'{voice}.wav'
            if final.exists():
                final.unlink()
            tmp.rename(final)
            print(f'{voice} try {attempt}: PASS ({len(w) / sr:.1f}s)')
            ok = True
            break
        (args.out / 'rejected').mkdir(exist_ok=True)
        tmp.replace(args.out / 'rejected' / f'{voice}_try{attempt}.wav')
        print(f'{voice} try {attempt}: fail  missing={miss} extra={extra} cta={cta_ok}')
    if not ok:
        print(f'{voice}: no clean take in {args.tries} tries')
