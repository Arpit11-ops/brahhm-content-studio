"""Key out the flat studio-grey background of the Codex plate renders.

rembg (u2net) treats the white/black plates as background and keeps only the food,
so the background is keyed directly instead. Two modes, because the contact shadow
behaves differently against each plate:

  black  The black plate is ~320 (summed |RGB|) from the grey; the shadow is within ~200.
         A plain flood fill at tolerance 200 drops background + shadow and keeps the plate.

  white  A shaded white rim drifts towards the grey, so a wide tolerance eats it. Instead,
         remove pixels that are neutral and NO LIGHTER than the background (that is the
         background and its shadow), flooded in from the border. Shaded ceramic stays
         lighter than the grey, so the rim survives.

The edge is then shrunk a couple of pixels and feathered, and the result is trimmed.
"""
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

MAGIC = (255, 0, 255)


def border_seeds(w, h):
    return [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]


def bg_luma(rgb):
    w, h = rgb.size
    corner = rgb.crop((0, 0, 40, 40)).convert("L")
    return ImageStat.Stat(corner).median[0]


def mask_black(rgb):
    w, h = rgb.size
    filled = rgb.copy()
    for xy in border_seeds(w, h):
        if filled.getpixel(xy) != MAGIC:
            ImageDraw.floodfill(filled, xy, MAGIC, thresh=200)
    diff = ImageChops.difference(filled, Image.new("RGB", (w, h), MAGIC)).convert("L")
    return diff.point(lambda v: 0 if v == 0 else 255)


def mask_white(rgb):
    w, h = rgb.size
    limit = bg_luma(rgb) + 10
    hsv = rgb.convert("HSV")
    sat = hsv.getchannel("S")
    luma = rgb.convert("L")
    dark = luma.point(lambda v: 255 if v <= limit else 0)
    neutral = sat.point(lambda v: 255 if v < 40 else 0)
    candidate = ImageChops.multiply(dark, neutral)  # 255 where background-or-shadow-like
    for xy in border_seeds(w, h):
        if candidate.getpixel(xy) == 255:
            ImageDraw.floodfill(candidate, xy, 128, thresh=0)
    return candidate.point(lambda v: 0 if v == 128 else 255)


def key(src, dst, mode):
    rgb = Image.open(src).convert("RGB")
    alpha = mask_black(rgb) if mode == "black" else mask_white(rgb)
    alpha = alpha.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    out = out.crop(alpha.getbbox())
    out.save(dst)
    print(f"{mode:5} {src.rsplit('/', 1)[-1]} -> {out.size}")


args = sys.argv[1:]
for i in range(0, len(args), 3):
    key(args[i], args[i + 1], args[i + 2])
