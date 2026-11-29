"""Contact sheet for verifying a render (or any folder of frames) by eye.

  .tts/Scripts/python -I tools/contact_sheet.py out/<reel>.mp4 --every 1.2 --out <sheet.jpg>
  .tts/Scripts/python -I tools/contact_sheet.py out/<reel>.mp4 --times 0.2,1.9,4.4,9.3 --out <sheet.jpg>
  .tts/Scripts/python -I tools/contact_sheet.py <folder-of-pngs> --out <sheet.jpg>

Pulls frames with ffmpeg (no drawtext — it crashes on this machine), labels each tile with its
timestamp/filename and tiles 5 across. Then Read the sheet: check the hook frame, every pack beat
(label sharp, full pack visible), text inside the IG safe zones, and the end-frame CTA.
"""
import argparse
import glob
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw


def duration(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return float(r.stdout.strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('--out', required=True)
    ap.add_argument('--every', type=float, help='seconds between frames (video input)')
    ap.add_argument('--times', help='comma-separated seconds (video input)')
    ap.add_argument('--cols', type=int, default=5)
    ap.add_argument('--tile', type=int, default=324, help='tile width px (height follows 9:16)')
    a = ap.parse_args()

    labelled = []
    if os.path.isdir(a.src):
        for f in sorted(glob.glob(os.path.join(a.src, '*.png')) + glob.glob(os.path.join(a.src, '*.jpg'))):
            labelled.append((os.path.basename(f), f))
    else:
        tmp = tempfile.mkdtemp(prefix='sheet_')
        if a.times:
            ts = [float(t) for t in a.times.split(',')]
        else:
            d = duration(a.src)
            step = a.every or max(0.5, d / 15)
            ts = [round(i * step + 0.1, 2) for i in range(int(d / step) + 1) if i * step + 0.1 < d]
        for t in ts:
            p = os.path.join(tmp, f'{t:07.2f}.png')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', a.src, '-frames:v', '1', p])
            if os.path.exists(p):
                labelled.append((f'{t:.2f}s', p))
    if not labelled:
        sys.exit('no frames found')

    W = a.tile
    H = int(W * 16 / 9)
    rows = (len(labelled) + a.cols - 1) // a.cols
    sheet = Image.new('RGB', (a.cols * (W + 8) + 8, rows * (H + 30) + 8), '#111')
    dr = ImageDraw.Draw(sheet)
    for i, (label, p) in enumerate(labelled):
        im = Image.open(p).convert('RGB')
        im.thumbnail((W, H))
        x, y = 8 + (i % a.cols) * (W + 8), 8 + (i // a.cols) * (H + 30)
        sheet.paste(im, (x + (W - im.width) // 2, y + 22))
        dr.text((x, y + 4), label, fill='white')
    sheet.save(a.out, quality=88)
    print(f'{len(labelled)} frames -> {a.out}')


if __name__ == '__main__':
    main()
