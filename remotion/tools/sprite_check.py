"""Inspect cut-outs (sprites, packs) on a brand colour so keying problems are visible.

  .tts/Scripts/python -I tools/sprite_check.py public/reels/<folder>/sprites --bg "#BE1A1A" --out <sheet.jpg>
  .tts/Scripts/python -I tools/sprite_check.py public/reels/<folder>/packs --bg "#1A0A00" --out <sheet.jpg>

Accepts a folder of PNGs or a folder of set folders (split_sprites.py layout: <set>/NN.png) and labels
every tile with set/file, so the reel code can name pieces by index. If white food (coconut flesh,
honey highlights, rice) shows the background through it, re-split with split_sprites.py --solid-interior.
"""
import argparse
import os

from PIL import Image, ImageDraw


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('root')
    ap.add_argument('--out', required=True)
    ap.add_argument('--bg', default='#BE1A1A')
    ap.add_argument('--tile', type=int, default=260)
    ap.add_argument('--cols', type=int, default=7)
    a = ap.parse_args()
    tiles = []
    for entry in sorted(os.listdir(a.root)):
        p = os.path.join(a.root, entry)
        if os.path.isdir(p):
            tiles += [(f'{entry}/{f}', os.path.join(p, f)) for f in sorted(os.listdir(p)) if f.endswith('.png')]
        elif entry.endswith('.png'):
            tiles.append((entry, p))
    T = a.tile
    rows = (len(tiles) + a.cols - 1) // a.cols
    sheet = Image.new('RGB', (a.cols * (T + 6) + 6, rows * (T + 26) + 6), a.bg)
    dr = ImageDraw.Draw(sheet)
    for i, (name, p) in enumerate(tiles):
        im = Image.open(p).convert('RGBA')
        im.thumbnail((T, T))
        x, y = 6 + (i % a.cols) * (T + 6), 6 + (i // a.cols) * (T + 26)
        sheet.paste(im, (x + (T - im.width) // 2, y + 22 + (T - im.height) // 2), im)
        dr.text((x + 4, y + 4), name, fill='white')
    sheet.save(a.out, quality=88)
    print(f'{len(tiles)} pieces -> {a.out}')


if __name__ == '__main__':
    main()
