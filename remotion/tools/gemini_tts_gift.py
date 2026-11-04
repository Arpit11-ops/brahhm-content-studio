"""Gemini TTS for the Biomart Diwali gifting reel — transcript-only prompt (so the director's
notes are NOT read aloud), no strict Whisper validation (the script has Hindi words kheer/maida
that whisper-small mishears). Saves one narration WAV; slice it with tools/align_vo.py.

  .tts/Scripts/python -I tools/gemini_tts_gift.py [Voice]
"""
import base64
import json
import os
import re
import sys
import wave
import urllib.request
from pathlib import Path

SLUG = 'public/reels/2026-11-05_biomart_gifting-cart'
lines = json.loads(Path(f'{SLUG}/vo.json').read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
spoken = ' '.join(plain(v) for v in lines.values())
tts_text = spoken.rstrip(' .') + '.'  # closing full stop stops Gemini dropping the last line

DIRECTOR = """# AUDIO PROFILE: Meera
A warm, articulate Indian woman in her early thirties from New Delhi, narrating a premium organic brand's Diwali film.

## THE SCENE
A quiet recording studio. She is recording the voiceover for a warm, beautifully shot Diwali gifting reel for Biomart, an Indian organic marketplace.

### DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi or Mumbai documentary narrator speaks. Clear and polished, never exaggerated.
Style: warm, confident, quietly premium. Intimate, as if speaking to one person. A slight smile on the last line.
Pacing: unhurried and even, with a short natural pause after every sentence.
Pronunciation: "Diwali" is di-WAA-lee. "kheer" is the Indian dessert, keer. "maida" is MY-dah, refined white flour. "biomart dot in" is "bio mart dot in".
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
