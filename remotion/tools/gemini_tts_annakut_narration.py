"""One Sulafat narration for the greendipz Annakut reel (transcript-only director prompt so the
notes are NOT read aloud). Saves vo_gemini/<Voice>.wav; slice it with tools/align_vo.py.

  .tts/Scripts/python -I tools/gemini_tts_annakut_narration.py [Voice]
"""
import base64
import json
import os
import re
import sys
import time
import wave
import urllib.error
import urllib.request
from pathlib import Path

SLUG = 'public/reels/2026-11-10_greendipz_annakut'
lines = json.loads(Path(f'{SLUG}/vo.json').read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
# each line its own sentence so the narrator pauses between them (clean slicing)
transcript = '. '.join(plain(v).rstrip('. ') for v in lines.values()) + '.'

DIRECTOR = """# AUDIO PROFILE: Nisha
A warm, grounded Indian woman in her early thirties from Delhi, voicing a short festive food reel for greendipz, a bold Indian food brand.

## DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi documentary narrator speaks. Warm, confident, a light appetising smile, even and unhurried.
Style: each line is its own small moment, with a clear natural pause after every line so the dishes land one by one.
Pronunciation: "Annakut" is ANN-a-koot. "schezwan" is SHEZ-wan. "kung pao" is kung pow. "paneer" is pa-NEER. "makhani" is ma-KHA-nee. "biryani" is bir-YAH-nee. "manchurian" is man-CHOO-ri-an. "greendipz" is green-dips. "biomart dot in" is bio-mart dot in.
Read the transcript exactly as written, every line through to the last one. Say nothing else, and do not read these notes aloud.

#### TRANSCRIPT
{transcript}"""

key = os.environ['GOOGLE_API_KEY']
model = 'gemini-3.8-flash-tts'
voice = sys.argv[1] if len(sys.argv) > 1 else 'Sulafat'
url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}'
out = Path(f'{SLUG}/vo_gemini')
out.mkdir(parents=True, exist_ok=True)

body = {
    'contents': [{'parts': [{'text': DIRECTOR.format(transcript=transcript)}]}],
    'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}},
}
part = None
for attempt in range(8):
    try:
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
        part = json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']
        break
    except urllib.error.HTTPError as e:
        wait = 20 * (attempt + 1)
        print(f'HTTP {e.code}; retry {attempt + 1}/8 in {wait}s')
        time.sleep(wait)
if part is None:
    raise SystemExit('gemini narration failed after retries')

pcm = base64.b64decode(part['data'])
mime = part.get('mimeType', '')
dst = out / f'{voice}.wav'
if 'wav' in mime:
    dst.write_bytes(pcm)
else:
    m = re.search(r'rate=(\d+)', mime)
    rate = int(m.group(1)) if m else 24000
    with wave.open(str(dst), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)
dur = None
with wave.open(str(dst), 'rb') as w:
    dur = w.getnframes() / w.getframerate()
print(f'saved {dst} ({mime}) {dur:.2f}s\ntranscript: {transcript}')
