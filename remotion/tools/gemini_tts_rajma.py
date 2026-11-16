"""Gemini TTS for the Pusht rajma cook-along reel (Nov 16).

  .tts/Scripts/python -I tools/gemini_tts_rajma.py <script.json> <out_dir> [voice]

Uses the # AUDIO PROFILE / #### TRANSCRIPT prompt structure so the director notes are NOT read
aloud (only the TRANSCRIPT section is spoken). One narration take, saved <voice>.wav.
"""
import base64, json, os, re, sys
import urllib.request
from pathlib import Path

key = os.environ['GOOGLE_API_KEY']
script = Path(sys.argv[1]); out = Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else 'Sulafat'
lines = json.loads(script.read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
transcript = ' '.join(plain(v) for v in lines.values()).rstrip(' .') + '.'

DIRECTOR = f"""# AUDIO PROFILE: Meera
A warm, affectionate Indian woman in her early thirties, recording the voiceover for a homely, beautifully shot 30-second food reel about Sunday rajma chawal for Pusht Organic, an Indian organic brand.

### DIRECTOR'S NOTES
Accent: natural, educated Indian English, the way a Delhi or Mumbai narrator speaks. Warm, intimate and a little nostalgic, as if speaking to one person in their kitchen. Never a hard sell.
Pacing: unhurried and even, with a short natural pause after every sentence. Smile slightly on the last line.
Pronunciation: "rajma" is RAAJ-ma. "ghee" is ghee. "Pusht" is pusht, rhyming with pushed. "pusht dot in" is said slowly and clearly as "pusht dot in".
Read the transcript exactly as written, every sentence through to the last one. Say nothing else, and do not read these notes aloud.

#### TRANSCRIPT
{transcript}"""

url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key={key}'
body = {'contents': [{'parts': [{'text': DIRECTOR}]}],
        'generationConfig': {'responseModalities': ['AUDIO'],
                             'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
part = json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']
out.mkdir(parents=True, exist_ok=True)
(out / f'{voice}.wav').write_bytes(base64.b64decode(part['data']))
print('saved', voice, part.get('mimeType'))
