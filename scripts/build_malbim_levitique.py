#!/usr/bin/env python3
"""Importe le Malbim sur le Lévitique (Sefaria, Wikisource, domaine public).

Sur Sefaria, le Malbim sur le Lévitique suit le Sifra : paracha > siman > paragraphe,
sans adresse de verset. Chaque paragraphe commence par un lemme (« mots du verset : … »).
On rattache chaque paragraphe au verset qui contient le mieux ce lemme, en avançant
toujours dans l'ordre, paracha par paracha. Les paragraphes sans lemme reconnu
sont rattachés au verset du paragraphe précédent.
Écrit data/tanakh/malbim-levitique.json, met à jour counts-levitique.json (bit 2048)
et index.json. Usage : python3 scripts/build_malbim_levitique.py [--report]
"""
import json, os, re, sys, time, urllib.request, urllib.parse

D = os.path.join(os.path.dirname(__file__), '..', 'data', 'tanakh')
BIT = 2048
# (nom Sefaria, chapitre, verset de début) : début de chaque paracha
PARASHOT = [('Vayikra', 1, 1), ('Tzav', 6, 1), ('Shmini', 9, 1), ('Tazria', 12, 1), ('Metzora', 14, 1),
            ('Achrei Mot', 16, 1), ('Kedoshim', 19, 1), ('Emor', 21, 1), ('Behar', 25, 1), ('Bechukotai', 26, 3)]
WINDOW = 60
# Corrections faites à la main après relecture (début du paragraphe sans balises -> chapitre, verset).
# Le rattachement automatique reste la règle ; ceci ne corrige que les erreurs constatées.
OVERRIDES = [
    ('ואת כל החלב אשר על הקרב:', 3, 3), ('והנה במה שכתב "המכסה את הקרב"', 3, 3),
    ('ונשא השעיר עליו: מלת', 16, 22), ('ביד איש עתי המדברה: כבר אמר', 16, 22),
    ('מלבים: על מחבת בשמן', 6, 14), ('מלבי"ם: ויקח משה משמן המשחה ומן הדם', 8, 30),
    ('היה יכול לומר סתם "וראה הכהן"', 13, 3), ('יש הבדל בין שֵעָר ובין שַעֲרה', 13, 3),
    ('ואם בהרת לבנה היא. כבר באר', 13, 4),
    ('ועשה את האחד מן התורים מאשר תשיג ידו', 14, 30),
    ('ולאלה תטמאו וכולי לכל הבהמה', 11, 24),
    ('ויאמר משה אל אהרן ואל אלעזר וכולי', 10, 6),
    ('וכל כלי חרס: כבר בארנו זה (סדר צו', 11, 33), ('וכל כלי חרס: מלת "כל" מרבה', 11, 33),
    ('ספרא (מלבי"ם) פרשת אמור פרק טו: מלבד שבתות', 23, 38), ('ויוציאו את המקלל פירושו חוץ', 24, 23),
    ('איש איש: כפל השם יורה', 18, 6),
    ('איש איש כי יקלל:', 20, 9),
    ('ובארו שתפס לשון "קיאה"', 20, 22), ('מה שאמרו "ושמרתם ועשיתם"', 20, 22),
    ('וממה שכתב "אחרי נמכר גאולה תהיה לו"', 25, 48),
]

def get(url):
    for i in range(5):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)
        except Exception:
            time.sleep(2 * (i + 1))
    raise SystemExit('échec : ' + url)

MAQAF = chr(0x05BE)
MARKS = re.compile('[' + chr(0x0591) + '-' + chr(0x05C7) + ']')
NONHEB = re.compile('[^' + chr(0x05D0) + '-' + chr(0x05EA) + ' ]')
YHWH = ('\u05d4', '\u05d9\u05d4\u05d5\u05d4')  # ה / יהוה
PREFIXES = ('\u05d5', '\u05d4', '\u05d1', '\u05dc', '\u05de', '\u05db', '\u05e9',
            '\u05d5\u05d4', '\u05d5\u05d1', '\u05d5\u05dc')

def norm(s):
    s = re.sub(r'<[^>]+>', '', s).replace(MAQAF, ' ')
    s = NONHEB.sub(' ', MARKS.sub('', s))
    return s.split()

def plain(w):
    return w.replace('\u05d5', '').replace('\u05d9', '')

def same(a, b):
    if a == b or (a in YHWH and b in YHWH): return True
    if len(a) >= 3 and len(b) >= 3:
        # tolère les préfixes et les écritures plene/défective
        for p in PREFIXES:
            if a.startswith(p) and a[len(p):] == b: return True
            if b.startswith(p) and b[len(p):] == a: return True
        if plain(a) == plain(b): return True
    return False

def lemma(par):
    t = re.sub(r'<[^>]+>', '', par)
    i = t.find(':')
    j = t.find(' \u2013 ')  # certains paragraphes écrivent « mots du verset – commentaire »
    if 0 < j <= 100 and (i < 0 or i > 160 or j < i) and len(t[:j].split()) <= 12:
        i = j
    if i < 0 or i > 160: return []
    return [w for w in norm(t[:i]) if w not in ('\u05d5\u05db\u05d5\u05dc\u05d9', '\u05d5\u05d2\u05d5', '\u05d5\u05d2\u05d5\u05de\u05e8', '\u05d3', '\u05d4')] or norm(t[:i])

STOP = {'\u05d0\u05ea', '\u05d0\u05dc', '\u05db\u05d9', '\u05d0\u05e9\u05e8', '\u05e2\u05dc', '\u05dc\u05d0', '\u05d0\u05dd',
        '\u05d2\u05dd', '\u05d0\u05d5', '\u05d1\u05d5', '\u05dc\u05d5', '\u05dc\u05d4', '\u05e2\u05dd', '\u05de\u05df', '\u05d4\u05d5\u05d0'}

