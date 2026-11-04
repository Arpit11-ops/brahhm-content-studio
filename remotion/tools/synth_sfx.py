"""Synthesise simple reel SFX (no downloads, no licence questions).

  whoosh  noise swept through a rising-then-falling band, panned right -> left
          (matches a stripe wipe travelling right to left)
  pop     short pitched blip with a fast pitch drop, for stickers and logo pops

Usage:  .tts/Scripts/python tools/synth_sfx.py <out_dir>
Writes whoosh.wav and pop.wav (48 kHz, 16-bit stereo).
"""
import os
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def one_pole_lowpass(x, cutoff):
    """Time-varying one-pole low-pass; cutoff is an array in Hz."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def whoosh(dur=0.5):
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    sweep = 400 + 5200 * np.sin(np.pi * t) ** 2  # band rises then falls
    low = one_pole_lowpass(noise, sweep)
    band = low - one_pole_lowpass(low, sweep * 0.25)
    env = np.sin(np.pi * t) ** 2.2
    mono = band * env
    pan = t  # 0 = right, 1 = left
    left = mono * np.sqrt(pan)
    right = mono * np.sqrt(1 - pan)
    return np.stack([left, right], axis=1)


def pop(dur=0.14):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = 320 + 780 * np.exp(-t * 38)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = (1 - np.exp(-t * 900)) * np.exp(-t * 34)
    mono = np.sin(phase) * env
    return np.stack([mono, mono], axis=1)


def write(path, stereo, peak_db=-3.0):
    stereo = stereo / (np.abs(stereo).max() + 1e-9) * 10 ** (peak_db / 20)
    data = (stereo * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print(f"{path}  {len(stereo) / SR:.2f}s")


out = sys.argv[1]
os.makedirs(out, exist_ok=True)
write(os.path.join(out, "whoosh.wav"), whoosh())
write(os.path.join(out, "pop.wav"), pop())
