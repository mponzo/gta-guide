#!/usr/bin/env python3
"""Scarica dal sito ufficiale Rockstar (rockstargames.com/VI/only-in-leonida) le immagini
dei personaggi e le converte in WebP leggeri in public/img/wiki/.
Uso: python3 scripts/make-wiki-images.py"""
import io, os, urllib.request
from PIL import Image

BASE = 'https://www.rockstargames.com/VI/_next/static/media/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'img', 'wiki')
SRC = {
    'jason-duval': 'Jason_Duval_02.1486~7_v40cn..jpg',
    'lucia-caminos': 'Lucia_Caminos_02.16n.5umvlu_48.jpg',
    'boobie-ike': 'Boobie_Ike_03.0neka36~z25b5.jpg',
    'dre-quan-priest': 'DreQuan_Priest_03.0zbl4i_x_1biu.jpg',
    'real-dimez': 'Real_Dimez_04.0wa3vo07lz4e2.jpg',
    'raul-bautista': 'Raul_Bautista_01.0md1ii-yrn96r.jpg',
    'brian-heder': 'Brian_Heder_01.0r.ute88os9k-.jpg',
    'cal': 'Cal_Hampton_01.0xlil231_osh4.jpg',
}
os.makedirs(OUT, exist_ok=True)
for slug, name in SRC.items():
    req = urllib.request.Request(BASE + urllib.request.quote(name, safe='~.-_'), headers={'User-Agent': 'Mozilla/5.0'})
    im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert('RGB')
    for suffix, w in (('', 1200), ('-sm', 480)):
        h = round(w * 9 / 16)
        im.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, f'{slug}{suffix}.webp'), 'WEBP', quality=70, method=6)
    print(slug, os.path.getsize(os.path.join(OUT, f'{slug}.webp')) // 1024, 'KB')
