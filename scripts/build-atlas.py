#!/usr/bin/env python3
"""Costruisce public/data/atlas.json e public/data/gtadb.json dai dataset aperti CC BY 4.0.

Fonti (licenza CC BY 4.0, attribuzione obbligatoria, vedi /fonti):
  - Open GTA 6 Map (fbritoferreira): https://github.com/fbritoferreira/gta6
      data/locations.json, data/places.json, data/categories.json, data/land.json
  - GTA VI Landmarks Data (gtadb.org e collaboratori): https://github.com/rolux/gtadb.org
      map/data/6/landmarks.json

Uso:
  mkdir -p /tmp/data && cd /tmp/data
  B=https://fbritoferreira.github.io/gta6
  for f in locations places categories land; do curl -sLO $B/data/$f.json; done
  curl -sLO https://raw.githubusercontent.com/rolux/gtadb.org/main/map/data/6/landmarks.json
  python3 scripts/build-atlas.py /tmp/data

Modifiche rispetto agli originali (da dichiarare per CC BY): coordinate convertite nel sistema a griglia
del poster ufficiale (colonne 1-9, righe A-M), campi ridotti, etichette di categoria tradotte in italiano,
punti duplicati tra "locations" e "places" uniti, edifici gtadb senza corrispondenza esclusi dai duplicati.
Le descrizioni restano in inglese come nella fonte.
"""
import json, math, os, sys
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/data'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'data')
os.makedirs(OUT, exist_ok=True)

# Registrazione "unità Open GTA 6 Map" -> pixel del poster Rockstar (5775x7900):
# massimizza la sovrapposizione tra data/land.json e la terraferma del poster (IoU 0,83).
SX, SY, TX, TY = 12.04473166, 11.97817813, -1923.00276158, -1883.07929288
ORIGIN_X, ORIGIN_Y, CELL = 193, 49, 598


def to_grid(x, y):
    px, py = SX * x + TX, SY * y + TY
    return (px - ORIGIN_X) / CELL, (py - ORIGIN_Y) / CELL


KIND_IT = {
    'flamingo': 'Fenicotteri di cocaina', 'card': 'Carte collezionabili', 'scoop': 'Contenitori SCOOP', 'waink': 'Scansioni WAiNK',
    'magazine': 'Riviste, libri e fumetti', 'meditation': 'Meditazioni', 'underwater': 'Scoperte subacquee', 'kenton': 'Set di Kenton',
    'playlist': 'Playlist uniche', 'hoop': 'Canestri', 'bret': 'Target Deck di Bret', 'stunt': 'Salti acrobatici', 'race': 'Corse',
    'drone': 'Gare con drone', 'range': 'Poligoni di tiro', 'arcade': 'Arcade, biliardo e minigolf', 'gang': 'Operazioni di gang',
    'bank': 'Banche e caveau', 'smash': "Smash 'n' Grab", 'store': 'Negozi da rapinare', 'fence': 'Ricettatori e Pay n Spray',
    'kittylab': 'Laboratori di Tyrone', 'loot': 'Casse gialle', 'doubloon': 'Dobloni', 'watch': 'Orologi di lusso', 'clothing': 'Abiti da raccogliere',
    'easteregg': 'Segreti ed easter egg', 'other': 'Altro', 'package': 'Pacchi nascosti', 'meteorite': 'Meteoriti', 'treasure': 'Tesori',
    'bottle': 'Messaggi in bottiglia', 'bookswap': 'Scambi di libri', 'mural': 'Murales 1010', 'streetart': 'Street art di Ahol',
    'vehicle': 'Veicoli particolari', 'bridge': 'Voli sotto i ponti', 'knife': 'Voli con coltello', 'basejump': 'Base jump e paracadute',
    'fishing': 'Punti di pesca', 'hunting': 'Caccia', 'event': 'Eventi casuali', 'safe': 'Casseforti', 'towatm': 'Bancomat da rimorchiare',
    'payday': 'Payday Loans', 'weapon': 'Armi da raccogliere', 'safehouse': 'Rifugi', 'shop': 'Negozi e servizi', 'food': 'Cibo, bar e locali',
    'hotel': 'Hotel', 'transport': 'Trasporti', 'civic': 'Polizia, ospedali e uffici', 'leisure': 'Svago e sport', 'nature': 'Elementi naturali',
    'building': 'Edifici e punti di riferimento',
}
GROUP_IT = {'Collectibles': 'Collezionabili', 'Activities': 'Attività', 'Crime': 'Crimine', 'Places': 'Luoghi', 'Other': 'Altro'}
DEFAULT_ON = ['bank', 'safehouse', 'range', 'drone', 'race', 'gang', 'payday', 'meditation', 'fence', 'kittylab']
SPOILER = ['easteregg']

