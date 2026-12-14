#!/usr/bin/env python3
"""Costruisce public/data/labels.json dai nomi di luogo della mappa di gioco (LeonidaPedia, materiale di terzi).

Uso: python3 scripts/build-labels.py /tmp/lp/layers/map.json
Sorgente: https://leonidapedia.wiki/media/downloads/data/map-layers-0121494c38.zip (map.json, campo "labels").
Output: [nome, tipo, zoom_minimo, x_px, y_px] con x_px/y_px sul riquadro 14336x16384 delle tile.
"""
import json, os, sys

d = json.load(open(sys.argv[1]))
out = []
for l in d['labels']:
    out.append([l['name'], l['kind'], l['min_zoom'], round((l['x'] + 14336) / 1.5, 1), round((13312 - l['y']) / 1.5, 1)])
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'data', 'labels.json')
json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'nomi ->', dst)
