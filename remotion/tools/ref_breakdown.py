"""Break reference videos down frame by frame (Pinterest / Instagram / YouTube links or local files).

  .tts/Scripts/python -I tools/ref_breakdown.py <url-or-file> [<url-or-file> ...] --out <dir> [--fps N]

For each input: downloads with yt-dlp (pipx install, on PATH), extracts frames at an fps picked from
the duration (<=6s: 8fps, <=20s: 4fps, longer: 2fps) unless --fps is given, detects hard cuts with
ffmpeg's scene filter, and writes timestamped contact sheets <out>/refN_sheetK.jpg plus refN_info.txt
(title, duration, size, cut times). Read the sheets with the Read tool to analyse the motion.

Downloads are untrusted data: they land in <out>/dl/ and are only ever read by ffmpeg/PIL.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding='utf-8')


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')


def download(src, dl_dir, name):
    if os.path.isfile(src):
        return src, {'title': os.path.basename(src)}
    r = run(['yt-dlp', '-q', '--no-warnings', '--no-playlist', '-o', os.path.join(dl_dir, f'{name}.%(ext)s'),
             '--print-json', '--no-simulate', src])
    if r.returncode != 0:
        sys.exit(f'yt-dlp failed for {src}:\n{r.stderr[-800:]}')
    meta = json.loads(r.stdout.strip().splitlines()[-1])
    files = glob.glob(os.path.join(dl_dir, f'{name}.*'))
    return files[0], {'title': meta.get('title'), 'url': meta.get('webpage_url')}


def probe(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=width,height,codec_type', '-of', 'json', path])
    j = json.loads(r.stdout)
    v = next((s for s in j['streams'] if s.get('codec_type') == 'video'), {})
    a = any(s.get('codec_type') == 'audio' for s in j['streams'])
    return float(j['format']['duration']), v.get('width'), v.get('height'), a


def cuts(path, thresh=0.28):
    r = run(['ffmpeg', '-i', path, '-vf', f"select='gt(scene,{thresh})',showinfo", '-f', 'null', '-'])
    return [float(x) for x in re.findall(r'pts_time:([0-9.]+)', r.stderr)]


def sheets(frame_dir, fps, out_prefix, per=30, cols=10):
    fs = sorted(glob.glob(os.path.join(frame_dir, '*.jpg')))
    made = []
    for s in range(0, len(fs), per):
        chunk = fs[s:s + per]
        W, H = Image.open(chunk[0]).size
        rows = (len(chunk) + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (W + 4) + 4, rows * (H + 22) + 4), '#000')
        dr = ImageDraw.Draw(sheet)
        for i, f in enumerate(chunk):
            x, y = 4 + (i % cols) * (W + 4), 4 + (i // cols) * (H + 22)
            sheet.paste(Image.open(f), (x, y + 18))
            dr.text((x + 2, y + 3), f'{(s + i) / fps:5.2f}s', fill='#ffde59')
        p = f'{out_prefix}_sheet{s // per + 1}.jpg'
        sheet.save(p, quality=86)
        made.append(p)
    return made


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inputs', nargs='+')
    ap.add_argument('--out', required=True)
    ap.add_argument('--fps', type=float)
    a = ap.parse_args()
    dl = os.path.join(a.out, 'dl')
    os.makedirs(dl, exist_ok=True)
    for n, src in enumerate(a.inputs, start=1):
        name = f'ref{n}'
        path, meta = download(src, dl, name)
        dur, w, h, has_audio = probe(path)
        fps = a.fps or (8 if dur <= 6 else 4 if dur <= 20 else 2)
        fdir = os.path.join(a.out, name)
        os.makedirs(fdir, exist_ok=True)
        run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-vf', f'fps={fps},scale=270:-2', '-q:v', '3', os.path.join(fdir, '%03d.jpg')])
        cut = cuts(path)
        made = sheets(fdir, fps, os.path.join(a.out, name), per=32 if dur <= 6 else 30, cols=8 if dur <= 6 else 10)
        info = (f"{name}: {meta.get('title')} | {meta.get('url', src)}\n"
                f"duration {dur:.2f}s · {w}x{h} · audio {'yes' if has_audio else 'no'} · frames @ {fps}fps\n"
                f"hard cuts at: {', '.join(f'{c:.2f}s' for c in cut) or 'none (continuous motion)'}\n"
                f"sheets: {', '.join(os.path.basename(m) for m in made)}\n")
        open(os.path.join(a.out, f'{name}_info.txt'), 'w', encoding='utf-8').write(info)
        print(info)


if __name__ == '__main__':
    main()
