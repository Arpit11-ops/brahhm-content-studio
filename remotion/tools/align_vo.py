"""Turn ONE narration WAV (e.g. a Gemini TTS take) into per-line VO files + word timings,
in exactly the format tools/voiceover.py produces, so a Remotion reel can swap engines.

  .tts/Scripts/python -I tools/align_vo.py --script public/reels/<slug>/vo.json \
      --audio <narration.wav> --out public/reels/<slug>/vo --ts src/reels/<slug>/vo-timings.ts

How: Whisper (small.en) word timestamps → walk the script word by word (fuzzy match) → each
line's span is its first word's start to its last word's end → cut at the midpoint of the gap
to the next line (padded) → loudness-normalise each line to -16 LUFS-ish RMS → timings relative
to each cut. Fails loudly if a script word can't be found.
"""
import argparse
import difflib
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser()
ap.add_argument('--script', required=True, type=Path)
ap.add_argument('--audio', required=True, type=Path)
ap.add_argument('--out', required=True, type=Path)
ap.add_argument('--ts', type=Path)
ap.add_argument('--pad', type=float, default=0.08, help='seconds kept before first / after last word')
ap.add_argument('--max-pause', type=float, default=0.0, help='shorten any internal silence longer than this (s); 0 = off')
args = ap.parse_args()

