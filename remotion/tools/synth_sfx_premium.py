"""Premium synthesized SFX palette for Remotion reels (no downloads, no licence).

Built for the HF Shilajit Vox reel (2026-10-31) but generic: every sound is made
from sines and filtered noise, so there is nothing to license.

Usage:  .tts/Scripts/python tools/synth_sfx_premium.py <out_dir> [name ...]
Writes 48 kHz 16-bit stereo WAVs. Each file's transient peak is reported so the
reel can place a sound by its PEAK (not its file start), per the high-end-minimal
method from the awesome-opus5-5-videos list.
"""
import os
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(11)


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def band(x, lo, hi, order=4):
    sos = butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return sosfilt(sos, x)


def lp(x, f, order=4):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=4):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def sweep_lp(x, cutoff):
    """Time-varying one-pole low-pass (cutoff array in Hz)."""
    a = np.exp(-2 * np.pi * np.clip(cutoff, 20, SR / 2.2) / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def st(mono, pan=0.5, width=0.0):
    """Mono -> stereo with equal-power pan (0 = left, 1 = right) and a tiny Haas width."""
    left = mono * np.sqrt(1 - pan)
    right = mono * np.sqrt(pan)
    if width > 0:
        d = int(SR * width)
        right = np.concatenate([np.zeros(d), right[:-d]]) if d else right
    return np.stack([left, right], axis=1)


def adsr(n, a=0.005, d=0.3, curve=4.0):
    t = np.arange(n) / SR
    att = np.clip(t / max(a, 1e-4), 0, 1)
    dec = np.exp(-np.maximum(t - a, 0) * curve / max(d, 1e-4))
    return att * dec


# ------------------------------------------------------------------ sounds
def thud():
    t = t_axis(0.7)
    f = 48 + 70 * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(t), 0.002, 0.45, 5)
    click = lp(rng.standard_normal(len(t)), 900) * adsr(len(t), 0.0005, 0.03, 6) * 0.6
    grit = band(rng.standard_normal(len(t)), 1500, 5000) * adsr(len(t), 0.001, 0.12, 5) * 0.12
    return st(body + click + grit, 0.5, 0.004)


def dust():
    t = t_axis(1.0)
    n = hp(rng.standard_normal(len(t)), 3500) * adsr(len(t), 0.02, 0.7, 4)
    return st(n * 0.5, 0.45, 0.012)


def glint():
    t = t_axis(0.9)
    out = np.zeros_like(t)
    for f, amp, ph in [(2637, 1.0, 0), (3951, 0.7, 1.3), (5274, 0.45, 2.1), (7040, 0.25, 0.4)]:
        vib = 1 + 0.004 * np.sin(2 * np.pi * 7 * t + ph)
        out += amp * np.sin(2 * np.pi * f * vib * t + ph)
    env = adsr(len(t), 0.03, 0.6, 3.2)
    shimmer = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)
    mono = out * env * shimmer * 0.35
    return np.stack([mono, np.roll(mono, int(SR * 0.009))], axis=1)


def drip():
    t = t_axis(0.22)
    f = 520 + 1100 * (1 - np.exp(-t * 60))
    mono = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(t), 0.001, 0.09, 4)
    return st(mono, 0.55)


def air(dur=7.0):
    t = t_axis(dur)
    n = rng.standard_normal(len(t))
    lfo = 700 + 500 * np.sin(2 * np.pi * 0.21 * t) + 250 * np.sin(2 * np.pi * 0.53 * t + 1)
    w = sweep_lp(n, lfo) - sweep_lp(n, lfo * 0.3)
    env = np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 1.5)
    left = w * env
    right = np.roll(w, int(SR * 0.37)) * env
    return np.stack([left, right], axis=1) * 0.6


def tick():
    t = t_axis(0.08)
    mono = np.sin(2 * np.pi * 1850 * t) * adsr(len(t), 0.0005, 0.025, 6)
    mono += band(rng.standard_normal(len(t)), 2500, 7000) * adsr(len(t), 0.0003, 0.008, 6) * 0.5
    return st(mono, 0.5)


