"""Gemini TTS for the greendipz Schezwan Dhanteras reel (Nov 6). Transcript-only prompt so the
director's notes are NOT read aloud. Saves one narration WAV; slice it with tools/align_vo.py.

  .tts/Scripts/python -I tools/gemini_tts_schezwan.py [Voice]
"""
import base64
import json
import os
import re
import sys
import wave
import urllib.request
from pathlib import Path

SLUG = 'public/reels/2026-11-06_greendipz_schezwan-dhanteras'
lines = json.loads(Path(f'{SLUG}/vo.json').read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
spoken = ' '.join(plain(v) for v in lines.values())
tts_text = spoken.rstrip(' .') + '.'  # closing full stop stops Gemini dropping the last line

DIRECTOR = """# AUDIO PROFILE: Meera
A warm, relatable Indian woman in her late twenties from Delhi, voicing a friendly Diwali food reel for greendipz.

## THE SCENE
A quiet recording studio. She is narrating a warm, real-kitchen Dhanteras reel for greendipz, a bold Indian sauce brand — a host turning one jar of Schezwan sauce into three party bowls just before guests arrive.

### DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi documentary narrator speaks. Clear and relaxed, never exaggerated.
Style: warm, confident, a little playful and conspiratorial — like letting a friend in on a shortcut. A light smile on the last two lines.
Pacing: brisk but easy, with a short natural pause after every sentence. The first line has a touch of mild panic, then it settles into calm confidence.
Pronunciation: "greendipz" is "green-dips". "Schezwan" is "shez-wan". "biomart dot in" is "bio-mart dot in". "mayo" is "may-oh".
Read the transcript exactly as written, every sentence through to the last one. Say nothing else, and do not read these notes aloud.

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
