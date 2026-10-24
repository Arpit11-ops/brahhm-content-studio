"""Bake a Vox-style torn-paper sticker edge into a transparent cut-out.

    .tts/Scripts/python tools/sticker.py <in.png> <out.png> [--edge 14] [--rough 0.45]
        [--color F3EADB] [--seed 7] [--grain 0.06]

The edge is a distance-based border around the alpha, its width modulated by
smooth noise so it reads as hand-torn paper, with a faint fibre grain and a
soft inner shade so it sits on the object instead of floating. Baking this
offline keeps renders WebGL-free (runtime canvas effects multiply per layer
and per motion-blur sample, and Chrome caps WebGL contexts per page).
"""
import argparse

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument('src')
ap.add_argument('dst')
ap.add_argument('--edge', type=float, default=14, help='mean border width, px at source resolution')
ap.add_argument('--rough', type=float, default=0.45, help='0 = clean offset, 1 = very ragged')
ap.add_argument('--color', default='F3EADB')
ap.add_argument('--seed', type=int, default=7)
ap.add_argument('--grain', type=float, default=0.06)
args = ap.parse_args()

im = Image.open(args.src).convert('RGBA')
a = np.asarray(im).astype(np.float32)
alpha = a[:, :, 3] / 255.0
obj = alpha > 0.5
h, w = obj.shape

# distance from the object, in px
dist = ndimage.distance_transform_edt(~obj)

# smooth noise in two octaves -> border width varies along the contour
rng = np.random.default_rng(args.seed)
def octave(cell):
    gh, gw = max(2, h // cell + 2), max(2, w // cell + 2)
    g = Image.fromarray((rng.random((gh, gw)) * 255).astype(np.uint8))
    return np.asarray(g.resize((w, h), Image.BICUBIC)).astype(np.float32) / 255.0
noise = 0.65 * octave(38) + 0.35 * octave(9)
width = args.edge * (1 + args.rough * (noise - 0.5) * 2)

border = (dist > 0) & (dist <= width)
# anti-alias the outer edge of the border
outer_aa = np.clip(width - dist + 1.0, 0, 1)
border_alpha = np.where(dist > 0, outer_aa, 0.0)

col = np.array([int(args.color[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)
paper = np.zeros((h, w, 3), dtype=np.float32) + col
# fibre grain + a soft shade toward the object (paper curling onto it)
grain = (rng.random((h, w)).astype(np.float32) - 0.5) * 255 * args.grain
shade = np.clip(1 - dist / max(args.edge, 1), 0, 1) * 18
paper = np.clip(paper + grain[:, :, None] - shade[:, :, None], 0, 255)

out = np.zeros((h, w, 4), dtype=np.float32)
out[:, :, :3] = paper
out[:, :, 3] = border_alpha * 255
# object over the paper
oa = alpha[:, :, None]
out[:, :, :3] = a[:, :, :3] * oa + out[:, :, :3] * (1 - oa)
out[:, :, 3] = np.maximum(out[:, :, 3], a[:, :, 3])

res = Image.fromarray(out.astype(np.uint8), 'RGBA')
# tiny blur on alpha only, so the torn edge isn't pixel-stepped
r, g, b, al = res.split()
al = al.filter(ImageFilter.GaussianBlur(0.6))
Image.merge('RGBA', (r, g, b, al)).save(args.dst)
print(f'{args.dst}  edge={args.edge} rough={args.rough}')