def score(lem, verse):
    ws = [w for w in lem if w not in STOP] or lem
    if not ws: return 0
    hit = sum(1 for w in ws if any(same(w, x) for x in verse))
    return hit / len(ws)

def main():
    report = '--report' in sys.argv
    lev = json.load(open(f'{D}/levitique.json'))
    verses = [[norm(v) for v in ch] for ch in lev['chapters']]
    counts = json.load(open(f'{D}/counts-levitique.json'))
    assert counts['order'][11] == 'malbim'
    out = [[[] for _ in ch] for ch in verses]
    flat = [(c, v) for c, ch in enumerate(verses) for v in range(len(ch))]
    weak = 0; total = 0; nolem = 0; moved = 0; fixed = 0
    for pi, (name, c0, v0) in enumerate(PARASHOT):
        ref = urllib.parse.quote(f'Malbim on Leviticus, {name}')
        he = get(f'https://www.sefaria.org/api/texts/{ref}?context=0&commentary=0&pad=0&version=hebrew')['he']
        start = flat.index((c0 - 1, v0 - 1))
        end = flat.index((PARASHOT[pi + 1][1] - 1, PARASHOT[pi + 1][2] - 1)) if pi + 1 < len(PARASHOT) else len(flat)
        pars = []
        for si, siman in enumerate(he):
            for par in ([siman] if isinstance(siman, str) else siman):
                if par and par.strip(): pars.append((si + 1, par.replace(chr(0x05C0), '').strip()))  # paseq : absent de la police Rachi
        m = end - start
        lems = [lemma(par) for _, par in pars]
        # score[i][j] : le paragraphe i parle-t-il du verset start+j ? (bruit < 0.5 ignoré)
        sc = [[(lambda x: x if x >= 0.5 else 0)(score(l, verses[flat[start + j][0]][flat[start + j][1]])) if l else 0
               for j in range(m)] for l in lems]
        # alignement monotone (programmation dynamique) : on maximise la somme des scores,
        # avec une légère pénalité par verset sauté pour ne pas courir devant le texte
        LAM = 0.02
        dp = [sc[0][j] - LAM * j for j in range(m)]
        back = []
        for i in range(1, len(pars)):
            nd, bk = [], []
            bestv, bestk = -1e9, 0
            for j in range(m):
                if dp[j] + LAM * j > bestv: bestv, bestk = dp[j] + LAM * j, j
                nd.append(sc[i][j] + bestv - LAM * j); bk.append(bestk)
            dp = nd; back.append(bk)
        j = max(range(m), key=lambda x: dp[x])
        path = [j]
        for bk in reversed(back):
            j = bk[j]; path.append(j)
        path.reverse()
        # Réparation locale : le Malbim ne suit pas toujours l'ordre des versets (il revient parfois sur
        # un verset plus haut). Un paragraphe dont le lemme (3 mots ou plus ; 2 mots si un seul verset voisin convient) est absent du verset retenu
        # mais présent presque entièrement dans un verset voisin (±30) est déplacé vers le plus proche.
        for i, lem in enumerate(lems):
            nw = len([w for w in lem if w not in STOP])
            if nw < 2 or sc[i][path[i]] >= 0.5: continue
            cand = [(abs(j - path[i]), j) for j in range(max(0, path[i] - 30), min(m, path[i] + 31))
                    if score(lem, verses[flat[start + j][0]][flat[start + j][1]]) >= 0.8]
            if cand and (nw >= 3 or len(cand) == 1):
                path[i] = min(cand)[1]; moved += 1
        for i, (si, par) in enumerate(pars):
            txt = re.sub(r'<[^>]+>', '', par)
            for pref, oc, ov in OVERRIDES:
                if txt.startswith(pref) and start <= flat.index((oc - 1, ov - 1)) < end:
                    path[i] = flat.index((oc - 1, ov - 1)) - start; fixed += 1
        for i, ((si, par), lem) in enumerate(zip(pars, lems)):
            total += 1
            j = path[i]
            if not lem: nolem += 1
            if sc[i][j] == 0:
                weak += 1
                if report: print('FAIBLE', name, si, ' '.join(lem)[:60])
            c, v = flat[start + j]
            out[c][v].append(par)
    doc = {'v': 1, 'id': 'levitique', 'commentator': 'malbim', 'edition': 'Malbim on Vayikra – Wikisource',
           'license': 'Public Domain',
           'source': 'Sefaria : Malbim on Leviticus, version « Malbim on Vayikra – Wikisource » (Public Domain), rattaché aux versets par correspondance des lemmes',
           'chapters': out}
    json.dump(doc, open(f'{D}/malbim-levitique.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for c, ch in enumerate(out):
        for v, x in enumerate(ch):
            counts['chapters'][c][v] = (counts['chapters'][c][v] | BIT) if x else (counts['chapters'][c][v] & ~BIT)
    json.dump(counts, open(f'{D}/counts-levitique.json', 'w'), separators=(',', ':'))
    idx = json.load(open(f'{D}/index.json'))
    for b in idx['books']:
        if b['id'] == 'levitique': b['malbim'] = True
    json.dump(idx, open(f'{D}/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('paragraphes', total, '| sans lemme', nolem, '| rattachés au verset précédent', weak, '| déplacés', moved, '| corrigés à la main', fixed,
          '| versets couverts', sum(1 for ch in out for x in ch if x), '/', len(flat))

main()
