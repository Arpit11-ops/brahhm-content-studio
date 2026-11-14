"""Gemini TTS for the Biomart "Family lights every corner" Lakshmi-puja reel (Nov 7).
Transcript-only prompt so the director's notes are NOT read aloud. Saves one narration WAV;
slice it with tools/align_vo.py.

  .tts/Scripts/python -I tools/gemini_tts_family.py [Voice]
"""
import base64
import json
import os
import re
import sys
import wave
import urllib.request
from pathlib import Path

SLUG = 'public/reels/2026-11-07_biomart_lakshmi-family'
lines = json.loads(Path(f'{SLUG}/vo.json').read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
spoken = ' '.join(plain(v) for v in lines.values())
tts_text = spoken.rstrip(' .') + '.'  # closing full stop stops Gemini dropping the last line

DIRECTOR = """# AUDIO PROFILE: Nisha
A warm, grounded Indian woman in her early thirties from Delhi, voicing a quiet Lakshmi-puja reel for Biomart, a premium organic megastore.

## THE SCENE
A still recording studio on Diwali eve. She is narrating a warm family reel for Biomart — a woman lights the diyas corner by corner while the puja thali comes together in the kitchen from a clean-label shelf: rice, gur, besan, cardamom and cashews, ready before the family gathers.

### DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi documentary narrator speaks. Soft, intimate, unhurried.
Style: warm and settled, like showing a friend the shelf you prepped the night before. Content, not salesy. A gentle, almost smiling calm on the last line.
Pacing: slow and even, a clear natural pause after every line. Let each item land on its own.
Pronunciation: "Lakshmi" is "LUCK-shmee". "bhog" rhymes with "vogue" (bohg). "gur" rhymes with "poor" (goor). "prasad" is "pruh-SAAD". "besan" is "BAY-sun". "laddoos" is "LUH-doos". "puja" is "POO-jah". "biomart dot in" is "BIO-mart dot in". "organic" is said plainly. "corner" is said in a calm, natural Indian-English way, "KOR-nar", with a soft light r — never a hard American r, never rolled, over-stressed, clipped, or drawn out; let it sit evenly in the sentence.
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
