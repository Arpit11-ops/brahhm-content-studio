"""Bake procedural topographic contours, a summit trail, ring contours and parallax
ridgelines into a TypeScript module for a Remotion reel.

Usage (from remotion/):
  .tts/Scripts/python tools/gen_topo.py src/reels/<folder>/topo.ts [--seed 7]

Everything is deterministic (seeded), so the reel renders identically every time.
Output (all coordinates in px):
  MAP    {w, h, levels, paths: [{d, l}]}     tall map for the crane-up (l = level index, 0 = valley)
  TRAIL  {d, pts: [[x,y],...], way: {valley, mid, summit}}  gradient-ascent route + waypoints
  RINGS  {w, h, cx, cy, paths: [{d, l}]}     contour rings around a centre (poster motif)
  RIDGES [{d, y}]                            3 closed ridge silhouettes, 1500 wide (for parallax overscan)
"""
import argparse
import json

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import approximate_polygon, find_contours

ap = argparse.ArgumentParser()
ap.add_argument('out')
ap.add_argument('--seed', type=int, default=7)
args = ap.parse_args()
rng = np.random.default_rng(args.seed)

S = 4  # field resolution: 1 cell = S px


def fbm(h, w, octaves=5, base=40.0, gain=0.5):
    f = np.zeros((h, w))
    amp, sig = 1.0, base
    for _ in range(octaves):
        f += amp * gaussian_filter(rng.standard_normal((h, w)), sig, mode='reflect')
        amp *= gain
        sig /= 2.0
    f -= f.min()
    return f / (f.max() + 1e-9)


def to_d(poly, closed=False):
    pts = ' '.join(f'{x:.1f},{y:.1f}' for x, y in poly)
    return 'M' + pts.replace(' ', ' L', 0).replace(' ', ' L') + (' Z' if closed else '')


def contours(field, levels, tol=0.6, min_len=260):
    out = []
    for li, lev in enumerate(levels):
        for c in find_contours(field, lev):
            if np.sum(np.hypot(*np.diff(c, axis=0).T)) * S < min_len:
                continue
            k = 5
            if len(c) > 2 * k:
                closed = np.allclose(c[0], c[-1])
                pad = np.vstack([c[-k:], c, c[:k]]) if closed else np.vstack([np.repeat(c[:1], k, 0), c, np.repeat(c[-1:], k, 0)])
                c = np.array([pad[i:i + 2 * k + 1].mean(axis=0) for i in range(len(c))])
            c = approximate_polygon(c, tolerance=tol)
            poly = [(p[1] * S, p[0] * S) for p in c]  # (row,col) -> (x,y)
            out.append({'d': to_d(poly), 'l': li})
    return out


# ------------------------------------------------------------------ MAP (crane-up)
MW, MH = 1080, 2600
gh, gw = MH // S, MW // S
yy, xx = np.mgrid[0:gh, 0:gw]
summit = (MW * 0.56 / S, MH * 0.17 / S)            # x, y in cells
side = (MW * 0.22 / S, MH * 0.36 / S)
d0 = np.hypot(xx - summit[0], (yy - summit[1]) * 0.9)
d1 = np.hypot(xx - side[0], yy - side[1])
height = np.exp(-(d0 / (gw * 0.55)) ** 1.6) * 1.0 + np.exp(-(d1 / (gw * 0.32)) ** 2) * 0.35
height += (1 - yy / gh) * 0.25                     # land rises toward the top
height = height / height.max()
height = height * 0.84 + fbm(gh, gw, octaves=3, base=42, gain=0.45) * 0.16
height = gaussian_filter(height, 3.0)
height = (height - height.min()) / (height.max() - height.min())
levels = np.linspace(0.06, 0.97, 30)
MAP = {'w': MW, 'h': MH, 'levels': len(levels), 'paths': contours(height, levels)}

