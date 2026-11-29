"""Synthesized thunder + cinematic sub-boom for myth reels (no downloads, no licence).

  .tts/Scripts/python -I tools/sfx_thunder_boom.py <out_dir>
Writes thunder.wav (4.5 s crack + rolling rumble) and boom.wav (2.2 s trailer impact), 48 kHz stereo.
"""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)

def lp(x, f, o=4): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=4): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-9) * peak
def stereo(a, b): return np.stack([a, b], 1)

# Thunder: sharp crack, then a slow rolling rumble with random swells
n = int(4.5 * SR); t = np.arange(n) / SR
crack = bp(rng.standard_normal(n), 900, 6000) * np.exp(-t * 18)
rumble = lp(rng.standard_normal(n), 140, 6)
swell = np.interp(t, np.linspace(0, 4.5, 14), rng.uniform(0.3, 1.0, 14))
env = np.minimum(t / 0.05, 1) * np.exp(-t * 0.75) * swell
rumble = norm(rumble) * env
mid = bp(rng.standard_normal(n), 120, 600) * env * 0.35
th_l = norm(crack) * 0.7 + rumble + mid
th_r = norm(np.roll(crack, 40)) * 0.6 + np.roll(rumble, 220) + np.roll(mid, 90)
sf.write(out / 'thunder.wav', norm(stereo(th_l, th_r), 0.85), SR)

# Boom: pitch-dropping sub sine + noisy transient + long tail
n = int(2.2 * SR); t = np.arange(n) / SR
f = 58 * np.exp(-t * 1.1) + 32
sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
hit = lp(rng.standard_normal(n), 2500) * np.exp(-t * 30) * 0.6
tail = lp(rng.standard_normal(n), 300) * np.exp(-t * 2.2) * 0.25
bm = sub + hit + tail
sf.write(out / 'boom.wav', norm(stereo(bm, np.roll(bm, 60)), 0.9), SR)
print('wrote', out / 'thunder.wav', out / 'boom.wav')
