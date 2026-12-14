#!/usr/bin/env python3
"""Genera la piramide di tile 256 px (WebP) dal poster ufficiale Rockstar.

Uso: python3 scripts/make-tiles.py <poster.jpg> [qualita_z0-5=90] [qualita_z6=80]

Il poster (https://www.rockstargames.com/VI/downloads, Leonida Map Poster Printable)
e' 5775x7900 px: lo zoom 5 e' la risoluzione nativa. Lo zoom 6 raddoppia i pixel con
super-risoluzione FSRCNN x2 (opencv-contrib-python-headless<5, modello FSRCNN_x2.pb da
https://github.com/Saafke/FSRCNN_Tensorflow, percorso in FSRCNN_MODEL): non aggiunge
informazione, ma da' bordi e testi piu' netti del ridimensionamento del browser,
soprattutto su schermi retina (che usano z6 al posto di z5 con tile da 128 px).
"""
import math
import os
import shutil
import sys

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
T = 256
Z_NATIVE = 5
Z_MAX = 6
BLOCK, PAD = 512, 12

src = sys.argv[1]
q_lo = int(sys.argv[2]) if len(sys.argv) > 2 else 90
q_hi = int(sys.argv[3]) if len(sys.argv) > 3 else 80
model = os.environ.get('FSRCNN_MODEL', '/tmp/FSRCNN_x2.pb')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tiles')

im = Image.open(src).convert('RGB')
W, H = im.size
shutil.rmtree(out, ignore_errors=True)


def save_tiles(img: Image.Image, z: int, q: int):
    w, h = img.size
    tot = n = 0
    for x in range(math.ceil(w / T)):
        for y in range(math.ceil(h / T)):
            crop = img.crop((x * T, y * T, min(w, (x + 1) * T), min(h, (y + 1) * T)))
            if crop.size == (T, T):
                t = crop
            else:
                t = Image.new('RGBA', (T, T), (0, 0, 0, 0))
                t.paste(crop, (0, 0))
            p = f'{out}/{z}/{x}/{y}.webp'
            os.makedirs(os.path.dirname(p), exist_ok=True)
            t.save(p, 'WEBP', quality=q, method=6)
            tot += os.path.getsize(p)
            n += 1
    return n, tot


def superres_x2(img: Image.Image) -> Image.Image:
    import cv2

    sr = cv2.dnn_superres.DnnSuperResImpl_create()
    sr.readModel(model)
    sr.setModel('fsrcnn', 2)
    a = np.array(img)[:, :, ::-1].copy()
    h, w = a.shape[:2]
    out_a = np.zeros((h * 2, w * 2, 3), np.uint8)
    for y in range(0, h, BLOCK):
        for x in range(0, w, BLOCK):
            y0, x0 = max(0, y - PAD), max(0, x - PAD)
            y1, x1 = min(h, y + BLOCK + PAD), min(w, x + BLOCK + PAD)
            up = sr.upsample(a[y0:y1, x0:x1])
            oy, ox = (y - y0) * 2, (x - x0) * 2
            bh, bw = min(BLOCK, h - y) * 2, min(BLOCK, w - x) * 2
            out_a[y * 2 : y * 2 + bh, x * 2 : x * 2 + bw] = up[oy : oy + bh, ox : ox + bw]
    return Image.fromarray(out_a[:, :, ::-1])


grand = 0
for z in range(0, Z_NATIVE + 1):
    s = 2 ** (z - Z_NATIVE)
    r = im.resize((max(1, round(W * s)), max(1, round(H * s))), Image.LANCZOS)
    n, tot = save_tiles(r, z, q_lo)
    grand += tot
    print(f'z{z}: {n} tile, {tot / 1e6:.2f} MB', flush=True)

big = superres_x2(im)
n, tot = save_tiles(big, Z_MAX, q_hi)
grand += tot
print(f'z{Z_MAX}: {n} tile, {tot / 1e6:.2f} MB (FSRCNN x2)')
print(f'totale {grand / 1e6:.2f} MB')