def whoosh_up(dur=1.0):
    t = t_axis(dur)
    x = t / dur
    n = rng.standard_normal(len(t))
    cut = 300 + 6500 * x ** 1.6
    b = sweep_lp(n, cut) - sweep_lp(n, cut * 0.22)
    env = np.sin(np.pi * np.clip(x * 1.05, 0, 1)) ** 1.6
    return st(b * env, 0.5, 0.01)


def whoosh(dur=0.55, l2r=True):
    t = t_axis(dur)
    x = t / dur
    n = rng.standard_normal(len(t))
    cut = 400 + 5200 * np.sin(np.pi * x) ** 2
    b = sweep_lp(n, cut) - sweep_lp(n, cut * 0.25)
    mono = b * np.sin(np.pi * x) ** 2.2
    pan = x if l2r else 1 - x
    return np.stack([mono * np.sqrt(1 - pan), mono * np.sqrt(pan)], axis=1)


def slide():
    t = t_axis(0.4)
    n = band(rng.standard_normal(len(t)), 1800, 6500)
    env = np.sin(np.pi * np.clip(t / 0.4, 0, 1)) ** 1.5
    grain = 0.75 + 0.25 * rng.random(len(t))
    return st(n * env * grain * 0.6, 0.35, 0.006)


def lens():
    t = t_axis(0.5)
    f = 140 * np.exp(-t * 6) + 60
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(t), 0.01, 0.3, 4) * 0.7
    a = whoosh(0.5)[:, 0] * 0.6
    return st(body + a, 0.5, 0.01)


def crackle(dur=0.7):
    n = int(SR * dur)
    out = np.zeros(n)
    for _ in range(46):
        i = rng.integers(0, n - 400)
        out[i:i + 400] += rng.standard_normal(400) * np.exp(-np.arange(400) / 45) * rng.uniform(0.2, 1)
    out = hp(out, 1200) * np.linspace(1, 0.3, n)
    return st(out * 0.5, 0.5, 0.003)


def zip_mesh():
    t = t_axis(0.5)
    x = t / 0.5
    rate = 30 + 120 * x
    gate = (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0.3).astype(float)
    n = band(rng.standard_normal(len(t)), 2000, 8000) * gate
    env = np.sin(np.pi * x) ** 1.2
    return st(n * env * 0.7, 0.5, 0.005)


def patter(dur=1.6):
    n = int(SR * dur)
    out = np.zeros(n)
    for k in range(90):
        p = (k / 90) ** 0.6
        i = int(p * (n - 600))
        L = 300
        out[i:i + L] += band(rng.standard_normal(L), 2500, 9000) * np.exp(-np.arange(L) / 40) * rng.uniform(0.2, 1)
    out *= np.linspace(1, 0.15, n)
    return np.stack([out, np.roll(out, int(SR * 0.02))], axis=1) * 0.6


def pour(dur=1.8):
    t = t_axis(dur)
    n = lp(rng.standard_normal(len(t)), 1400)
    bubbles = 0.6 + 0.4 * np.sin(2 * np.pi * (6 + 4 * np.sin(2 * np.pi * 0.7 * t)) * t)
    env = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.6)
    low = np.sin(2 * np.pi * 90 * t) * 0.15 * env
    return st(n * bubbles * env + low, 0.5, 0.01)


def clink():
    t = t_axis(1.4)
    out = np.zeros_like(t)
    for f, amp, d in [(2410, 1.0, 0.9), (3920, 0.7, 0.7), (5610, 0.5, 0.5), (7330, 0.3, 0.35)]:
        out += amp * np.sin(2 * np.pi * f * t) * adsr(len(t), 0.0008, d, 4)
    return np.stack([out, np.roll(out, int(SR * 0.006))], axis=1) * 0.4


