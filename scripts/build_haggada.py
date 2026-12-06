#!/usr/bin/env python3
# La Haggada de Pessah dans le Siddour, d'après Sefaria :
#   - rite séfarade : « Pesach Haggadah Edot Hamizrah » (Haggadah Shaliehsaboo Edition) → data/siddur/haggada-*.json et le groupe `haggada` de data/siddur/index.json ;
#   - rites ashkénaze et 'Habad : « Pesach Haggadah » (texte de Daat, domaine public) → data/siddur/ashkenaz/ et data/siddur/habad/.
# Une section par passage, du Kadech au Nirtsa ; les identifiants des quinze étapes (haggada-kadech…) sont les mêmes dans les trois rites,
# l'écran de Pessah (js/app/pessah.js) y renvoie. Seul le texte hébreu est repris, avec ses consignes en ligne (<small>).
# À relancer après scripts/build_siddur_ashkenaz.js et build_siddur_habad.js (qui réécrivent les index des rites), puis scripts/merge_siddur_fallback.js.
# Usage : python3 scripts/build_haggada.py [dossier-cache]
import json
import os
import re
import ssl
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'siddur')
API = 'https://www.sefaria.org/api/texts/'

# (identifiant, nœud Sefaria, titre français). Les passages absents d'une version sont sautés.
PASSAGES = [
    ('kadech', 'Kadesh', 'Kadech'),
    ('ourhats', 'Urchatz', "Ourha'ts"),
    ('karpas', 'Karpas', 'Karpas'),
    ('yahats', 'Yachatz', "Ya'hats"),
    ('maguid', 'Magid, Ha Lachma Anya', "Maguid : Ha la'hma anya"),
    ('ma-nichtana', 'Magid, Four Questions', 'Maguid : Ma nichtana'),
    ('avadim', 'Magid, We Were Slaves in Egypt', 'Maguid : Avadim hayinou'),
    ('bne-brak', 'Magid, Story of the Five Rabbis', 'Maguid : Les maîtres de Bné Brak'),
    ('quatre-fils', 'Magid, The Four Sons', 'Maguid : Les quatre fils'),
    ('yakhol', "Magid, Yechol Me'rosh Chodesh", "Maguid : Yakhol méroch 'hodech"),
    ('mithila', 'Magid, In the Beginning Our Fathers Were Idol Worshipers', "Maguid : Mit'hila"),
    ('arami', 'Magid, First Fruits Declaration', 'Maguid : Arami oved avi'),
    ('dix-plaies', 'Magid, The Ten Plagues', 'Maguid : Les dix plaies'),
    ('dayenou', 'Magid, Dayenu', 'Maguid : Dayénou'),
    ('rabban-gamliel', "Magid, Rabban Gamliel's Three Things", 'Maguid : Pessah, matsa et maror'),
    ('hallel-debut', 'Magid, First Half of Hallel', 'Maguid : Début du Hallel'),
    ('coupe-2', 'Magid, Second Cup of Wine', 'Maguid : La deuxième coupe'),
    ('rohtsa', 'Rachtzah', "Ro'htsa"),
    ('motsi', 'Motzi Matzah', 'Motsi matsa'),
    ('maror', 'Maror', 'Maror'),
    ('korekh', 'Korech', 'Korekh'),
    ('choulhan', 'Shulchan Orech', "Choul'han orekh"),
    ('tsafoun', 'Tzafun', 'Tsafoun'),
    ('barekh', 'Barech, Birkat Hamazon', 'Barekh : Birkat haMazon'),
    ('coupe-3', 'Barech, Third Cup of Wine', 'Barekh : La troisième coupe'),
    ('chefokh', 'Barech, Pour Out Thy Wrath', "Barekh : Chefokh 'hamatekha"),
    ('hallel', 'Hallel, Second Half of Hallel', 'Hallel : la suite du Hallel'),
    ('hallel-chants', 'Hallel, Songs of Praise and Thanks', 'Hallel : chants de louange'),
    ('coupe-4', 'Hallel, Fourth Cup of Wine', 'Hallel : La quatrième coupe'),
    ('nirtsa', 'Nirtzah, Chasal Siddur Pesach', "Nirtsa : 'Hassal siddour Pessah"),
    ('lechana-haba', "Nirtzah, L'Shana HaBaa", "Nirtsa : L'an prochain à Jérusalem"),
    ('vayehi', 'Nirtzah, And It Happened at Midnight', "Nirtsa : Vayehi ba'hatsi halayla"),
    ('zevah', 'Nirtzah, Zevach Pesach', "Nirtsa : Zéva'h Pessah"),
    ('ki-lo-nae', "Nirtzah, Ki Lo Na'e", 'Nirtsa : Ki lo naé'),
    ('adir-hou', 'Nirtzah, Adir Hu', 'Nirtsa : Adir hou'),
    ('omer', 'Nirtzah, Sefirat HaOmer', "Nirtsa : Le compte de l'Omer"),
    ('ehad-mi-yodea', 'Nirtzah, Echad Mi Yodea', "Nirtsa : É'had mi yodéa"),
    ('had-gadya', 'Nirtzah, Chad Gadya', "Nirtsa : 'Had gadya"),
]
# Les quinze étapes : le premier passage de chacune (Nirtsa commence au premier passage qui existe dans la version).
STEPS = ['kadech', 'ourhats', 'karpas', 'yahats', 'maguid', 'rohtsa', 'motsi', 'maror', 'korekh', 'choulhan', 'tsafoun', 'barekh', 'hallel']