lines = json.loads(args.script.read_text(encoding='utf-8'))
plain = lambda t: re.sub(r'\[([^\]]+)\]\(/[^)]*/\)', r'\1', t)
ALIAS = {'doll': 'dal', 'dahl': 'dal', 'daal': 'dal', 'dol': 'dal',
         'shilajeet': 'shilajit', 'shalajit': 'shilajit', 'chilajit': 'shilajit', 'shilaji': 'shilajit',
         'meh': 'maida', 'mehda': 'maida', 'myda': 'maida', 'mida': 'maida', 'maidaa': 'maida',
         'keer': 'kheer', 'kir': 'kheer', 'kheera': 'kheer',
         # Lakshmi-puja pantry reel (Nov 7 Biomart): Hindi puja words Whisper small.en mangles
         'good': 'gur', 'goor': 'gur', 'gir': 'gur', 'ger': 'gur', 'guru': 'gur',
         'bog': 'bhog', 'bohg': 'bhog', 'vogue': 'bhog', 'bhoj': 'bhog', 'bogue': 'bhog', 'boke': 'bhog',
         'prashad': 'prasad', 'prasaad': 'prasad', 'prasada': 'prasad', 'pursad': 'prasad',
         'basin': 'besan', 'bason': 'besan', 'baisan': 'besan', 'bessan': 'besan', 'baysun': 'besan',
         'ladoos': 'laddoos', 'ladus': 'laddoos', 'laddus': 'laddoos', 'ladders': 'laddoos', 'ladoo': 'laddoos',
         'tali': 'thali', 'thaali': 'thali', 'tally': 'thali', 'thalia': 'thali', 'tharli': 'thali',
         'booja': 'puja', 'pooja': 'puja', 'buja': 'puja', 'poojah': 'puja', 'boojah': 'puja', 'poo': 'puja',
         'laxmi': 'lakshmi', 'lakhsmi': 'lakshmi', 'lakshmi': 'lakshmi',
         # greendipz Annakut reel (Nov 10): festive-food words Whisper small.en mangles / splits
         'annakut': 'annakut', 'anakut': 'annakut', 'annaku': 'annakut', 'annacut': 'annakut', 'anakoot': 'annakut', 'annakoot': 'annakut', 'anna': 'annakut',
         'schezwan': 'schezwan', 'shezwan': 'schezwan', 'sheswan': 'schezwan', 'shesawan': 'schezwan', 'shehzwan': 'schezwan', 'session': 'schezwan', 'shezuan': 'schezwan',
         'manchurian': 'manchurian', 'manchurian': 'manchurian', 'mancunian': 'manchurian', 'mancharian': 'manchurian',
         'kung': 'kung', 'pao': 'pao', 'pow': 'pao', 'pau': 'pao', 'pou': 'pao', 'bao': 'pao',
         'kungpao': 'kungpao', 'kangpao': 'kungpao', 'kongpao': 'kungpao', 'kungpow': 'kungpao', 'kampao': 'kungpao',
         'chilli': 'chilli', 'chili': 'chilli', 'chilly': 'chilli', 'chile': 'chilli',
         'paneer': 'paneer', 'panir': 'paneer', 'panier': 'paneer', 'pioneer': 'paneer', 'paner': 'paneer',
         'makhani': 'makhani', 'makani': 'makhani', 'mukhani': 'makhani', 'mokani': 'makhani', 'mohani': 'makhani', 'makhni': 'makhani',
         'biryani': 'biryani', 'briyani': 'biryani', 'biriyani': 'biryani', 'biriani': 'biryani', 'biranni': 'biryani',
         'greendipz': 'greendipz', 'greendips': 'greendipz', 'grindipz': 'greendipz', 'grindips': 'greendipz', 'green': 'greendipz', 'greandipz': 'greendipz',
         'biomart': 'biomart', 'biomar': 'biomart', 'bio': 'biomart', 'biomarkt': 'biomart',
         # Pusht rajma cook-along reel (Nov 16): Hindi food words Whisper small.en mangles
         'raja': 'rajma', 'rajman': 'rajma', 'ragma': 'rajma', 'rajima': 'rajma', 'rajmah': 'rajma', 'rajm': 'rajma', 'rogma': 'rajma', 'rudjma': 'rajma', 'rajma': 'rajma', 'rajmaa': 'rajma',
         'pusht': 'pusht', 'pushed': 'pusht', 'push': 'pusht', 'posht': 'pusht', 'pushet': 'pusht', 'pusth': 'pusht', 'pursht': 'pusht', 'poosht': 'pusht', 'pushd': 'pusht',
         # Biomart wedding-gift hamper reel (Nov 20): shaadi/tadka/chai Whisper small.en mangles
         'shoddy': 'shaadi', 'shady': 'shaadi', 'sadi': 'shaadi', 'saadi': 'shaadi', 'shaadi': 'shaadi', 'shadi': 'shaadi', 'shaddi': 'shaadi', 'shoddi': 'shaadi',
         'tadka': 'tadka', 'tarka': 'tadka', 'tudka': 'tadka', 'tatka': 'tadka', 'thadka': 'tadka', 'tadca': 'tadka', 'tadga': 'tadka', 'tadka,': 'tadka',
         'chai': 'chai', 'chy': 'chai', 'tie': 'chai', 'chye': 'chai', 'chaai': 'chai', 'chi': 'chai',
         # Caveman Bakkit Jeera chai reel (Nov 28): "four thirty" heard as digits, jeera mangled
         '30': 'thirty', '430': 'four', 'jira': 'jeera', 'zira': 'jeera', 'zeera': 'jeera', 'jera': 'jeera', 'gira': 'jeera',
         'jeerah': 'jeera', 'jiraa': 'jeera', 'gyra': 'jeera', 'jeara': 'jeera', 'jerra': 'jeera', 'cavemen': 'caveman',
         '7': 'seven', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six'}


def toks(t):
    t = t.lower().replace("'", '').replace('-', ' ').replace('.in', ' dot in').replace('healthfields', 'health fields')
    return [ALIAS.get(w, w) for w in re.sub(r'[^a-z0-9 ]+', ' ', t).split()]


script = {k: plain(v).split() for k, v in lines.items()}  # display words per line

w, sr = sf.read(args.audio, dtype='float32')
w = w.mean(1) if w.ndim > 1 else w
if args.max_pause > 0:
    # tighten dead air: every silent run (< -40 dB of peak) longer than max_pause keeps only max_pause
    hop0 = int(0.01 * sr)
    e0 = np.array([np.sqrt(np.mean(w[i:i + hop0] ** 2)) for i in range(0, len(w) - hop0, hop0)])
    quiet = e0 < e0.max() * 10 ** (-40 / 20)
    keep = np.ones(len(w), dtype=bool)
    i, removed = 0, 0.0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            run = (j - i) * 0.01
            if run > args.max_pause:
                cut = run - args.max_pause
                a0 = int((i * 0.01 + args.max_pause / 2) * sr)
                keep[a0:a0 + int(cut * sr)] = False
                removed += cut
            i = j
        else:
            i += 1
    w = w[keep]
    print(f'pauses tightened: removed {removed:.2f}s of dead air (now {len(w) / sr:.2f}s)')
w16 = resample_poly(w, 16000, sr).astype(np.float32)

from transformers import pipeline  # noqa: E402

asr = pipeline('automatic-speech-recognition', model='openai/whisper-small.en', device='cpu')
res = asr({'raw': w16, 'sampling_rate': 16000}, return_timestamps='word', chunk_length_s=30, stride_length_s=5, batch_size=2)
heard = []
for c in res['chunks']:
    a, b = c['timestamp']
    for t in toks(c['text']):
        heard.append({'t': t, 's': a, 'e': b if b is not None else a + 0.3})

# walk the script, matching each script token to the next heard token (fuzzy, small look-ahead)
hi = 0
line_words = {}
for k, disp in script.items():
    out = []
    for d in disp:
        target = toks(d)
        if not target:
            continue
        tgt = target[0]
        best, best_j = 0.0, None
        for j in range(hi, min(hi + 6, len(heard))):
            r = difflib.SequenceMatcher(None, tgt, heard[j]['t']).ratio()
            if r > best:
                best, best_j = r, j
        if best_j is None or best < 0.6:
            sys.exit(f'ALIGN FAIL: line "{k}" word "{d}" not found near heard[{hi}:{hi + 6}] = {[h["t"] for h in heard[hi:hi + 6]]}')
        h = heard[best_j]
        hi = best_j + 1 + max(0, len(target) - 1)  # "healthfields.in" → several tokens
        out.append({'text': re.sub(r'[.,]+$', '', d), 's': h['s'], 'e': h['e']})
    line_words[k] = out

keys = list(script)
# Cut every boundary at the QUIETEST 40 ms of the pause between two lines, found in the audio itself
# (Whisper word starts run late; trusting them clips first syllables).
hop = int(0.01 * sr)
env = np.array([np.sqrt(np.mean(w[i:i + 4 * hop] ** 2)) for i in range(0, len(w) - 4 * hop, hop)])


def quietest(t0, t1):
    """Middle of the longest truly silent run (< -40 dB of peak) in [t0, t1]; falls back to the minimum.
    A soft 'H' is breathy and nearly as quiet as silence, so the plain minimum can land inside it."""
    i0, i1 = max(0, int(t0 / 0.01)), min(len(env) - 1, int(t1 / 0.01))
    if i1 <= i0:
        return (t0 + t1) / 2
    seg = env[i0:i1]
    quiet = seg < env.max() * 10 ** (-40 / 20)
    best, run, best_mid = 0, 0, None
    for j, q in enumerate(quiet):
        run = run + 1 if q else 0
        if run > best:
            best, best_mid = run, j - run // 2
    if best_mid is not None and best >= 4:
        return (i0 + best_mid) * 0.01 + 0.02
    print(f'WARNING: no clean pause near {t0:.2f}-{t1:.2f}s; the speaker ran two lines together, so this cut may clip a sound')
    return (i0 + int(np.argmin(seg))) * 0.01 + 0.02


bounds = []
for i in range(len(keys) - 1):
    end_i = line_words[keys[i]][-1]['e']
    start_n = line_words[keys[i + 1]][0]['s']
    lo, hi = min(end_i, start_n) - 0.25, max(end_i, start_n) + 0.1
    bounds.append(quietest(lo, hi))
first = max(0.0, quietest(max(0.0, line_words[keys[0]][0]['s'] - 0.6), line_words[keys[0]][0]['s'] + 0.05) - 0.05)
last = min(len(w) / sr, line_words[keys[-1]][-1]['e'] + 0.45)
edges = [first] + bounds + [last]
cuts = list(zip(edges[:-1], edges[1:]))

args.out.mkdir(parents=True, exist_ok=True)
data = {}
for (s, e), k in zip(cuts, keys):
    seg = w[int(s * sr):int(e * sr)].copy()
    fade = int(0.012 * sr)
    seg[:fade] *= np.linspace(0, 1, fade)
    seg[-fade:] *= np.linspace(1, 0, fade)
    rms = np.sqrt(np.mean(seg ** 2)) + 1e-9
    seg = np.clip(seg * (10 ** (-18 / 20) / rms), -0.95, 0.95)
    sf.write(args.out / f'{k}.wav', seg, sr)
    words = [{'text': x['text'], 'start': round(max(0.0, x['s'] - s), 3), 'end': round(max(0.0, x['e'] - s), 3)} for x in line_words[k]]
    data[k] = {'duration': round((e - s), 3), 'words': words}
    print(f'{k}: {e - s:.3f}s, {len(words)} words')

(args.out / 'timings.json').write_text(json.dumps({'voice': f'aligned:{args.audio.name}', 'lines': data}, indent=2), encoding='utf-8')
if args.ts:
    args.ts.write_text(f'// Generated by tools/align_vo.py from {args.audio.name}. Do not edit by hand.\nexport const VO = {json.dumps(data, indent=2)} as const;\n', encoding='utf-8')
    print('wrote', args.ts)
