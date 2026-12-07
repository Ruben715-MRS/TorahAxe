#!/usr/bin/env python3
"""Importe le Malbim sur la Torah depuis Sefaria (Wikisource, domaine public).

Écrit data/tanakh/malbim-<livre>.json, met à jour data/tanakh/counts-<livre>.json
(bit 2048 = Malbim) et data/tanakh/index.json (malbim: true).
Lévitique est exclu : le Malbim y suit le Sifra par simanim, pas par versets.
Usage : python3 scripts/build_malbim_torah.py
"""
import json, os, time, urllib.request, urllib.parse

D = os.path.join(os.path.dirname(__file__), '..', 'data', 'tanakh')
BOOKS = {'genesis': 'Genesis', 'exode': 'Exodus', 'nombres': 'Numbers', 'deuteronome': 'Deuteronomy'}
BIT = 2048

def get(url):
    for i in range(5):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)
        except Exception:
            time.sleep(2 * (i + 1))
    raise SystemExit('échec : ' + url)

for bid, en in BOOKS.items():
    counts = json.load(open(f'{D}/counts-{bid}.json'))
    assert counts['order'][11] == 'malbim'
    chapters = []
    for c in range(1, len(counts['chapters']) + 1):
        ref = urllib.parse.quote(f'Malbim on {en} {c}')
        d = get(f'https://www.sefaria.org/api/texts/{ref}?context=0&commentary=0&pad=0&version=hebrew')
        he = d.get('he') or []
        chap = []
        for v in range(len(counts['chapters'][c - 1])):
            x = he[v] if v < len(he) else []
            if isinstance(x, str): x = [x]
            chap.append([s for s in x if s and s.strip()])
        if len(he) > len(counts['chapters'][c - 1]):
            print('  versets en trop', bid, c, len(he), len(counts['chapters'][c - 1]))
        chapters.append(chap)
        print(bid, c, sum(1 for v in chap if v), end='\r')
    out = {'v': 1, 'id': bid, 'commentator': 'malbim', 'edition': 'Malbim on %s -- Wikisource' % en,
           'license': 'Public Domain',
           'source': 'Sefaria : Malbim on %s, version « Malbim on %s -- Wikisource » (Public Domain)' % (en, en),
           'chapters': chapters}
    json.dump(out, open(f'{D}/malbim-{bid}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for c, chap in enumerate(chapters):
        for v, x in enumerate(chap):
            counts['chapters'][c][v] = (counts['chapters'][c][v] | BIT) if x else (counts['chapters'][c][v] & ~BIT)
    json.dump(counts, open(f'{D}/counts-{bid}.json', 'w'), separators=(',', ':'))
    print('\n', bid, 'ok')

idx = json.load(open(f'{D}/index.json'))
for b in idx['books']:
    if b['id'] in BOOKS: b['malbim'] = True
json.dump(idx, open(f'{D}/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
