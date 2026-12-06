#!/usr/bin/env python3
# Les offices complets de Roch Hachana, d'après les Ma'hzorim de Sefaria (mêmes sources que scripts/build_roch_hachana.py) :
#   - rite séfarade : « Machzor Rosh Hashanah Edot HaMizrach » → data/siddur/rcho-*.json ;
#   - rites ashkénaze et 'Habad : « Machzor Rosh Hashanah Ashkenaz » (Metsudah, CC-BY) → data/siddur/ashkenaz/ et data/siddur/habad/.
# Une section par passage du Ma'hzor, rangées en sept groupes (la veille, Arvit et le soir, Chaharit, la lecture de la Torah, Chofar et Moussaf,
# Minha et Tachlikh, la sortie de la fête) : rch-veille, rch-arvit, rch-chacharit, rch-tora, rch-moussaf, rch-minha, rch-sortie.
# Le Siddour ouvre rch-arvit / rch-chacharit / rch-minha comme office du moment pendant la fête (js/app/siddur.js, sdCurrentService).
# Usage : python3 scripts/build_roch_hachana_offices.py [dossier-cache], puis node scripts/merge_siddur_fallback.js
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_haggada import ROOT, clean, fetch, flatten
from build_roch_hachana import SOURCES

GROUPS = [
    ('rch-veille', 'Roch Hachana : la veille', ['Annulment of Vows and Curses', 'Annullment of Vows', 'Eiruv Tavshilin', 'Candle Lighting', 'Lighting the Candles', 'Mincha for Erev Rosh Hashana']),
    ('rch-arvit', 'Roch Hachana : Arvit et le soir', ['Kabbalat Shabbat', 'Arvit', 'Maariv', 'Nighttime Kiddush', 'Kiddush', 'Seder Rosh Hashana', 'Masekhet Rosh Hashana', 'Zohar Study for Rosh Hashana Night', 'Birkat Hamazon']),
    ('rch-chacharit', 'Roch Hachana : Chaharit', ['Shacharit', 'The Morning Prayers']),
    ('rch-tora', 'Roch Hachana : la lecture de la Torah', ['Opening of the Ark', 'Blessing on the Torah', 'Reading of the Torah for the First Day', 'Reading of the Torah for the Second Day', 'Maftir', 'Haftarah for the First Day of Rosh Hashana', 'Haftarah for the Second Day of Rosh Hashana', 'Blessing after the Haftarah', 'Reading of the Torah']),
    ('rch-moussaf', 'Roch Hachana : Chofar et Moussaf', ['Sounding of the Shofar', 'Unetanneh Tokef', 'Musaf', 'Daytime Kiddush']),
    ('rch-minha', 'Roch Hachana : Minha et Tachlikh', ['Mincha', 'Tashlich']),
    ('rch-sortie', 'Roch Hachana : la sortie de la fête', ['Arvit for Motzei Rosh Hashana', 'Havdalah']),
]
FR = {
    'Annulment of Vows and Curses': 'Hatarat nedarim', 'Annullment of Vows': 'Hatarat nedarim', 'Eiruv Tavshilin': 'Érouv tavchilin',
    'Candle Lighting': 'Allumage des bougies', 'Lighting the Candles': 'Allumage des bougies', 'Mincha for Erev Rosh Hashana': 'Minha de la veille',
    'Korbanot': 'Korbanot', 'Korbanos (Sacrificial Offerings)': 'Korbanot', 'Ashrei': 'Achré', 'Amidah': 'Amida', 'Aleinu': 'Alénou',
    'Kedushah': 'Kedoucha', "Mourner's Kaddish": 'Kaddich des endeuillés', 'Kabbalat Shabbat': 'Kabbalat Chabbat', 'Kabbalas Shabbos': 'Kabbalat Chabbat',
    'Arvit': 'Arvit', 'Maariv': 'Arvit', 'Achot Ketannah': "A'hot qetana", 'Barechu': 'Barekhou', 'Borechu': 'Barekhou', 'Vayechulu': 'Vaykhoulou',
    'Magein Avos': 'Magen Avot', 'Adon Olam': 'Adon olam', 'Nighttime Kiddush': 'Kiddouch du soir', 'Kiddush': 'Kiddouch du soir',
    'Seder Rosh Hashana': 'Le Séder du soir (Simanim)', 'Masekhet Rosh Hashana': 'Michna du traité Roch Hachana',
    'Zohar Study for Rosh Hashana Night': 'Zohar pour le repas du soir', 'Birkat Hamazon': 'Birkat haMazon',
    'Shacharit': 'Chaharit', 'The Morning Prayers': 'Chaharit', 'Upon Arising in the Morning': 'Au lever', 'Putting On the Tallit': 'Mise du talit',
    'Putting On the Tallis': 'Mise du talit', 'Morning Prayers': 'Prières du matin', 'Ma Tovu': 'Ma tovou', 'Yigdal': 'Yigdal',
    'Blessings Upon Arising': 'Bénédictions du lever', 'Blessings of the Torah': 'Bénédictions de la Torah', 'Blessing on the Torah': 'Bénédictions de la Torah',
    'Morning Blessings': 'Bénédictions du matin', 'Akeidah': 'La Akéda', 'Akeidah (The Binding of Yitzchak)': 'La Akéda',
    'Korban Tamid (Daily Offering)': 'Korban Tamid', 'Ketoret': 'Pitoum haQétoret', 'Ketores (Incense Offering)': 'Pitoum haQétoret',
    "Kaddish d'Rabanan": 'Kaddich derabanan', 'Mizmor Shir': 'Mizmor chir', 'Hodu': 'Hodou', "Baruch She'amar": 'Baroukh chéamar',
    'Pesukei Dezimrah': 'Pessoukei dézimra', 'Yehi Kevod': 'Yehi khevod', 'Shirat Hayam': 'Chirat haYam', 'Shiras Hayam': 'Chirat haYam',
    'Nishmat': 'Nichmat', 'Nishmas': 'Nichmat', 'Shema and Blessings': 'Chema et ses bénédictions', 'Recitation of Shema': 'Chema et ses bénédictions',
    'Avinu Malkenu': 'Avinou Malkénou', 'The King': 'Hamélekh', 'Yishtabach': "Ichtaba'h", 'Eil Adon': 'El adon',
    "Reader's Repetition": "Répétition de l'officiant", 'Sancification of the Day': 'Sainteté du jour', 'Avodah': 'Avoda',
    'Opening of the Ark': "Ouverture de l'Arche", 'Reading of the Torah': 'Lecture de la Torah',
    'Reading of the Torah for the First Day': 'Lecture de la Torah, 1er jour', 'Reading of the Torah for the Second Day': 'Lecture de la Torah, 2e jour',
    'Maftir': 'Maftir', 'Maftir Reading from the Second Sefer Torah': 'Maftir', 'Haftarah for the First Day of Rosh Hashana': 'Haftara, 1er jour',
    'Haftarah for the Second Day of Rosh Hashana': 'Haftara, 2e jour', 'Blessing after the Haftarah': 'Bénédictions de la Haftara',
    'Berachos for the Haftarah': 'Bénédictions de la Haftara', "Va'yehi Binsoa": 'Vayehi binsoa', 'Berich Shemei': 'Berikh chemé',
    'Yekum Purkon': 'Yekoum pourkan', 'Sounding of the Shofar': 'La sonnerie du Chofar', 'Unetanneh Tokef': 'Ounetané toqef', 'Musaf': 'Moussaf',
    'Daytime Kiddush': 'Kiddouch du jour', 'Hineni': 'Hinéni', 'Malkhuyot': 'Malkhouyot', 'Zikhronot': 'Zikhronot', 'Shofarot': 'Chofarot',
    'Song of the Day': 'Le psaume du jour', 'Hymn of Glory': 'Chir haKavod', 'Mincha': 'Minha', 'Reading of the Torah for Shabbat': 'Lecture de la Torah (Chabbat)',
    'Tashlich': 'Tachlikh', 'Arvit for Motzei Rosh Hashana': 'Arvit de la sortie de la fête', 'Havdalah': 'Havdala',
    'First Day of Rosh Hashana': '1er jour', 'Second Day of Rosh Hashana': '2e jour',
}
# Le nom de l'office n'est pas répété devant ses parties (dans le groupe Chaharit, « Amida », pas « Chaharit : Amida ») ; le jour l'est.
OFFICE_NODES = {'Shacharit', 'The Morning Prayers', 'Musaf', 'Mincha', 'Reading of the Torah', 'Arvit', 'Maariv'}


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def leaves(node, path):
    if node.get('nodes'):
        for c in node['nodes']:
            yield from leaves(c, path + [c['title']])
    else:
        yield path


