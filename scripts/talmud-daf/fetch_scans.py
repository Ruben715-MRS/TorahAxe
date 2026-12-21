#!/usr/bin/env python3
"""Télécharge les scans Torah-Box d'un traité (un PDF par amoud) et en extrait l'image, pour analyze_page.py.

Usage : python3 scripts/talmud-daf/fetch_scans.py <traité> <dossier> [--from 2a] [--to 64a] [--delay 1.5]

Adresse d'un amoud : https://www.torah-box.com/torah-pdf/pdf/talmud_<nom Torah-Box>_<daf><a|b>.pdf (ex. talmud_brakhot_2a.pdf).
Le dossier reçoit <amoud>.pdf et <amoud>-000.jpg (pdfimages -j). Un fichier déjà présent n'est pas retéléchargé.
Les scans restent HORS du dépôt et ne sont jamais livrés dans l'application : seul le plan tiré de chaque scan l'est.
Dépendances : curl et pdfimages (paquet poppler-utils).
"""
import argparse, json, os, subprocess, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
URL = 'https://www.torah-box.com/torah-pdf/pdf/talmud_{slug}_{amoud}.pdf'
# Nos identifiants (data/talmud/index.json) -> noms de Torah-Box. Tamid n'est pas sur Torah-Box.
SLUG = {
    'berakhot': 'brakhot', 'shabbat': 'chabbath', 'eruvin': 'erouvin', 'pesachim': 'pessa-him', 'rosh-hashanah': 'roch-hachana',
    'yoma': 'yoma', 'sukkah': 'soucca', 'beitzah': 'betsa', 'taanit': 'taanit', 'megillah': 'meguila', 'moed-katan': 'moed-katan',
    'chagigah': 'haguiga', 'yevamot': 'yebamot', 'ketubot': 'ketouvot', 'nedarim': 'nedarim', 'nazir': 'nazir', 'sotah': 'sota',
    'gittin': 'guitin', 'kiddushin': 'kidouchine', 'bava-kamma': 'baba-kama', 'bava-metzia': 'baba-metsia', 'bava-batra': 'baba-batra',
    'sanhedrin': 'sanhedrine', 'makkot': 'makot', 'shevuot': 'chvouot', 'avodah-zarah': 'avoda-zara', 'horayot': 'horayot',
    'zevachim': 'zevakhim', 'menachot': 'mena-hot', 'chullin': 'houlin', 'bekhorot': 'bekhorot', 'arakhin': 'erkhin',
    'temurah': 'temoura', 'keritot': 'kritout', 'meilah': 'me-ila', 'niddah': 'nidda',
}


def amud_index(a):
    return (int(a[:-1]) - 2) * 2 + (a[-1] == 'b')


def amud_name(i):
    return f'{i // 2 + 2}{"ab"[i % 2]}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('tractate'); ap.add_argument('dir')
    ap.add_argument('--from', dest='first'); ap.add_argument('--to', dest='last')
    ap.add_argument('--delay', type=float, default=1.5, help='pause entre deux téléchargements (s), pour ne pas charger le site')
    a = ap.parse_args()
    if a.tractate not in SLUG: sys.exit(f'{a.tractate} : pas de scans Torah-Box connus')
    idx = json.load(open(os.path.join(ROOT, 'data', 'talmud', 'index.json'), encoding='utf-8'))
    t = next(t for s in idx['sedarim'] for t in s['tractates'] if t['id'] == a.tractate)
    lo = amud_index(a.first or t['start']); hi = amud_index(a.last) if a.last else amud_index(t['start']) + t['amudim'] - 1
    os.makedirs(a.dir, exist_ok=True)
    bad = []
    for i in range(lo, hi + 1):
        am = amud_name(i); pdf = os.path.join(a.dir, am + '.pdf'); jpg = os.path.join(a.dir, am + '-000.jpg')
        if os.path.exists(jpg): continue
        if not os.path.exists(pdf):
            tmp = pdf + '.part'
            r = subprocess.run(['curl', '-sSL', '--retry', '3', '-A', 'Mozilla/5.0', '-o', tmp, '-w', '%{http_code} %{content_type}',
                                URL.format(slug=SLUG[a.tractate], amoud=am)], capture_output=True, text=True)
            code = r.stdout.strip()
            with open(tmp, 'rb') as f: head = f.read(5) if os.path.exists(tmp) else b''
            if r.returncode or head != b'%PDF-':
                bad.append(f'{am} ({code or r.stderr.strip()})'); os.path.exists(tmp) and os.remove(tmp); time.sleep(a.delay); continue
            os.replace(tmp, pdf); time.sleep(a.delay)
        subprocess.run(['pdfimages', '-j', pdf, os.path.join(a.dir, am)], check=True)
        if not os.path.exists(jpg): bad.append(f'{am} (pas d\'image JPEG dans le PDF)')
        print(am, flush=True)
    if bad: print('Échecs :', ', '.join(bad), file=sys.stderr); sys.exit(1)


if __name__ == '__main__':
    main()