locs = json.load(open(f'{SRC}/locations.json'))
places = json.load(open(f'{SRC}/places.json'))
cats = json.load(open(f'{SRC}/categories.json'))

kinds = []
for k in cats['kinds']:
    key = k['key']
    kinds.append({'key': key, 'it': KIND_IT.get(key, k['name']), 'en': k['name'], 'group': GROUP_IT.get(k['group'], k['group']),
                  'color': k['colour'], 'icon': k['icon'], 'on': key in DEFAULT_ON, 'spoiler': key in SPOILER})
kind_idx = {k['key']: i for i, k in enumerate(kinds)}


def rnd(v):
    return round(v, 3)


rows = []
seen = set()
for l in locs:
    gx, gy = to_grid(l['x'], l['y'])
    flags = (1 if l.get('confidence') == 'community' else 0) | (2 if l.get('edition') == 'ultimate' else 0)
    rows.append([l['id'], kind_idx[l['kind']], rnd(gx), rnd(gy), l.get('name') or '', l.get('type') or '', (l.get('description') or '').strip(), flags, l.get('area') or '', ''])
    seen.add(l['id'])

loc_xy = [(l['x'], l['y'], l['name'].lower()) for l in locs]
added = 0
for p in places:
    if p.get('same_as'):
        continue
    dup = any(abs(p['x'] - x) < 1 and abs(p['y'] - y) < 1 and p['name'].lower() == n for x, y, n in loc_xy)
    if dup or p['id'] in seen or p['kind'] not in kind_idx:
        continue
    gx, gy = to_grid(p['x'], p['y'])
    rows.append([p['id'], kind_idx[p['kind']], rnd(gx), rnd(gy), p['name'], p.get('service') or '', '', 1, p.get('area') or '', p.get('real_life') or ''])
    added += 1

with open(f'{OUT}/atlas.json', 'w') as f:
    json.dump({'kinds': kinds, 'rows': rows}, f, ensure_ascii=False, separators=(',', ':'))
print('atlas: %d punti (%d da places), %d categorie' % (len(rows), added, len(kinds)))

# gtadb: coordinate in-game -> unità Open GTA 6 Map tramite gli ID L* condivisi
g = json.load(open(f'{SRC}/landmarks.json'))
pm = {p['id']: p for p in places}
A, BX, BY = [], [], []
for pid, p in pm.items():
    if pid in g and len(g[pid][1]) == 2:
        ig = g[pid][1]
        A.append([ig[0], ig[1], 1])
        BX.append(p['x'])
        BY.append(p['y'])
A = np.array(A)
cx = np.linalg.lstsq(A, np.array(BX), rcond=None)[0]
cy = np.linalg.lstsq(A, np.array(BY), rcond=None)[0]
res = np.hypot(A @ cx - BX, A @ cy - BY)
print('gtadb fit: %d punti, residuo mediano %.2f unità, p95 %.2f' % (len(A), np.median(res), np.percentile(res, 95)))

out = []
for lid, v in g.items():
    if lid in pm or len(v[1]) != 2 or v[0].startswith('?'):
        continue
    ig = v[1]
    x = cx[0] * ig[0] + cx[1] * ig[1] + cx[2]
    y = cy[0] * ig[0] + cy[1] * ig[1] + cy[2]
    gx, gy = to_grid(x, y)
    if not (0 < gx < 9 and 0.2 < gy < 12.8):
        continue
    out.append([lid, rnd(gx), rnd(gy), v[0], v[3], (v[6] or [''])[0]])
with open(f'{OUT}/gtadb.json', 'w') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
print('gtadb: %d edifici' % len(out))