def build(folder, book, version, ref, cache, schema):
    out_dir = os.path.join(ROOT, folder) if folder else ROOT
    groups = {g[0]: [] for g in GROUPS}
    for top in schema['nodes']:
        gid = next((g[0] for g in GROUPS if top['title'] in g[2]), None)
        if not gid:
            print('  (non rangé :', top['title'], ')')
            continue
        for path in leaves(top, [top['title']]):
            data = fetch(book, ', '.join(path), version, cache)
            segs = [] if data.get('error') else [s for s in (clean(x) for x in flatten(data.get('he'))) if s]
            if not segs:
                continue
            sid = 'rcho-' + slug('-'.join(path))
            shown = [p for i, p in enumerate(path) if not (i == 0 and len(path) > 1 and p in OFFICE_NODES)]
            fr = ' : '.join(FR.get(p, p) for p in shown)
            he = 'ראש השנה › ' + ' › '.join(x.strip() for x in data.get('heRef', '').split(',')[1:])
            doc = {'v': 1, 'id': sid, 'he': he, 'fr': fr, 'ref': ref + ' (' + ', '.join(path) + ')', 'segments': segs}
            with open(os.path.join(out_dir, sid + '.json'), 'w', encoding='utf8') as f:
                json.dump(doc, f, ensure_ascii=False)
            groups[gid].append({'id': sid, 'he': he, 'fr': fr, 'segments': len(segs)})
    path = os.path.join(out_dir, 'index.json')
    index = json.load(open(path, encoding='utf8'))
    ids = [g[0] for g in GROUPS]
    index['groups'] = [g for g in index['groups'] if g['id'] not in ids]
    for gid, fr, _ in GROUPS:
        if groups[gid]:
            index['groups'].append({'id': gid, 'fr': fr, 'sections': groups[gid]})
    with open(path, 'w', encoding='utf8') as f:
        f.write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print(folder or 'sefarade', ':', ', '.join('%s %d' % (g, len(groups[g])) for g in ids))


def main():
    import urllib.parse
    import urllib.request
    import ssl
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    for folder, book, version, _k, ref in SOURCES:
        key = os.path.join(cache, 'index-' + slug(book) + '.json') if cache else None
        if key and os.path.exists(key):
            idx = json.load(open(key, encoding='utf8'))
        else:
            ctx = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE') or None)
            req = urllib.request.Request('https://www.sefaria.org/api/v2/index/' + urllib.parse.quote(book.replace(' ', '_')), headers={'User-Agent': 'Mozilla/5.0 (siddur builder)'})
            idx = json.loads(urllib.request.urlopen(req, context=ctx, timeout=60).read().decode('utf8'))
            if key:
                json.dump(idx, open(key, 'w', encoding='utf8'), ensure_ascii=False)
        build(folder, book, version, ref, cache, idx['schema'])


if __name__ == '__main__':
    main()
