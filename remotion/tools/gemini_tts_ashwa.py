"""Gemini TTS for the Health Fields Ashwagandha root-to-powder origin reel (Nov 13). Transcript-only
prompt so the director's notes are NOT read aloud. Saves one narration WAV; slice with tools/align_vo.py.

  .tts/Scripts/python -I tools/gemini_tts_ashwa.py [Voice]
"""
import base64
import json
import os
import re
import sys
import wave
import urllib.request
from pathlib import Path

SLUG = 'public/reels/2026-11-13_healthfields_ashwagandha-origin'
lines = json.loads(Path(f'{SLUG}/vo.json').read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
spoken = ' '.join(plain(v) for v in lines.values())
tts_text = spoken.rstrip(' .') + '.'  # closing full stop stops Gemini dropping the last line

DIRECTOR = """# AUDIO PROFILE: Nisha
A warm, grounded Indian woman in her early thirties from Delhi, voicing a short origin-story reel for Health Fields, a premium organic brand certified since 2003.

## THE SCENE
A still recording studio. She narrates a calm, honest advertisement that follows ashwagandha from a root in the soil to the fine powder in the jar: pulled from the earth, cleaned, dried, and ground, with nothing added.

### DIRECTOR'S NOTES
Accent: a natural, educated INDIAN ENGLISH accent, the way a Delhi or Mumbai documentary narrator speaks. This is essential: clearly Indian English, NOT American and NOT British. Soft Indian intonation, lightly rolled r, dental t and d.
Style: warm, grounded, sincere, a little quiet wonder at where it starts. Never salesy, never loud. Each line is its own small moment, settling to a calm on the last line.
Pacing: slow and even, a clear natural pause after every line. Let each moment land.
Pronunciation: "Ashwagandha" said the Indian way, "ush-wa-GUN-dha". "healthfields dot in" said "HELTH-feelds dot in". "organic" said plainly. "two thousand three" said as the year.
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
    'contents': [{'parts': [{'text': DIRECTOR.format(transcript=tts_text)}]}],
    'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}},
}
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
part = json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']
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
print(f'saved {dst} ({mime}); spoken: {tts_text}')