def press():
    t = t_axis(0.4)
    f = 70 + 60 * np.exp(-t * 25)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(t), 0.002, 0.22, 5)
    paper = band(rng.standard_normal(len(t)), 800, 4000) * adsr(len(t), 0.001, 0.05, 5) * 0.35
    return st(body + paper, 0.5)


def scrape():
    t = t_axis(0.55)
    n = band(rng.standard_normal(len(t)), 1200, 5200)
    jitter = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 23 * t + rng.random() * 3))
    env = np.sin(np.pi * np.clip(t / 0.55, 0, 1))
    return st(n * jitter * env * 0.55, 0.6, 0.004)


def plip():
    t = t_axis(0.45)
    f = 900 * np.exp(-t * 14) + 250
    drop = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(t), 0.001, 0.12, 4)
    bub = np.sin(2 * np.pi * 1300 * t) * adsr(len(t), 0.06, 0.08, 5) * 0.3
    return st(drop + bub, 0.5, 0.008)


def swirl(dur=1.3):
    t = t_axis(dur)
    x = t / dur
    n = rng.standard_normal(len(t))
    cut = 500 + 3800 * np.sin(np.pi * x) ** 2
    b = sweep_lp(n, cut) - sweep_lp(n, cut * 0.3)
    env = np.sin(np.pi * x) ** 1.8
    pan = 0.5 + 0.45 * np.sin(2 * np.pi * 1.6 * x)
    mono = b * env
    return np.stack([mono * np.sqrt(1 - pan), mono * np.sqrt(pan)], axis=1)


def riser(dur=1.6):
    t = t_axis(dur)
    x = t / dur
    f = 180 + 520 * x ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    n = rng.standard_normal(len(t))
    nb = sweep_lp(n, 300 + 7000 * x ** 2) * 0.5
    env = x ** 1.8 * np.minimum(1, (dur - t) / 0.05)
    return st((tone + nb) * env, 0.5, 0.012)


def chime():
    t = t_axis(2.8)
    out = np.zeros_like(t)
    for f, amp, d in [(523.25, 1.0, 2.2), (783.99, 0.6, 1.8), (1046.5, 0.35, 1.3), (1567.98, 0.18, 0.9), (2093, 0.08, 0.6)]:
        out += amp * np.sin(2 * np.pi * f * t) * adsr(len(t), 0.004, d, 3.5)
    return np.stack([out, np.roll(out, int(SR * 0.011))], axis=1) * 0.45


BANK = {
    'thud': thud, 'dust': dust, 'glint': glint, 'drip': drip, 'air': air, 'tick': tick,
    'whoosh_up': whoosh_up, 'whoosh': whoosh, 'slide': slide, 'lens': lens, 'crackle': crackle,
    'zip': zip_mesh, 'patter': patter, 'pour': pour, 'clink': clink, 'press': press,
    'scrape': scrape, 'plip': plip, 'swirl': swirl, 'riser': riser, 'chime': chime,
}


def write(path, stereo, peak_db=-3.0):
    stereo = stereo / (np.abs(stereo).max() + 1e-9) * 10 ** (peak_db / 20)
    data = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    env = np.abs(stereo).max(axis=1)
    peak = int(np.argmax(env))
    return len(stereo) / SR, peak / SR


if __name__ == '__main__':
    out = sys.argv[1]
    names = sys.argv[2:] or list(BANK)
    os.makedirs(out, exist_ok=True)
    lines = []
    for k in names:
        dur, pk = write(os.path.join(out, f'{k}.wav'), BANK[k]())
        lines.append(f'  {k}: {{dur: {dur:.3f}, peak: {pk:.3f}}},')
        print(f'{k:10s} {dur:5.2f}s  peak @ {pk:.3f}s')
    with open(os.path.join(out, 'peaks.ts.txt'), 'w') as f:
        f.write('export const SFX = {\n' + '\n'.join(lines) + '\n} as const;\n')