SOURCES = [
    # (dossier sous data/siddur, livre Sefaria, version hébraïque, référence affichée)
    ('', 'Pesach Haggadah Edot Hamizrah', 'Haggadah Shaliehsaboo Edition', 'Sefaria, Haggada de Pessah, rite Edot HaMizrach'),
    ('ashkenaz', 'Pesach Haggadah', 'Pesach Haggadah', 'Sefaria, Haggada de Pessah (Daat, domaine public)'),
    ('habad', 'Pesach Haggadah', 'Pesach Haggadah', 'Sefaria, Haggada de Pessah (Daat, domaine public)'),
]
GROUP_FR = 'Haggada de Pessah'
# La version Edot HaMizrach s'arrête au Hallel : on y ajoute, du texte de Daat, la fin que l'usage séfarade a aussi.
FALLBACK = {'': ('Pesach Haggadah', 'Pesach Haggadah', ['lechana-haba', 'ehad-mi-yodea', 'had-gadya'])}


def fetch(book, node, version, cache):
    ref = (book + ', ' + node).replace(' ', '_')
    key = re.sub(r'[^A-Za-z0-9]+', '_', book + '_' + node + '_' + version) + '.json'
    path = os.path.join(cache, key) if cache else None
    if path and os.path.exists(path):
        return json.load(open(path, encoding='utf8'))
    url = API + urllib.parse.quote(ref) + '?context=0&commentary=0&ven=none&vhe=' + urllib.parse.quote(version.replace(' ', '_'))
    ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE') or None)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (siddur builder)'})
    try:
        data = json.loads(urllib.request.urlopen(req, context=ctx, timeout=60).read().decode('utf8'))
    except urllib.error.HTTPError as e:
        if e.code not in (400, 404):
            raise
        data = {'error': 'HTTP %d' % e.code}   # un passage que cette version n'a pas
    if path:
        os.makedirs(cache, exist_ok=True)
        json.dump(data, open(path, 'w', encoding='utf8'), ensure_ascii=False)
    return data


def flatten(x):
    if isinstance(x, list):
        out = []
        for y in x:
            out.extend(flatten(y))
        return out
    return [x] if isinstance(x, str) else []


def clean(text):
    # Garde <b>, <small>, <big>, <br> ; retire les notes (<sup>…</sup><i class="footnote">…</i>) et les autres balises.
    text = re.sub(r'<sup[^>]*>.*?</sup>\s*<i class="footnote">.*?</i>', '', text, flags=re.S)
    text = re.sub(r'<br\s*/?>', '<br>', text)
    text = re.sub(r'<(?!/?(?:b|small|big|br)>)[^>]+>', '', text)
    text = text.replace('‏', '').replace('‎', '').replace('&nbsp;', ' ').replace('\xa0', ' ')
    text = re.sub(r'[ \t]+', ' ', text).strip()
    text = re.sub(r'(<br>\s*)+$', '', text)
    if not re.sub(r'<[^>]+>', '', text).strip():
        return ''
    return text


def build(folder, book, version, ref, cache):
    out_dir = os.path.join(ROOT, folder) if folder else ROOT
    sections = []
    for pid, node, fr in PASSAGES:
        data = fetch(book, node, version, cache)
        segs = [] if data.get('error') else [s for s in (clean(x) for x in flatten(data.get('he'))) if s]
        src_book = book
        fb = FALLBACK.get(folder)
        if not segs and fb and pid in fb[2]:
            data = fetch(fb[0], node, fb[1], cache)
            segs = [] if data.get('error') else [s for s in (clean(x) for x in flatten(data.get('he'))) if s]
            src_book = fb[0]
        if not segs:
            continue
        sid = 'haggada-' + pid
        he_title = 'הגדה של פסח › ' + ' › '.join(x.strip() for x in data.get('heRef', '').split(',')[1:])   # « …, מגיד, הא לחמא עניא » → « מגיד › הא לחמא עניא »
        doc = {'v': 1, 'id': sid, 'he': he_title, 'fr': fr, 'ref': ref + ' (' + src_book + ', ' + node + ')', 'segments': segs}
        with open(os.path.join(out_dir, sid + '.json'), 'w', encoding='utf8') as f:
            json.dump(doc, f, ensure_ascii=False)
        sections.append({'id': sid, 'he': he_title, 'fr': fr, 'segments': len(segs)})
    index_path = os.path.join(out_dir, 'index.json')
    index = json.load(open(index_path, encoding='utf8'))
    index['groups'] = [g for g in index['groups'] if g['id'] != 'haggada']
    index['groups'].append({'id': 'haggada', 'fr': GROUP_FR, 'sections': sections})
    with open(index_path, 'w', encoding='utf8') as f:
        f.write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    missing = [s for s in STEPS if not any(x['id'] == 'haggada-' + s for x in sections)]
    print(folder or 'sefarade', ':', len(sections), 'passages', ('(manquent : ' + ', '.join(missing) + ')') if missing else '')


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    for folder, book, version, ref in SOURCES:
        build(folder, book, version, ref, cache)


if __name__ == '__main__':
    main()
