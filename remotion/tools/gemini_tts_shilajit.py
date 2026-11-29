"""Gemini TTS for the Health Fields Shilajit "Chaar Pehredaar" myth reel (Nov 17). Hinglish VO.

  .tts/Scripts/python -I tools/gemini_tts_shilajit.py <script.json> <out_dir> [voice]

Uses the # AUDIO PROFILE / #### TRANSCRIPT prompt structure so the director notes are NOT read
aloud. One narration take, saved <voice>.wav (24 kHz mono 16-bit; raw PCM is wrapped in a WAV header).
"""
import base64, json, os, sys, wave
import urllib.request
from pathlib import Path

key = os.environ['GOOGLE_API_KEY']
script = Path(sys.argv[1]); out = Path(sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else 'Algenib'
lines = json.loads(script.read_text(encoding='utf-8'))
transcript = '\n'.join(lines.values())

DIRECTOR = f"""# AUDIO PROFILE: Vikram
A deep-voiced Indian male narrator in his forties recording the voiceover for a cinematic, mythic 45-second ad about Himalayan shilajit for Health Fields, a premium Indian wellness brand. The visuals are giant elemental guardians in the snowy Himalayas.

### DIRECTOR'S NOTES
Language: natural Hinglish, the way an Indian film-trailer narrator speaks: Hindi sentences with English words (shilajit, raw, impurities, resin, fulvic acid, trace minerals, Health Fields, Himalayan) said naturally in an Indian accent.
Style: deep, slow, grave and mythic, like the narrator of an epic film trailer telling an ancient legend. Low pitch, rich chest resonance, calm authority. Never shouty, never salesy.
Pacing: slow, with a long dramatic pause at every "…" and a clear pause after every sentence. Let "Shilajit." land on its own. "Pehla", "Doosra", "Teesra", "Aur chautha" each start a new beat after a pause.
The last two lines (the dose and "milega healthfields dot in par") are warmer and plainer, still slow and clear.
Pronunciation: "Shilajit" is shi-LAA-jeet. "Himalayan" is hi-MAA-la-yan. "healthfields dot in" is said slowly as "health fields dot in".
Read the transcript exactly as written, every line through to the last one. Say nothing else, and do not read these notes aloud.

#### TRANSCRIPT
{transcript}"""

url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key={key}'
body = {'contents': [{'parts': [{'text': DIRECTOR}]}],
        'generationConfig': {'responseModalities': ['AUDIO'],
                             'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
part = json.load(urllib.request.urlopen(req, timeout=240))['candidates'][0]['content']['parts'][0]['inlineData']
data = base64.b64decode(part['data']); mime = part.get('mimeType', '')
out.mkdir(parents=True, exist_ok=True)
dst = out / f'{voice}.wav'
if data[:4] == b'RIFF':
    dst.write_bytes(data)
else:  # raw L16 PCM
    rate = int(mime.split('rate=')[1].split(';')[0]) if 'rate=' in mime else 24000
    with wave.open(str(dst), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(data)
print('saved', voice, mime, dst.stat().st_size)
