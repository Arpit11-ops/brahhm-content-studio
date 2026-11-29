"""Gemini TTS for the Pusht "Cold-Pressed, Explained" reel (Nov 24).

  .tts/Scripts/python -I tools/gemini_tts_coldpressed.py <script.json> <out_dir> [voice]

ONE narration take (per-line calls 429), # AUDIO PROFILE / #### TRANSCRIPT structure so the
director notes are not read aloud. Saved as <voice>.wav, then sliced with tools/align_vo.py.
"""
import base64, json, os, re, sys, time
import urllib.error
import urllib.request
from pathlib import Path

key = os.environ['GOOGLE_API_KEY']
script = Path(sys.argv[1]); out = Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else 'Sulafat'
lines = json.loads(script.read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
transcript = ' '.join(plain(v) for v in lines.values()).rstrip(' .') + '.'

DIRECTOR = f"""# AUDIO PROFILE: Meera
A confident, clear Indian woman in her early thirties recording a short, modern voiceover for Pusht, a premium certified-organic food brand. The reel explains what "cold-pressed" actually means versus refined oil. She speaks the way a sharp, trustworthy friend explains something worth knowing — assured and a little myth-busting, never salesy.

### DIRECTOR'S NOTES
Accent: natural, educated urban Indian, speaking Hinglish (Hindi and English mixed) the way young urban Indians actually talk. The Hindi words are easy and unforced.
Tone: confident, clean and direct, with quiet authority. The first line is a real question, slightly raised. The refined line is matter-of-fact, a touch cool. The cold-pressed line is warm and sure. The product line is proud but understated. The closing line is friendly and clear.
Pacing: brisk but unhurried, with a clear, settled pause after each sentence so each one can stand on its own.
Pronunciation: "cold-pressed" is clear and crisp. "solvent" and "bleach" are plain English. "pusht dot in" is said slowly and clearly as "push-t dot in".
Read the transcript exactly as written, every sentence through to the last one. Say nothing else, and do not read these notes aloud.

#### TRANSCRIPT
{transcript}"""

url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key={key}'
body = {'contents': [{'parts': [{'text': DIRECTOR}]}],
        'generationConfig': {'responseModalities': ['AUDIO'],
                             'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
for attempt in range(4):
    try:
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
        part = json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']
        break
    except urllib.error.HTTPError as e:
        print('HTTP', e.code, 'attempt', attempt + 1)
        if e.code != 429 or attempt == 3:
            raise
        time.sleep(30 * (attempt + 1))
out.mkdir(parents=True, exist_ok=True)
raw = base64.b64decode(part['data'])
mime = part.get('mimeType', '')
if 'L16' in mime or 'pcm' in mime:  # raw PCM -> wrap as WAV
    import wave
    rate = int(re.search(r'rate=(\d+)', mime).group(1)) if 'rate=' in mime else 24000
    with wave.open(str(out / f'{voice}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(raw)
else:
    (out / f'{voice}.wav').write_bytes(raw)
print('saved', voice, mime)
