#!/usr/bin/env python3
# Les Azharot de Rabbi Chelomo ibn Gabirol (le poème des 613 commandements, lu à Chavouot selon l'usage séfarade), d'après Sefaria
# (« Azharot of Solomon ibn Gabirol », édition de Vilna 1879 vocalisée, domaine public) → data/siddur/azharot-*.json et le groupe `azharot`
# de data/siddur/index.json. Relancer ensuite scripts/merge_siddur_fallback.js (rites ashkénaze et 'Habad).
# Usage : python3 scripts/build_azharot.py [dossier-cache]
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_haggada import ROOT, clean, fetch, flatten   # même source (Sefaria), même nettoyage

BOOK = 'Azharot of Solomon ibn Gabirol'
VERSION = 'Vilna, 1879 -- vocalized'
PARTS = [
    ('rechout', 'Prelude', 'Rechout (introduction)'),
    ('ase', 'Positive Commandments', 'Les commandements positifs'),
    ('lo-taasse', 'Negative Commandments', 'Les interdits'),
    ('hatima', 'Postscript', 'Conclusion'),
]


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    sections = []
    for pid, node, fr in PARTS:
        data = fetch(BOOK, node, VERSION, cache)
        segs = [s for s in (clean(x) for x in flatten(data.get('he'))) if s]
        sid = 'azharot-' + pid
        he = 'אזהרות › ' + data.get('heRef', '').split(',')[-1].strip()
        doc = {'v': 1, 'id': sid, 'he': he, 'fr': 'Azharot : ' + fr, 'ref': 'Sefaria, Azharot de Rabbi Chelomo ibn Gabirol (Vilna, 1879, domaine public)', 'segments': segs}
        with open(os.path.join(ROOT, sid + '.json'), 'w', encoding='utf8') as f:
            json.dump(doc, f, ensure_ascii=False)
        sections.append({'id': sid, 'he': he, 'fr': doc['fr'], 'segments': len(segs)})
    path = os.path.join(ROOT, 'index.json')
    index = json.load(open(path, encoding='utf8'))
    index['groups'] = [g for g in index['groups'] if g['id'] != 'azharot']
    index['groups'].append({'id': 'azharot', 'fr': "Azharot (Chavouot)", 'sections': sections})
    with open(path, 'w', encoding='utf8') as f:
        f.write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('azharot :', ', '.join('%s %d' % (s['id'], s['segments']) for s in sections))


if __name__ == '__main__':
    main()
