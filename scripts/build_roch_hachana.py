#!/usr/bin/env python3
# Les textes propres à Roch Hachana (hors offices), d'après les Ma'hzorim de Sefaria :
#   - rite séfarade : « Machzor Rosh Hashanah Edot HaMizrach » → data/siddur/rch-*.json et le groupe `roch-hachana` de data/siddur/index.json ;
#   - rites ashkénaze et 'Habad : « Machzor Rosh Hashanah Ashkenaz » (Metsudah, CC-BY) → data/siddur/ashkenaz/ et data/siddur/habad/.
# Ce qui manque à une version (le Séder des Simanim chez les ashkénazes) est repris du séfarade par scripts/merge_siddur_fallback.js
# (le groupe est dans sa liste FILL). Seul le texte hébreu est repris, avec ses consignes en ligne (<small>).
# Usage : python3 scripts/build_roch_hachana.py [dossier-cache], puis node scripts/merge_siddur_fallback.js
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_haggada import ROOT, clean, fetch, flatten

# (identifiant, titre français, nœud séfarade, nœud ashkénaze)
PASSAGES = [
    ('hatarat-nedarim', 'Hatarat nedarim (la veille)', 'Annulment of Vows and Curses', 'Annullment of Vows'),
    ('erouv', 'Érouv tavchilin', 'Eiruv Tavshilin', 'Eiruv Tavshilin'),
    ('bougies', 'Allumage des bougies', 'Candle Lighting', 'Lighting the Candles'),
    ('simanim', 'Le Séder du soir (les Simanim)', 'Seder Rosh Hashana', None),
    ('chofar', 'La sonnerie du Chofar', 'Sounding of the Shofar', 'Sounding of the Shofar'),
    ('avinou-malkenou', 'Avinou Malkénou', 'Shacharit, Avinu Malkenu', 'Mincha, Avinu Malkenu'),
    ('tachlikh', 'Tachlikh', 'Tashlich', 'Tashlich'),
]
SOURCES = [
    # (dossier, livre, version, index du nœud dans PASSAGES, référence)
    ('', 'Machzor Rosh Hashanah Edot HaMizrach', 'Machzor Edot HaMizrach for Rosh Hashanah', 2, "Sefaria, Ma'hzor de Roch Hachana, Edot HaMizrach"),
    ('ashkenaz', 'Machzor Rosh Hashanah Ashkenaz', 'The Metsudah Machzor. Metsudah Publications, New York -- he (paragraph ed.)', 3, "Sefaria, Ma'hzor Metsudah de Roch Hachana (CC-BY)"),
    ('habad', 'Machzor Rosh Hashanah Ashkenaz', 'The Metsudah Machzor. Metsudah Publications, New York -- he (paragraph ed.)', 3, "Sefaria, Ma'hzor Metsudah de Roch Hachana (CC-BY)"),
]


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    for folder, book, version, k, ref in SOURCES:
        out_dir = os.path.join(ROOT, folder) if folder else ROOT
        sections = []
        for p in PASSAGES:
            node = p[k]
            if not node:
                continue
            data = fetch(book, node, version, cache)
            segs = [] if data.get('error') else [s for s in (clean(x) for x in flatten(data.get('he'))) if s]
            if not segs:
                continue
            sid = 'rch-' + p[0]
            he = 'ראש השנה › ' + ' › '.join(x.strip() for x in data.get('heRef', '').split(',')[1:])
            doc = {'v': 1, 'id': sid, 'he': he, 'fr': p[1], 'ref': ref + ' (' + node + ')', 'segments': segs}
            with open(os.path.join(out_dir, sid + '.json'), 'w', encoding='utf8') as f:
                json.dump(doc, f, ensure_ascii=False)
            sections.append({'id': sid, 'he': he, 'fr': p[1], 'segments': len(segs)})
        path = os.path.join(out_dir, 'index.json')
        index = json.load(open(path, encoding='utf8'))
        index['groups'] = [g for g in index['groups'] if g['id'] != 'roch-hachana']
        index['groups'].append({'id': 'roch-hachana', 'fr': 'Roch Hachana', 'sections': sections})
        with open(path, 'w', encoding='utf8') as f:
            f.write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
        print(folder or 'sefarade', ':', ', '.join('%s %d' % (s['id'], s['segments']) for s in sections))


if __name__ == '__main__':
    main()
