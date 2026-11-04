"""Gemini TTS voice auditions (Google Generative Language API, GOOGLE_API_KEY).

  .tts/Scripts/python tools/gemini_tts.py --script public/reels/<slug>/vo.json --out <dir> \
      --voices Kore,Aoede,Sulafat [--model gemini-3.8-flash-tts] [--direction "..."]

Renders the whole script as ONE narration per voice (best prosody), saves <voice>.wav (24 kHz mono).
Phoneme markup like [shilajit](/.../) is stripped to the plain word; pronunciation is steered in the
direction prompt instead. No word timings: get them from Whisper once a voice is chosen.
"""
import argparse
import base64
import json
import os
import re
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('--script', required=True, type=Path)
ap.add_argument('--out', required=True, type=Path)
ap.add_argument('--voices', required=True)
ap.add_argument('--model', default='gemini-3.8-flash-tts')
ap.add_argument('--direction', default=(
    'Read this as the voiceover for a premium Indian wellness brand reel. Speak in a warm, clear, confident '
    'Indian English accent, like a calm documentary narrator from Delhi or Mumbai. Even, unhurried pace with a '
    'short natural pause between sentences. Pronounce "Shilajit" as shi-LAA-jeet (Hindi शिलाजीत) and '
    '"Himalayan" as hi-MAA-la-yan. Say "healthfields.in" as "health fields dot in". Do not add any words.'))
args = ap.parse_args()

key = os.environ['GOOGLE_API_KEY']
lines = json.loads(args.script.read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
text = ' '.join(plain(v).replace('health fields dot in', 'healthfields.in') for v in lines.values())
args.out.mkdir(parents=True, exist_ok=True)
url = f'https://generativelanguage.googleapis.com/v1beta/models/{args.model}:generateContent?key={key}'

for voice in args.voices.split(','):
    body = {
        'contents': [{'parts': [{'text': f'{args.direction}\n\n{text}'}]}],
        'generationConfig': {
            'responseModalities': ['AUDIO'],
            'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}},
        },
    }
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
            r = json.load(urllib.request.urlopen(req, timeout=180))
            part = r['candidates'][0]['content']['parts'][0]['inlineData']
            pcm = base64.b64decode(part['data'])
            mime = part.get('mimeType', '')
            if 'wav' in mime or 'mpeg' in mime or 'mp3' in mime:
                ext = 'wav' if 'wav' in mime else 'mp3'
                (args.out / f'{voice}.{ext}').write_bytes(pcm)
                print(f'{voice}: saved {ext} ({mime})')
                break
            m = re.search(r'rate=(\d+)', mime)
            rate = int(m.group(1)) if m else 24000
            with wave.open(str(args.out / f'{voice}.wav'), 'wb') as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(rate)
                w.writeframes(pcm)
            print(f'{voice}: {len(pcm) / 2 / rate:.2f}s')
            break
        except urllib.error.HTTPError as e:
            print(voice, 'HTTP', e.code, e.read().decode()[:200])
            time.sleep(4)
        except (KeyError, IndexError) as e:
            print(voice, 'no audio in response', e)
            time.sleep(4)