# trail: designed switchback route (Catmull-Rom through hand-placed bends) ending on the summit
bends = np.array([[455, 2480], [300, 2160], [585, 1860], [350, 1540], [690, 1220], [430, 900], [640, 640], [MW * 0.56, MH * 0.17]])
def catmull(P, n=40):
    P = np.vstack([P[0], P, P[-1]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2])
    return np.array(out)
poly = catmull(bends)
wob = np.cumsum(rng.standard_normal(len(poly))) ; wob = gaussian_filter(wob - np.linspace(wob[0], wob[-1], len(wob)), 4) * 0.8
poly[:, 0] += wob
poly = approximate_polygon(poly, tolerance=0.4)
mid_i = int(np.argmin(np.abs(poly[:, 1] - 1540)))
TRAIL = {
    'd': to_d([(float(x), float(y)) for x, y in poly]),
    'pts': [[round(float(x), 1), round(float(y), 1)] for x, y in poly],
    'way': {
        'valley': [round(float(poly[0][0]), 1), round(float(poly[0][1]), 1)],
        'mid': [round(float(poly[mid_i][0]), 1), round(float(poly[mid_i][1]), 1)],
        'summit': [round(float(poly[-1][0]), 1), round(float(poly[-1][1]), 1)],
    },
}

# ------------------------------------------------------------------ RINGS (poster motif)
RW, RH = 1080, 1920
cx, cy = 540, 1150
rh, rw = RH // S, RW // S
yy, xx = np.mgrid[0:rh, 0:rw]
r = np.hypot(xx - cx / S, (yy - cy / S) * 1.35)
ring = 1 - r / r.max()
ring = ring * 0.86 + fbm(rh, rw, base=48, octaves=3, gain=0.45) * 0.14
ring = gaussian_filter(ring, 3.0)
ring = (ring - ring.min()) / (ring.max() - ring.min())
RINGS = {'w': RW, 'h': RH, 'cx': cx, 'cy': cy, 'paths': contours(ring, np.linspace(0.18, 0.93, 20))}

# ------------------------------------------------------------------ RIDGES (parallax silhouettes)
RIDGES = []
for i, (base_y, amp, peaks) in enumerate([
    (860, 330, [(120, 0.55), (470, 1.0), (760, 0.7), (1080, 0.5)]),
    (1090, 250, [(-60, 0.5), (300, 0.8), (640, 0.62), (980, 0.95)]),
    (1360, 170, [(90, 0.7), (520, 0.9), (880, 0.6), (1240, 0.75)]),
]):
    n = 420
    x = np.linspace(-210, 1290, n)
    shape = np.zeros(n)
    for px, h in peaks:
        w = 230 + 60 * rng.random()
        shape = np.maximum(shape, h * np.clip(1 - np.abs(x - px) / w, 0, 1) ** 1.25)
    shape = gaussian_filter(shape, 2.0)
    detail = np.zeros(n)
    a, sg = 1.0, 6.0
    for _ in range(3):
        detail += a * gaussian_filter(rng.standard_normal(n), sg)
        a *= 0.5
        sg /= 2
    detail = detail / (np.abs(detail).max() + 1e-9)
    y = base_y - (shape * (1 + 0.06 * detail) + 0.04 * detail) * amp
    poly = [(float(a_), float(b_)) for a_, b_ in zip(x, y)] + [(1290.0, 2100.0), (-210.0, 2100.0)]
    RIDGES.append({'d': to_d(poly, closed=True), 'y': base_y})

with open(args.out, 'w', encoding='utf-8') as f:
    f.write('// Generated by tools/gen_topo.py (seed %d). Do not edit by hand.\n' % args.seed)
    for name, obj in [('MAP', MAP), ('TRAIL', TRAIL), ('RINGS', RINGS), ('RIDGES', RIDGES)]:
        f.write(f'export const {name} = {json.dumps(obj, separators=(",", ":"))} as const;\n')
print('MAP paths', len(MAP['paths']), '| TRAIL pts', len(TRAIL['pts']), TRAIL['way'], '| RINGS paths', len(RINGS['paths']), '| RIDGES', len(RIDGES))
