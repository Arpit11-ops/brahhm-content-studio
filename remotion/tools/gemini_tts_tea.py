"""Gemini TTS for the Health Fields Diwali tea-range reel (Nov 8). Transcript-only prompt so the
director's notes are NOT read aloud. Saves one narration WAV; slice it with tools/align_vo.py.

  .tts/Scripts/python -I tools/gemini_tts_tea.py [Voice]
"""
import base64
import json
import os
import re
import sys
import wave
import urllib.request
from pathlib import Path

SLUG = 'public/reels/2026-11-08_healthfields_diwali-tea-range'
lines = json.loads(Path(f'{SLUG}/vo.json').read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
spoken = ' '.join(plain(v) for v in lines.values())
tts_text = spoken.rstrip(' .') + '.'  # closing full stop stops Gemini dropping the last line

DIRECTOR = """# AUDIO PROFILE: Nisha
A warm, grounded Indian woman in her early thirties from Delhi, voicing a short Diwali reel for Health Fields, a premium organic brand certified since 2003.

## THE SCENE
A still recording studio on Diwali. She narrates a gentle advertisement that follows one Diwali day through its hours, and the right cup of Health Fields herbal tea for each moment: the first morning cup, a quiet minute, welcoming guests, after the sweets, and the slow end of the night.

### DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi documentary narrator speaks. Warm, intimate, unhurried, with a soft smile underneath.
Style: warm and settled, a touch of gentle brightness because it is an advertisement, but never salesy or loud. Each line is its own small moment. A content, almost smiling calm on the last line.
Pacing: slow and even, a clear natural pause after every line. Let each moment land on its own.
Pronunciation: "Diwali" is "dee-WAA-lee". "healthfields dot in" is "HELTH-feelds dot in". "organic" is said plainly. "two thousand three" said as the year.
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
