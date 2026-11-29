"""Gemini TTS for the Biomart "wedding-season gifting hamper" reel (Nov 20).

  .tts/Scripts/python -I tools/gemini_tts_wedgift.py <script.json> <out_dir> [voice]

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
# Keep the canonical words in vo.json for alignment, but use explicit respellings
# in the spoken transcript so Gemini gives the Hindi words their natural sounds.
transcript = transcript.replace('shaadi', 'shaa-dee').replace('tadka', 'tuhd-kaa')

DIRECTOR = f"""# AUDIO PROFILE: Meera
A warm, composed Indian woman in her mid-thirties, recording the voiceover for a 20-second gifting reel for Biomart, a premium organic marketplace. It is wedding season, and the reel is about sending a clean-label food hamper that a new household will actually use, instead of the usual sweet box. She sounds like a thoughtful friend recommending the better gift.

### DIRECTOR'S NOTES
Accent: natural, educated urban Indian English, soft and unhurried.
Tone: warm, friendly and quietly confident, caring but never salesy or breathy. A little knowing on the opening line, settled and gentle on the product lines.
Pacing: relaxed, with a clear pause after each sentence. Let each item land on its own. The final line is warm, clear and simple.
Pronunciation: say "shaadi" as two clear syllables, "shaa-dee" (never "shoddy" or "shady"). Say "tadka" as "tuhd-kaa" with a soft second syllable (never "tack-ah"). "chai" is chy. "biomart dot in" is said slowly and clearly as "bio-mart dot in".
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
