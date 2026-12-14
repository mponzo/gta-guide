#!/usr/bin/env python3
"""Genera le piramidi di tile 512 px (WebP) dalle immagini di LeonidaPedia (materiale di terzi, NON ufficiale).

Uso: python3 scripts/make-tiles.py <pause-map.png> <aerial.jpg> [qualita_aerea=76]

Sorgenti (build di gioco 1.0.2.1, 14336x16384 px, 1,5 m/px, stesso riquadro):
  https://leonidapedia.wiki/media/downloads/maps/leonida-pause-map-14336x16384-22fd22b068.png
  https://leonidapedia.wiki/media/map-aerial/poster/leonida-aerial-1.5m.jpg

Output: public/tiles/mappa/{z}/{x}/{y}.webp (lossless a z5, q92 sotto) e public/tiles/aerea/{z}/{x}/{y}.webp (q76).
Tile da 512 px (il limite di pubblicazione e' 5000 file): la cartella z contiene l'immagine ridotta di 2^(z-5), quindi
z=5 e' la risoluzione nativa (28x32 tile). In Leaflet: tileSize 512, zoomOffset -1 (zoom mappa = z + 1).
"""
import math
import os
import shutil
import sys
from multiprocessing import Pool

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
T = 512
Z_MAX = 5
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tiles')


def save_level(args):
    path, z, name, lossless, q = args
    im = Image.open(path).convert('RGB')
    s = 2 ** (z - Z_MAX)
    w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
    if (w, h) != im.size:
        im = im.resize((w, h), Image.LANCZOS)
    tot = n = 0
    for x in range(math.ceil(w / T)):
        for y in range(math.ceil(h / T)):
            crop = im.crop((x * T, y * T, min(w, (x + 1) * T), min(h, (y + 1) * T)))
            if crop.size != (T, T):
                t = Image.new('RGBA', (T, T), (0, 0, 0, 0))
                t.paste(crop, (0, 0))
            else:
                t = crop
            p = os.path.join(ROOT, name, str(z), str(x), f'{y}.webp')
            os.makedirs(os.path.dirname(p), exist_ok=True)
            if lossless:
                t.save(p, 'WEBP', lossless=True, method=6)
            else:
                t.save(p, 'WEBP', quality=q, method=6)
            tot += os.path.getsize(p)
            n += 1
    return name, z, n, tot


if __name__ == '__main__':
    pause, aerial = sys.argv[1], sys.argv[2]
    q = int(sys.argv[3]) if len(sys.argv) > 3 else 76
    shutil.rmtree(ROOT, ignore_errors=True)
    jobs = []
    for z in range(Z_MAX + 1):
        jobs.append((pause, z, 'mappa', z == Z_MAX, 92))
        jobs.append((aerial, z, 'aerea', False, q))
    totals = {}
    with Pool(4) as pool:
        for name, z, n, tot in pool.imap_unordered(save_level, sorted(jobs, key=lambda j: -j[1])):
            print(f'{name} z{z}: {n} tile, {tot / 1e6:.2f} MB', flush=True)
            totals[name] = totals.get(name, 0) + tot
    for k, v in totals.items():
        print(f'{k}: {v / 1e6:.2f} MB')
    print(f'totale {sum(totals.values()) / 1e6:.2f} MB')
