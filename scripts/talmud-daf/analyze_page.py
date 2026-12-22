#!/usr/bin/env python3
"""Plan de mise en page d'une page du Talmud (tsourat ha-daf) à partir de son scan.

Usage : python3 scripts/talmud-daf/analyze_page.py <scan> <traité> <amoud, ex. 3a> [--out fichier.json] [--report détail.json] [--force]

Le scan ne sert qu'ici, hors de l'application : on en tire, pour la Guémara (G), Rachi (R) et Tossafot (T), la liste des lignes imprimées
(position verticale, bords gauche et droit) et, pour chaque ligne, l'indice du premier mot de NOS textes (data/talmud/) qui s'y trouve.
L'application recompose alors la page avec ces textes, ligne par ligne : mêmes colonnes, mêmes fins de ligne, même longueur de ligne.
Seul ce plan (quelques Ko par page) est livré, jamais l'image.

Méthode :
1. Géométrie : gouttières verticales -> colonnes ; lignes détectées colonne par colonne ; une ligne qui franchit une gouttière n'est gardée
   entière que si l'écriture est la même des deux côtés et le blanc étroit ; sous la Guémara, deux demi-colonnes côte à côte restent séparées.
2. Lecture (ocr_align.py) : chaque ligne est lue par Tesseract (modèle hébreu) ; l'écriture Rachi est lue avec des confusions régulières,
   corrigées par la table ocr_equiv.json.
3. Alignement lettre à lettre des lignes lues sur nos textes, avec sauts (un commentaire rangé ailleurs dans nos données que sur l'imprimé),
   puis ajustement de chaque coupure sur les lettres lues et, en second, sur la largeur de la ligne.
4. Contrôle : la part de lettres non concordantes, ligne par ligne, décide si le plan est livré (sinon, repli sur la reconstruction).
5. D'une page à l'autre (check_coverage.py, sur tous les plans d'un traité) : chaque mot doit être affiché une fois et une seule.
Chaîne complète pour un traité : fetch_scans.py (scans, hors dépôt), analyze_page.py sur chaque amoud, puis check_coverage.py --reconcile --prune (dans le dossier des plans et des rapports --report).
Dépendances : tesseract avec le modèle heb (paquets tesseract-ocr, tesseract-ocr-heb), numpy, scipy, opencv-python-headless, fonttools,
brotli, edlib.
"""
import argparse, copy, json, os, re, subprocess, sys, tempfile
import cv2, numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
from fontTools.ttLib import TTFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ocr_align

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONTDIR = os.path.join(ROOT, 'assets', 'fonts', 'torah')
FONTS = {'G': 'frank-ruhl-libre-400.woff2', 'R': 'rashi-imprime-400.woff2', 'T': 'rashi-imprime-400.woff2', 'B': 'frank-ruhl-libre-700.woff2'}
DATA = {'G': '', 'R': 'rashi-', 'T': 'tosafot-'}
CROP = (50, 1444, 0, 968)          # lignes y0:y1, colonnes x0:x1 du scan Torah-Box (980 x 1444) : sans le bandeau du haut
THR = {'G': 3, 'R': 2, 'T': 2}     # écart (px) qui sépare deux mots
HALF = {'G': 8, 'R': 6, 'T': 6}    # demi-hauteur de bande de ligne (px)

# ------------------------------------------------------------------ texte
NIKUD = re.compile(r'[\u0591-\u05C7]')

def styled_chars(raw):
    """Les caractères d'une chaîne avec leur gras : <b>…</b> (mot commenté, mots d'ouverture) ; les autres balises sont ignorées. Sans voyelles ni accents."""
    out = []; bold = False
    for part in re.split(r'(<[^>]+>)', raw):
        if part.startswith('<') and part.endswith('>'):
            tag = part.strip('<>/ ').lower()
            if tag == 'b': bold = not part.startswith('</')
        else:
            for c in NIKUD.sub('', part): out.append((c, bold))
    return out

def page_tokens(stream, tractate, page):
    """Les mots d'un flux (G, R ou T) pour un amoud, avec leur gras : [(texte, gras)]. Même découpage que js/app/talmud-daf.js (talmudDafTokens) :
    les chaînes du flux mises bout à bout, séparées par une espace, coupées aux espaces."""
    book = json.load(open(os.path.join(ROOT, 'data', 'talmud', DATA[stream] + tractate + '.json'), encoding='utf-8'))
    chars = []
    def walk(x):
        if isinstance(x, str):
            if chars: chars.append((' ', False))
            chars.extend(styled_chars(x))
        else:
            for i in x: walk(i)
    walk(book['pages'][page])
    toks = []; cur = []
    for c, b in chars + [(' ', False)]:
        if c.isspace():
            if cur: toks.append((''.join(t[0] for t in cur), sum(1 for t in cur if t[1]) * 2 > len(cur))); cur = []
        else: cur.append((c, b))
    return toks

def ext_tokens(stream, tractate, page, margin):
    """Les mots de l'amoud, précédés de la fin de l'amoud précédent et suivis du début du suivant (≤ `margin` mots) : sur la page imprimée, Rachi et Tossafot
    débordent d'une page à l'autre, alors que nos données sont rangées par amoud. Renvoie (mots, indice du premier mot de l'amoud, nombre de mots de l'amoud)."""
    cur = page_tokens(stream, tractate, page)
    try: prev = page_tokens(stream, tractate, page - 1) if page > 0 else []
    except (IndexError, KeyError): prev = []
    try: nxt = page_tokens(stream, tractate, page + 1)
    except (IndexError, KeyError): nxt = []
    prev = prev[-margin:] if margin else []; nxt = nxt[:margin]
    return prev + cur + nxt, len(prev), len(cur)

# ------------------------------------------------------------------ polices
_metrics = {}
def metrics(stream):
    if stream not in _metrics:
        t = TTFont(os.path.join(FONTDIR, FONTS[stream])); cmap = t.getBestCmap(); hm = t['hmtx']; upm = t['head'].unitsPerEm
        m = {chr(c): hm[cmap[c]][0] / upm for c in range(0x5D0, 0x5EB) if c in cmap}
        for ch in '.:,;\'"()-–': 
            if ord(ch) in cmap: m[ch] = hm[cmap[ord(ch)]][0] / upm
        _metrics[stream] = m
    return _metrics[stream]
DROP = '!?״“”"'
def pred_width(stream, tok):
    w, bold = tok
    m = metrics('B' if bold and stream != 'G' else stream); tot = 0
    for c in w:
        if c in DROP: continue
        tot += m.get(c, 0.45 if '\u05D0' <= c <= '\u05EA' else 0.25)
    return max(tot, 0.15)

# ------------------------------------------------------------------ image
def load(path):
    im = cv2.imread(path, 0)
    if im is None: sys.exit('scan illisible : ' + path)
    y0, y1, x0, x1 = CROP
    im = im[y0:y1, x0:x1]
    return im, (im < 150).astype(np.uint8)

def white_cols(ink, y0, y1, minw=4):
    p = ink[y0:y1].sum(0); out = []; s = None
    for x, v in enumerate(p):
        if v == 0 and s is None: s = x
        if v > 0 and s is not None:
            if x - s >= minw: out.append((s, x))
            s = None
    return out

def find_lines(ink, x0, x1, y0, y1, sigma=1.3, pmin=10, pmax=26):
    if y1 - y0 < 3 * pmin or x1 - x0 < 8: return []
    prof = ink[y0:y1, x0:x1].sum(1).astype(float)
    sm = gaussian_filter1d(prof, sigma)
    a = sm - sm.mean(); ac = np.correlate(a, a, 'full')[len(a) - 1:]; ac /= ac[0] if ac[0] else 1
    hi = min(pmax, len(ac) - 1)
    pitch = pmin + int(np.argmax(ac[pmin:hi + 1])) if hi > pmin else pmin
    pk, _ = find_peaks(sm, distance=max(6, int(pitch * 0.7)), prominence=0.12 * sm.max())
    return [y0 + int(p) for p in pk]

def extent(ink, x0, x1, yc, half):
    cols = np.where(ink[max(0, yc - half):yc + half + 1, x0:x1].sum(0) > 0)[0]
    return None if len(cols) == 0 else (x0 + int(cols[0]), x0 + int(cols[-1]) + 1)

def blobs(ink, x0, x1, yc, half, thr):
    p = ink[max(0, yc - half):yc + half + 1, x0:x1].sum(0) > 0
    runs = []; s = None
    for x, v in enumerate(p):
        if v and s is None: s = x
        if (not v) and s is not None: runs.append((x0 + s, x0 + x)); s = None
    if s is not None: runs.append((x0 + s, x0 + len(p)))
    if not runs: return []
    out = [list(runs[0])]
    for (a, b), (c, d) in zip(runs, runs[1:]):
        if c - b >= thr: out.append([c, d])
        else: out[-1][1] = d
    return [tuple(b) for b in out]

# ------------------------------------------------------------------ géométrie d'une page régulière (3 colonnes)
# Gabarit des gouttières (centres, en px du scan recadré) : marge | colonne | Guémara | colonne | marge ; le décalage d'un scan à l'autre est de quelques px.
TEMPLATE = {'a': [173, 363, 648, 840], 'b': [143, 333, 621, 808]}
SLOT_W = [13, 22, 22, 13]

def find_gutters(ink, side):
    """Les quatre gouttières verticales de la page. Une gouttière peut être masquée dans une tranche de la page (un commentaire déborde) :
    on les cherche dans plusieurs tranches, puis on complète au gabarit (décalé de la médiane des écarts constatés)."""
    tpl = TEMPLATE[side]; found = [[] for _ in tpl]
    for y0, y1 in ((150, 450), (450, 800), (800, 1100), (100, 300), (300, 600)):
        p = ink[y0:y1].sum(0) / (y1 - y0); s = None
        for x, v in enumerate(p):
            if v < 0.012 and s is None: s = x
            if v >= 0.012 and s is not None:
                if x - s >= 5 and s > 40:
                    c = (s + x) / 2
                    k = min(range(4), key=lambda i: abs(c - tpl[i]))
                    if abs(c - tpl[k]) <= 26: found[k].append((s, x))
                s = None
    offs = [np.mean([(a + b) / 2 - tpl[k] for a, b in f]) for k, f in enumerate(found) if f]
    if len(offs) < 2: raise SystemExit('page non régulière : gouttières introuvables')
    off = float(np.median(offs)); g = []; missing = []
    for k, f in enumerate(found):
        if f:
            f = sorted(f, key=lambda w: -(w[1] - w[0]))[0]
            g.append(f)
        else:
            c = tpl[k] + off; g.append((int(c - SLOT_W[k] / 2), int(c + SLOT_W[k] / 2))); missing.append(k)
    return g

def regular_geometry(ink, side):
    """Pages courantes : marge | Tossafot | Guémara | Rachi | marge, séparées par quatre gouttières. Rachi est du côté de la reliure :
    à droite pour une page a (recto), à gauche pour une page b."""
    g = find_gutters(ink, side)
    gut = cv2.morphologyEx((1 - ink).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (4, 48)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(gut, connectivity=4)
    comps = [(st[i, 0], st[i, 0] + st[i, 2], st[i, 1], st[i, 1] + st[i, 3]) for i in range(1, n) if st[i, 3] >= 120 and st[i, 2] <= 40 and 60 < st[i, 0] < 960]
    def comp_near(x):
        c = [k for k in comps if k[0] <= x <= k[1] + 2]
        return max(c, key=lambda k: k[3] - k[2]) if c else None
    return {'g': g, 'cTG': comp_near(g[1][0] + 5), 'cGR': comp_near(g[2][0] + 5), 'cCenter': [k for k in comps if 480 <= k[0] <= 520]}

def body_end(ink, x0, x1, y0, y1):
    """Fin du texte courant : la bande de petites notes du bas a un pas de lignes nettement plus court (≈ 11 px contre 16 à 20)."""
    prof = gaussian_filter1d(ink[y0:y1, x0:x1].sum(1).astype(float), 1.0)
    pk, _ = find_peaks(prof, distance=8, prominence=0.12 * prof.max())
    ys = [y0 + int(q) for q in pk]
    for i in range(1, len(ys) - 1):
        if ys[i] - ys[i - 1] < 14.5 and ys[i + 1] - ys[i] < 14.5: return ys[i - 1] + 4
    return (ys[-1] + 4) if ys else y1

def runs_of(p, gap, slots=(), big=26):
    """Plages d'encre d'un profil. Un écart de moins de `gap` px est toujours comblé (espace entre mots) ; un écart plus grand ne coupe la ligne
    que s'il tombe dans une gouttière (`slots`) : une ligne justifiée peut avoir de larges espaces entre ses mots."""
    runs = []; s0 = None
    for x, v in enumerate(p):
        if v and s0 is None: s0 = x
        if (not v) and s0 is not None: runs.append([s0, x]); s0 = None
    if s0 is not None: runs.append([s0, len(p)])
    out = []
    for r in runs:
        if out:
            e, st = out[-1][1], r[0]; d = st - e
            ov = max([min(st, b2) - max(e, a2) for a2, b2 in slots] + [0])
            if d < gap or (d < big and ov < 0.6 * d): out[-1][1] = r[1]; continue
        out.append(r)
    return out

def span_at(ink, y, e0, e1, lo, hi, slots=(), gap=11, half=6):
    """Étendue réelle de la ligne dont un fragment [e0, e1] se trouve dans une colonne : elle peut franchir les gouttières (ligne large)."""
    p = ink[max(0, y - half):y + half + 1, lo:hi].sum(0) > 0
    best = None; bo = 0
    for a, b in runs_of(p, gap, [(u - lo, v - lo) for u, v in slots]):
        o = min(b, e1 - lo) - max(a, e0 - lo)
        if o > bo: bo = o; best = (lo + a, lo + b)
    return best

def comp_height(ink, y, x0, x1):
    """Hauteur médiane des lettres de la ligne : ≈ 10 px pour la Guémara (écriture carrée), ≈ 8 px pour Rachi et Tossafot."""
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink[y - 8:y + 9, x0:x1], connectivity=8)
    h = [st[i, 3] for i in range(1, n) if st[i, 4] > 6 and 2 <= st[i, 1] + st[i, 3] / 2 <= 14]
    return float(np.median(h)) if len(h) >= 4 else None

def strip_lines(ink, x0, x1, y0, y1):
    if y1 - y0 < 40 or x1 - x0 < 12: return []
    prof = ink[y0:y1, x0:x1].sum(1).astype(float)
    if prof.max() <= 0: return []
    sm = gaussian_filter1d(prof, 1.3)
    pk, _ = find_peaks(sm, distance=11, prominence=0.18 * sm.max())
    return [y0 + int(q) for q in pk]

_cc = {}
def frag_height(ink, y, x0, x1):
    """Hauteur médiane des lettres d'un fragment de ligne, mesurée sur les composantes entières (non tronquées par une fenêtre),
    autour du pic d'encre propre au fragment (deux colonnes voisines n'ont pas le même pas de lignes)."""
    if id(ink) not in _cc: _cc.clear(); _cc[id(ink)] = cv2.connectedComponentsWithStats(ink, connectivity=8)
    n, lab, st, cen = _cc[id(ink)]
    if x1 - x0 < 6: return None
    p = ink[max(0, y - 6):y + 7, x0:x1].sum(1)
    yc = max(0, y - 6) + int(np.argmax(p))
    m = (np.abs(cen[:, 1] - yc) <= 5) & (cen[:, 0] >= x0) & (cen[:, 0] < x1) & (st[:, 4] > 6) & (st[:, 3] < 30); m[0] = False
    hs = st[m, 3]
    return float(np.median(hs)) if len(hs) >= 4 else None

def word_gap(ink, y, x0, x1):
    """Espace médian entre les mots d'un fragment de ligne (blancs de plus de 8 px), 0 s'il n'y en a pas."""
    xs = np.where(ink[y - 6:y + 7, x0:x1].sum(0) > 0)[0]
    gaps = sorted(int(b - a) for a, b in zip(xs[:-1], xs[1:]) if b - a > 8)
    return gaps[len(gaps) // 2] if gaps else 0

def cut_at_gutters(ink, y, sp, e, g, slot_open):
    """Une ligne prolongée au-delà d'une gouttière (Guémara | commentaire) n'est gardée entière que si l'écriture est la même des deux côtés
    (hauteur des lettres : ≈ 10 px pour la Guémara, ≈ 8 px pour Rachi et Tossafot). Sinon on coupe à la gouttière : ce sont deux lignes voisines,
    l'une de Guémara, l'autre de commentaire. Si la hauteur ne peut pas être mesurée (fragment trop court), la gouttière coupe sauf si du texte
    la traverse dans cette zone de la page."""
    a, b = sp
    for k in (1, 2):
        s0, s1 = g[k]
        if not (a < s0 and b > s1): continue
        # le blanc réel de la ligne à l'endroit de la gouttière (le plus long, d'au moins 7 px) ; sans blanc, du texte traverse la gouttière
        lo_, hi_ = max(a, s0 - 8), min(b, s1 + 8)
        empty = ink[y - 5:y + 6, lo_:hi_].sum(0) == 0; best = (0, 0); st = None
        for x, v in enumerate(list(empty) + [False]):
            if v and st is None: st = x
            if not v and st is not None:
                if x - st > best[1] - best[0]: best = (st, x)
                st = None
        if best[1] - best[0] < 7: continue
        c0, c1 = lo_ + best[0], lo_ + best[1]
        mid = (e[0] + e[1]) / 2
        own, other = ((c1, b), (a, c0)) if mid >= c1 else ((a, c0), (c1, b))
        h1, h2 = frag_height(ink, y, *own), frag_height(ink, y, *other); gap = c1 - c0
        if h1 is not None and h2 is not None:
            # un blanc de 16 px ou plus est la gouttière (les lignes justifiées s'étirent par les lettres), sauf dans une ligne dont les espaces
            # entre mots sont aussi larges (dernière ligne très étirée qui passe sous un commentaire fini, ex. Chabbath 38b)
            wg1, wg2 = word_gap(ink, y, *own), word_gap(ink, y, *other)
            same = abs(h1 - h2) < 1.5 and (gap < 16 or min(h1, h2) >= 9.5 and min(wg1, wg2) >= 13 and abs(wg1 - wg2) <= 3 and gap <= max(wg1, wg2) + 3)
        else: same = gap < 16 and slot_open(k - 1)    # slot_open compte les gouttières de commentaire à partir de 0
        if not same: a, b = own
    # bords réels : sans les blancs de la gouttière
    cols = np.where(ink[max(0, y - 6):y + 7, a:b].sum(0) > 0)[0]
    return (a + int(cols[0]), a + int(cols[-1]) + 1) if len(cols) else sp

def two_means(vals):
    c0, c1 = min(vals), max(vals)
    for _ in range(20):
        a = [v for v in vals if abs(v - c0) <= abs(v - c1)]; b = [v for v in vals if abs(v - c0) > abs(v - c1)]
        if not a or not b: break
        n0, n1 = float(np.mean(a)), float(np.mean(b))
        if (n0, n1) == (c0, c1): break
        c0, c1 = n0, n1
    return c0, c1

def uncovered(ink, out, info, frames, y_top):
    """Encre du corps de page qu'aucune ligne du plan ne couvre : lettres (composantes entières, pas de pixels : une hampe de ל qui dépasse de
    sa ligne n'est pas comptée) dont le centre n'est dans aucune ligne, entre la première et la dernière ligne du plan, hors marges. Renvoie les
    rangées de 14 px qui en ont au moins 8 sur au moins 60 px : (y, x0, x1, nombre)."""
    g = info['g']
    ally = [l[0] for s in 'GRT' for l in out['streams'][s]['lines']]
    if not ally: return []
    y0, y1 = max(y_top, min(ally) - 10), min(info['yb'] + 8, max(ally) + 10)
    m = np.zeros(ink.shape, bool)
    for s in 'GRT':
        for l in out['streams'][s]['lines']:
            y, a, b = l[:3]; h = l[5] if len(l) > 5 else 0
            m[max(0, y - 9 - h):y + 10, max(0, a - 4):b + 5] = True
    for f in frames: m[f[1] - 4:f[3] + 5, f[0] - 10:f[2] + 11] = True
    n, lab, st, cen = cv2.connectedComponentsWithStats((ink > 0).astype(np.uint8), connectivity=8)
    rows = {}
    for i in range(1, n):
        cx, cy = int(cen[i][0]), int(cen[i][1])
        if st[i][4] < 8 or st[i][3] < 4 or not (y0 <= cy < y1 and g[0][1] < cx < g[3][0]) or m[cy, cx]: continue
        rows.setdefault(cy // 14, []).append((int(st[i][0]), int(st[i][0] + st[i][2])))
    return [(k * 14, min(a for a, _ in v), max(b for _, b in v), len(v)) for k, v in sorted(rows.items())
            if len(v) >= 8 and max(b for _, b in v) - min(a for a, _ in v) >= 60]

def split_groups(ink, info):
    """Une ligne d'un bloc pleine largeur qui porte en fait les deux commentaires côte à côte, séparés par un blanc trop étroit pour une gouttière
    (ex. Pessa'him 40a, 32a : première ligne, Tossafot à gauche et Rachi à droite, 18 px entre les deux, rangée entière dans Tossafot) : si les
    lignes des deux colonnes juste au-dessous ou au-dessus (25 px) laissent entre elles un couloir, et que la ligne y a un blanc d'au moins
    12 px (plus qu'entre deux mots), elle est coupée là ; chaque moitié rejoint sa colonne. Rend le nombre de lignes coupées."""
    cut = 0
    for gi, grp in enumerate(info['groups']):
        keep = []
        for l in grp:
            y, a, b = l[0], l[1], l[2]
            L = [m for m in info['left'] if 0 < abs(m[0] - y) <= 25]; R = [m for m in info['right'] if 0 < abs(m[0] - y) <= 25]
            if not L or not R: keep.append(l); continue
            xe, xs = max(m[2] for m in L), min(m[1] for m in R)
            if xs - xe < 8 or not (a < xe - 40 and b > xs + 40): keep.append(l); continue
            prof = ink[max(0, y - 6):y + 5, xe - 6:xs + 6].sum(0); best = None; k = 0
            while k < len(prof):
                if prof[k] == 0:
                    j = k
                    while j < len(prof) and prof[j] == 0: j += 1
                    if best is None or j - k > best[1] - best[0]: best = (k, j)
                    k = j
                else: k += 1
            if not best or best[1] - best[0] < 12: keep.append(l); continue
            x0, x1 = xe - 6 + best[0], xe - 6 + best[1]
            lw, rw = type(l)([y, a, x0] + list(l[3:])), type(l)([y, x1, b] + list(l[3:]))
            info['left'].append(lw); info['right'].append(rw); info.setdefault('cuts', []).append((l, lw, rw)); cut += 1
        info['groups'][gi] = keep
    info['left'].sort(); info['right'].sort()
    keep = [i for i, g in enumerate(info['groups']) if g]
    info['groups'] = [info['groups'][i] for i in keep]; info['defaults'] = [info['defaults'][i] for i in keep]
    return cut

def extend_lines(ink, lines, g, frames, cls, maxgap=26):
    """Prolonge chaque ligne (de chaque flux) à gauche et à droite sur l'encre contiguë de sa bande (blanc ≤ maxgap px), dans le corps de page,
    sans entrer dans la boîte d'une autre ligne ni d'un cadre."""
    boxes = [(l[0], l[1], l[2], s, k) for s in 'GRT' for k, l in enumerate(lines[s])]
    lo, hi = g[0][1] + 1, g[3][0]
    def blocked(y, x, me):
        if any(f[1] - 4 <= y <= f[3] + 4 and f[0] - 10 <= x <= f[2] + 10 for f in frames): return True
        return any(abs(by - y) <= 9 and a - 3 <= x <= b + 3 for by, a, b, s, k in boxes if (s, k) != me)
    out = {s: [] for s in 'GRT'}
    for s in 'GRT':
        for k, (y, a, b) in enumerate(lines[s]):
            col = ink[y - 5:y + 6].sum(0) > 0
            na, nb = a, b
            x = a - 1; gap = 0
            while x > lo and not blocked(y, x, (s, k)):
                if col[x]: na = x; gap = 0
                else:
                    gap += 1
                    if gap > maxgap: break
                x -= 1
            x = b; gap = 0
            while x < hi and not blocked(y, x, (s, k)):
                if col[x]: nb = x + 1; gap = 0
                else:
                    gap += 1
                    if gap > maxgap: break
                x += 1
            # assez d'encre pour être du texte (au moins un mot), pas une tache ni une lettre d'une ligne voisine
            if a - na < 30: na = a
            if nb - b < 30: nb = b
            # et de la même écriture que le flux : lettres de Guémara pour la Guémara, de commentaire pour Rachi et Tossafot (ex. Chabbath 35b :
            # sinon une ligne de Rachi s'étend sur la dernière ligne de la Guémara, à côté)
            want = cls[1] if s == 'G' else cls[0]
            for side_ in (0, 1):
                fa, fb = (na, a) if side_ == 0 else (b, nb)
                if fb - fa < 30: continue
                h = frag_height(ink, y, fa, fb)
                # la ligne du même flux juste au-dessus ou juste au-dessous couvre déjà ce morceau : c'est la suite de la ligne, quelle que soit la
                # hauteur mesurée (encre pâle, lettres cassées en morceaux : ex. Chabbath 38b)
                nb_ = [m for m in lines[s] if 0 < abs(m[0] - y) <= 25 and m[1] <= fa + 6 and m[2] >= fb - 6]
                if (h is None or abs(h - want) > 1.0) and not nb_:
                    if side_ == 0: na = a
                    else: nb = b
            if (na, nb) != (a, b): print(s, 'ligne %d prolongée : %d-%d -> %d-%d' % (y, a, b, na, nb), file=sys.stderr)
            out[s].append((y, na, nb))
    return out

def header_end(ink):
    """Bas du titre courant (« יציאות השבת פרק ראשון שבת », numéro de page) : la première bande d'encre du haut de la colonne centrale, de 12 à
    30 px de haut (au-delà, les jambages du titre touchent la première ligne de texte, ex. Chabbath 12a). 53 si on ne la trouve pas."""
    prof = ink[0:120, 330:640].sum(1); top = None
    for y in range(len(prof)):
        if prof[y] and top is None: top = y
        if not prof[y] and top is not None:
            if y - top >= 12: return min(y, top + 30)
            top = None
    return 53

class Abandon(Exception):
    """Page dont le plan ne peut pas être juste, reconnue tôt : on s'arrête sans écrire de plan (la page reste en reconstruction)."""


def extract_lines(ink, side):
    """Toutes les lignes du corps de la page, sans supposer la forme de la page : lignes détectées colonne par colonne (gauche, centre, droite ;
    en haut, deux moitiés), étendue réelle de chaque ligne (une ligne peut franchir les gouttières), puis classement :
    ligne contenue dans la colonne de gauche / de droite = commentaire de ce côté ; dans la colonne centrale = Guémara ;
    ligne qui franchit une gouttière = Guémara si ses lettres sont hautes (≈ 10 px), commentaire sinon (≈ 8 px)."""
    g = find_gutters(ink, side)
    lo, hi = g[0][1] + 1, g[3][0]; mid = (g[1][1] + g[2][0]) // 2; yfoot = 1290
    y0 = header_end(ink) + 3                     # sous le titre courant (sa hauteur varie d'un scan à l'autre)
    ys = np.where(ink[y0:400, mid - 6:mid + 6].sum(1) > 0)[0]
    y_g0 = y0 + int(ys[0]) if len(ys) else 130
    slots = [(g[1][0] - 3, g[1][1] + 3), (g[2][0] - 3, g[2][1] + 3), (mid - 9, mid + 9)]
    slot_ink = [ink[:, g[k][0] + 3:g[k][1] - 3].sum(1) >= 2 for k in (1, 2)]
    def slot_open(k, y): return int(slot_ink[k][max(0, y - 22):y + 23].sum()) >= 6
    # les bandes du haut et celles des colonnes se recouvrent de 10 px de part et d'autre de leur limite : une ligne centrée sur la limite n'était
    # vue par aucune (un pic de profil au bord d'une bande n'est pas détecté), ex. Erouvin 17a « כל גגות (לקמן ד׳ צג:) ומיהו היכא », juste au-dessus
    # de la première ligne de Guémara. Une ligne vue dans les deux bandes n'est gardée qu'une fois (doublons ci-dessous).
    strips = [('top', (lo, mid - 8), y0, y_g0 + 6), ('top', (mid + 8, hi), y0, y_g0 + 6),
              ('L', (lo, g[1][0] + 2), y_g0 - 14, yfoot), ('C', (g[1][1] - 2, g[2][0] + 2), y_g0 - 4, yfoot), ('R', (g[2][1] - 2, hi), y_g0 - 14, yfoot)]
    found = []
    for kind, (x0, x1), ya, yb in strips:
        for y in strip_lines(ink, x0, x1, ya, yb):
            e = extent(ink, x0, x1, y, 7)
            if not e or e[1] - e[0] < 18: continue
            if kind == 'top':
                sp = span_at(ink, y, e[0], e[1], lo, hi, [slots[k] for k in (0, 1) if not slot_open(k, y)] + [slots[2]])
            else:
                sp = span_at(ink, y, e[0], e[1], lo, hi, [])
                if sp: sp = cut_at_gutters(ink, y, sp, e, g, lambda k: slot_open(k, y))
            if sp: found.append([y, sp[0], sp[1], kind, 1 if x1 == mid - 8 else 0])
    found.sort()
    out = []
    for y, a, b, kind, left in found:
        dup = False
        for o in out:
            inter = min(b, o[2]) - max(a, o[1])
            if abs(o[0] - y) <= 9 and inter > 0.6 * min(b - a, o[2] - o[1]):
                dup = True
                if b - a > o[2] - o[1]: o[1], o[2] = a, b
                break
        if not dup: out.append([y, a, b, kind, left])
    # fin du texte courant : au-delà, la bande de petites notes (pas de lignes ≈ 11 px au lieu de 16 à 20) est ignorée
    yb = y_g0
    for kd in 'LCR':
        ys_k = sorted(l[0] for l in out if l[3] == kd and l[0] > y_g0 + 100)
        end = ys_k[-1] if ys_k else y_g0
        for i in range(1, len(ys_k) - 1):
            if ys_k[i] - ys_k[i - 1] < 14.5 and ys_k[i + 1] - ys_k[i] < 14.5: end = ys_k[i - 1]; break
        yb = max(yb, end)
    hs_all = {id(l): comp_height(ink, l[0], l[1], l[2]) for l in out}
    # petites notes de bas de page : lettres de ≈ 5 px (ou ≤ 6,2 px à interligne serré, < 14,5 px), jusqu'au bas de la colonne (au moins 3 lignes,
    # dont 80 % petites à partir de la première). Une ligne de texte courant mesurée à 5,5-6 px garde son interligne de ≈ 16 px (ex. Chabbath 106b).
    # Des lignes du texte courant mesurées petites ici et là (scan à l'encre pâle, ex. Chabbath 3b) ne marquent pas la fin du texte.
    for kd in set(l[3] for l in out):
        col = [(l[0], hs_all[id(l)]) for l in sorted(out) if l[3] == kd and l[0] > y_g0 + 300]
        sm = [h is not None and (h <= 5.0 or h <= 6.2 and any(0 < abs(col[j][0] - y) < 14.5 for j in (i - 1, i + 1) if 0 <= j < len(col)))
              for i, (y, h) in enumerate(col)]
        for i in range(len(col)):
            rest = sm[i:]
            if sm[i] and len(rest) >= 3 and sum(rest) >= 0.8 * len(rest): yb = min(yb, col[i][0] - 6); break
    lines = [l for l in out if l[0] <= yb + 3 and l[2] - l[1] >= 18]
    hs = [hs_all[id(l)] for l in lines]
    known = [h for h in hs if h and h >= 6.5]
    cg, cc = two_means(known)                                   # classes de hauteur : commentaire (petit), Guémara (grand)
    cmin, cgem = min(cg, cc), max(cg, cc)
    thr = (cmin + cgem) / 2 if cgem - cmin >= 1.0 else 99
    # seuil d'après des lignes sûres : Guémara = lignes de la colonne centrale qui ne franchissent aucune gouttière ; commentaire = colonnes latérales et blocs du haut
    def crosses(a, b): return (a <= g[1][0] + 4 and b >= g[1][1] - 4) or (a <= g[2][0] + 4 and b >= g[2][1] - 4)
    sure_g = [h for l, h in zip(lines, hs) if h and l[3] == 'C' and not crosses(l[1], l[2])]
    sure_c = [h for l, h in zip(lines, hs) if h and (l[3] in 'LR' or l[3] == 'top') and not crosses(l[1], l[2]) and h >= 6.5]
    if len(sure_g) >= 5 and len(sure_c) >= 5 and np.median(sure_g) - np.median(sure_c) >= 1.0:
        cgem, cmin = float(np.median(sure_g)), float(np.median(sure_c)); thr = (cgem + cmin) / 2
    G, left_c, right_c, wide_c = [], [], [], []
    last_cls = None
    # étendue verticale de la Guémara : de sa première à sa dernière ligne sûre (colonne centrale sans franchir de gouttière, ou lettres hautes) ;
    # une ligne large qui s'y trouve est de la Guémara, quelle que soit la hauteur mesurée de ses lettres (seuls les commentaires du haut et du bas sont larges hors de cette zone)
    sure_y = [l[0] for l, h in zip(lines, hs) if l[3] == 'C' and not crosses(l[1], l[2]) and h is not None and h >= thr] + \
             [l[0] for l, h in zip(lines, hs) if crosses(l[1], l[2]) and h is not None and h >= thr + 0.5]
    first_g, last_g = (min(sure_y), max(sure_y)) if sure_y else (0, 0)
    for (y, a, b, kind, lf), h in zip(lines, hs):
        crossing = (a <= g[1][0] + 4 and b >= g[1][1] - 4) or (a <= g[2][0] + 4 and b >= g[2][1] - 4)
        if kind == 'top': (left_c if lf else right_c).append((y, a, b)); continue
        if h is not None and h > cgem + 2.5: continue                        # titre de chapitre, « Hadran » : pas dans nos textes
        if kind == 'C' and not crossing: G.append((y, a, b))
        elif crossing:
            if first_g <= y <= last_g: cls = 'G'
            elif h is None: cls = last_cls or 'G'
            elif abs(h - thr) < 0.5 and last_cls: cls = last_cls         # hauteur ambiguë : même classe que la ligne large précédente
            else: cls = 'G' if h >= thr else 'C'
            last_cls = cls
            (G if cls == 'G' else wide_c).append((y, a, b))
        else: (left_c if kind == 'L' else right_c).append((y, a, b))
    # hors de la Guémara (au-dessus ou au-dessous), deux morceaux de commentaire à la même hauteur, séparés à une gouttière latérale par un blanc
    # d'au plus 11 px, sont une seule ligne : la gouttière les a coupés parce qu'un en-tête en gras, haut comme la Guémara, faussait la hauteur
    # mesurée (ex. Chabbath 35b : « והתניא שופר מטלטלין כו' - תימה » puis la suite de la ligne, 16 mots perdus sinon)
    if sure_y:
        pool = [('L', l) for l in left_c] + [('R', l) for l in right_c] + [('W', l) for l in wide_c]
        pool.sort(key=lambda t: (t[1][0], t[1][1]))
        def at_side_gutter(x0, x1): return any(x0 >= g[k][0] - 6 and x1 <= g[k][1] + 6 for k in (1, 2))
        merged = True; any_merge = False
        while merged:
            merged = False
            for i in range(len(pool)):
                for j in range(len(pool)):
                    if i == j: continue
                    (ki, li), (kj, lj) = pool[i], pool[j]
                    if abs(li[0] - lj[0]) > 3 or first_g - 5 <= li[0] <= last_g + 5: continue
                    if not (0 < lj[1] - li[2] <= 11 and at_side_gutter(li[2], lj[1])): continue
                    # seulement si la hauteur des lettres diffère (c'est ce qui a fait couper) : deux morceaux de même écriture séparés par la
                    # gouttière sont deux colonnes voisines, Rachi d'un côté, Tossafot de l'autre (ex. Chabbath 51a)
                    hi_, hj_ = frag_height(ink, li[0], li[1], li[2]), frag_height(ink, lj[0], lj[1], lj[2])
                    if hi_ is None or hj_ is None or abs(hi_ - hj_) < 1.5: continue
                    pool[i] = ('W', (min(li[0], lj[0]), li[1], lj[2])); del pool[j]; merged = any_merge = True; break
                if merged: break
        if any_merge:
            keep = set(l for _, l in pool)
            left_c = [l for l in left_c if l in keep]; right_c = [l for l in right_c if l in keep]
            wide_c = sorted([l for l in wide_c if l in keep] + [l for k, l in pool if k == 'W' and l not in wide_c])
    # lignes de commentaire larges : en deux moitiés (centre de la ligne d'un côté ou de l'autre de la gouttière centrale), sinon pleine largeur,
    # répartie selon le texte qui reste à placer dans chaque colonne (déficit de largeur)
    full = []
    def center_gap(y, a, b):
        """Sous (ou au-dessus de) la Guémara, les deux commentaires se continuent souvent en deux demi-colonnes côte à côte, à la même hauteur :
        une ligne large n'est alors que deux demi-lignes. On le voit à un couloir blanc vertical au milieu de la page, sur cette ligne et ses voisines."""
        x0, x1 = mid - 40, mid + 40
        row = ink[y - 6:y + 7, x0:x1].sum(0) == 0; best = (0, 0); st = None
        for x, v in enumerate(list(row) + [False]):
            if v and st is None: st = x
            if not v and st is not None:
                if x - st > best[1] - best[0]: best = (st, x)
                st = None
        if best[1] - best[0] < 6: return None
        c0, c1 = x0 + best[0] + 1, x0 + best[1] - 1
        if ink[y - 26:y + 27, c0:c1].sum() > 3: return None
        return x0 + best[0], x0 + best[1]
    for l in sorted(wide_c):
        if l[2] - l[1] < 0.7 * (hi - lo): (left_c if (l[1] + l[2]) / 2 < mid else right_c).append(l); continue
        cg = center_gap(*l)
        if cg:
            left_c.append((l[0], l[1], cg[0])); right_c.append((l[0], cg[1], l[2]))
        else: full.append(l)
    # blocs de lignes pleine largeur : un bloc appartient tout entier à un seul commentaire. Par défaut : celui dont la colonne descendait le plus bas
    # au-dessus du bloc ; le choix est ensuite contrôlé par l'alignement (assemble / main).
    groups = []
    for l in full:
        if groups and l[0] - groups[-1][-1][0] <= 30: groups[-1].append(l)
        else: groups.append([l])
    defaults = []
    for grp in groups:
        ly = max([l[0] for l in left_c if l[0] < grp[0][0]] + [0]); ry = max([l[0] for l in right_c if l[0] < grp[0][0]] + [0])
        defaults.append('L' if ly >= ry else 'R')
    info = {'y_g0': y_g0, 'yb': yb, 'thr': thr, 'cls': (round(cmin, 1), round(cgem, 1)), 'g': g, 'G': G, 'left': left_c, 'right': right_c, 'groups': groups, 'defaults': defaults}
    return assemble(info, defaults, side), info

def assemble(info, sides, side):
    """Les lignes de chaque flux, les blocs pleine largeur étant attribués à la colonne de gauche (L) ou de droite (R) selon `sides`.
    Rachi est du côté de la reliure : à droite pour une page a, à gauche pour une page b."""
    left = list(info['left']); right = list(info['right'])
    for grp, sd in zip(info['groups'], sides): (left if sd == 'L' else right).extend(grp)
    T, R = (left, right) if side == 'a' else (right, left)
    return {'G': merge_same_line(info['G']), 'R': merge_same_line(R), 'T': merge_same_line(T)}

def merge_same_line(lines):
    """Deux fragments d'un même flux, côte à côte à la même hauteur, sont une seule ligne (coupée à tort à une gouttière par un grand blanc).
    Ordre de lecture : de haut en bas, et de droite à gauche à hauteur égale."""
    out = []
    for l in sorted(lines, key=lambda t: (t[0], -t[2])):
        for o in out:
            if abs(o[0] - l[0]) <= 3 and (0 <= o[1] - l[2] <= 40 or 0 <= l[1] - o[2] <= 40):
                o[1], o[2] = min(o[1], l[1]), max(o[2], l[2]); break
        else: out.append(list(l))
    return [tuple(l) for l in out]

# ------------------------------------------------------------------ alignement
def image_tokens(ink, lines, stream):
    toks = []
    for li, (y, x0, x1) in enumerate(lines):
        for a, b in sorted(blobs(ink, x0, x1, y, HALF[stream], THR[stream]), key=lambda t: -t[0]):   # de droite à gauche
            toks.append((li, b - a, a, b))
    return toks

def justified(lines):
    """Une ligne est « pleine » (justifiée) si ses deux bords sont ceux d'autres lignes du flux ; sinon c'est une fin de paragraphe, alignée au bord droit."""
    def peaks(vals):
        out = []
        for v in sorted(set(vals)):
            n = sum(1 for u in vals if abs(u - v) <= 3)
            if n >= 3: out.append(v)
        return out
    e0 = peaks([l[1] for l in lines]); e1 = peaks([l[2] for l in lines])
    return [any(abs(l[1] - a) <= 3 for a in e0) and any(abs(l[2] - b) <= 3 for b in e1) for l in lines]

def find_frames(im, ink, g):
    """Cadres décorés de la Guémara (premier mot d'un traité, « מאימתי » en Berakhot 2a) : une grande composante d'encre (la bordure) dans la
    colonne de la Guémara. Renvoie [(x0, y0, x1, y1, texte lu à l'intérieur)]."""
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink, connectivity=8)
    out = []
    for i in range(1, n):
        x, y, w, h = (int(v) for v in st[i, :4])
        if not (100 <= w <= 450 and 50 <= h <= 220): continue
        if x < g[1][0] - 40 or x + w > g[2][1] + 40: continue
        reads = []                                  # lecture de l'intérieur du cadre, à plusieurs marges (la bordure gêne l'OCR)
        for fy, fx in ((0.08, 0.04), (0.12, 0.08), (0.15, 0.1), (0.18, 0.12)):
            dy, dx = int(h * fy), int(w * fx)
            big = cv2.resize(im[y + dy:y + h - dy, x + dx:x + w - dx], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            with tempfile.TemporaryDirectory() as td:
                f = os.path.join(td, 'c.png'); cv2.imwrite(f, big)
                txt = subprocess.run(['tesseract', f, '-', '-l', 'heb', '--psm', '7'], capture_output=True, text=True).stdout
            if ocr_align.norm_ocr(txt, 'G'): reads.append(txt.strip())
        out.append((x, y, x + w, y + h, reads))
    return out

def plan_stream(r, base):
    """Alignement d'un flux -> champs du plan, indices relatifs au début de l'amoud.
    Cas courant (une seule tranche : les lignes se suivent dans nos textes) : chaque ligne donne son premier mot, `a` et `e` le début et la fin de la page.
    Sinon (nos données ne rangent pas un commentaire dans l'ordre de l'imprimé) : `o` = les tranches de nos mots dans l'ordre de l'imprimé, et le
    premier mot de chaque ligne est compté dans la suite de ces tranches mises bout à bout. Renvoie aussi les trous entre tranches (mots imprimés ailleurs)."""
    runs, pos = r['runs'], r['pos']
    if len(runs) == 1:
        a0, e0 = runs[0]
        return {'a': a0 - base, 'e': e0 - base, 'first': [a0 + p - base for p in pos]}, []
    covered = sorted((a, b) for a, b in runs)
    holes = [(b0, a1) for (a0, b0), (a1, b1) in zip(covered, covered[1:]) if a1 > b0]
    return {'a': 0, 'e': sum(b - a for a, b in runs), 'first': list(pos), 'o': [[a - base, b - base] for a, b in runs]}, [(x - base, y - base) for x, y in holes]

def line_words(r):
    """Pour chaque ligne, les indices (dans le flux étendu) des mots qu'elle porte."""
    V = [w for a, b in r['runs'] for w in range(a, b)]; pos = r['pos']; ends = pos[1:] + [len(V)]
    return [V[p:e] for p, e in zip(pos, ends)]

def font_ratios(ink, stream, lines, ext, lw):
    """Taille de lettre (px par em), ligne par ligne : largeur des mots imprimés rapportée à la largeur de nos mots dans la police de l'appli."""
    img = image_tokens(ink, lines, stream); per = {}
    for li, w, _, _ in img: per[li] = per.get(li, 0) + w
    r = []
    for k, ws in enumerate(lw):
        pw = sum(pred_width(stream, ext[w]) * (1.05 if ext[w][1] and stream != 'G' else 1) for w in ws)
        if len(ws) >= 3 and pw > 0 and k in per: r.append(per[k] / pw)
    return r

TOL = {'G': 0.3, 'R': 0.45, 'T': 0.45}      # part de lettres non concordantes au-delà de laquelle une ligne est jugée fausse

def verdict(err, holes, fs, stream):
    """Contrôle d'un flux par la lecture des lettres : au moins 90 % des lignes concordent avec les mots qu'on y place (une ligne fausse tolérée
    pour un flux court), pas de petit trou entre les tranches de nos mots (un trou de 20 mots ou plus est un commentaire imprimé sur une autre page ;
    à contrôler d'une page à l'autre), taille de lettre plausible. Un flux qui échoue ne doit pas être livré
    (repli sur la reconstruction en colonnes). Renvoie (1 ou 0, raison)."""
    why = []; K = len(err)
    bad = sum(1 for e in err if e > TOL[stream])
    if K and bad > max(1, 0.1 * K): why.append('%d lignes sur %d ne concordent pas' % (bad, K))
    small = [h for h in holes if h[1] - h[0] < 20]
    if small: why.append('mots sautés : ' + ', '.join('%d..%d' % h for h in small))
    if not 13.5 <= fs <= 17.5: why.append('lettres %.1f' % fs)
    return (0 if why else 1), ' ; '.join(why)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('scan'); ap.add_argument('tractate'); ap.add_argument('amoud')
    ap.add_argument('--out'); ap.add_argument('--force', action='store_true', help='écrire le plan même si le contrôle échoue (essais)'); ap.add_argument('--start', default='2a', help="premier amoud du traité (index.json : start)")
    ap.add_argument('--report', help='fichier JSON où écrire le détail du contrôle, ligne par ligne (texte lu, mots placés, écart)')
    a = ap.parse_args()
    side = a.amoud[-1]; num = int(a.amoud[:-1]); start_num = int(a.start[:-1])
    page = (num - start_num) * 2 + (0 if side == 'a' else 1) - (0 if a.start[-1] == 'a' else 1)
    im, ink = load(a.scan)
    lines, info = extract_lines(ink, side)
    # titre courant (« כיצד מברכין פרק ששי ברכות », numéro de page) : la première bande d'encre du haut, dont la hauteur varie d'un scan à l'autre.
    # Une ligne qui y tombe n'est pas du texte (ex. Berakhot 36b : une moitié du titre prise pour une ligne de Tossafot).
    y = header_end(ink)
    if y != 53:
        def body(ls): return [l for l in ls if l[0] > y]
        info['G'], info['left'], info['right'] = body(info['G']), body(info['left']), body(info['right'])
        keep = [i for i, g in enumerate(info['groups']) if body(g)]
        info['groups'] = [body(info['groups'][i]) for i in keep]; info['defaults'] = [info['defaults'][i] for i in keep]
        lines = assemble(info, info['defaults'], side)
    info_split = copy.deepcopy(info); nc = split_groups(ink, info_split)       # essayé plus bas : gardé si chaque moitié concorde mieux
    frames = find_frames(im, ink, info['g'])
    def in_frame(l): return any(f[1] - 4 <= l[0] <= f[3] + 4 and l[1] >= f[0] - 10 and l[2] <= f[2] + 10 for f in frames)
    info['G'] = [l for l in info['G'] if not in_frame(l)]
    lines['G'] = [l for l in lines['G'] if not in_frame(l)]
    ext_cache = {x: ext_tokens(x, a.tractate, page, 40 if x == 'G' else 700) for x in 'GRT'}
    # lecture des lignes : la Guémara d'un côté, toutes les lignes de commentaire de l'autre (lues une fois, quel que soit leur flux)
    read = {}
    def pitch_of(ls):
        dy = np.diff(sorted(l[0] for l in ls)); dy = dy[dy > 6]
        return float(np.median(dy)) if len(dy) >= 3 else None
    cp = pitch_of(info['left']) or pitch_of(info['right']) or 16.0
    gp = pitch_of(lines['G']) or 19.0            # interligne de la Guémara : pour relire après coup quelques lignes éparses (leur écart ne le donne pas)
    for x, ls, pt in (('G', lines['G'], None), ('R', info['left'], cp), ('R', info['right'], cp), ('R', sorted({l for g in info['groups'] for l in g}), cp)):
        ls = sorted(set(tuple(l) for l in ls))
        for l, t in zip(ls, ocr_align.ocr_lines(im, ls, x, pitch=pt)): read[(x == 'G', l)] = t
    equiv = ocr_align.load_equiv()
    memo = {}
    def run(x, ls):
        key = (x, tuple(tuple(l) for l in ls))
        todo = sorted({tuple(l) for l in ls if (x == 'G', tuple(l)) not in read})     # lignes réunies après coup (merge_same_line) : lues maintenant
        if todo:
            for l, t in zip(todo, ocr_align.ocr_lines(im, todo, x, pitch=gp if x == 'G' else cp)): read[(x == 'G', l)] = t
        if key not in memo:
            ext, base, n = ext_cache[x]
            wp = [pred_width(x, w) * (1.05 if w[1] and x != 'G' else 1) for w in ext]
            memo[key] = ocr_align.align([read[(x == 'G', tuple(l))] for l in ls], [w for w, _ in ext], x, equiv,
                                        widths=[l[2] - l[1] for l in ls], wpred=wp, full=justified(ls)) if ls else None
        return memo[key]
    def cost(ls):
        tot = 0.0
        for x in 'RT':
            r = run(x, ls[x])
            if r: tot += sum(r['err'])
        return tot
    # blocs pleine largeur : on garde l'attribution (gauche / droite) dont les lignes concordent le mieux avec nos textes
    # ligne pleine largeur coupée entre les deux commentaires (split_groups) : gardé seulement si chacune de ses moitiés concorde dans son
    # commentaire, nettement mieux que la ligne entière (une ligne de Guémara pleine largeur prise pour un bloc de commentaire n'y gagne rien :
    # ex. Berakhot 11a)
    # (une ligne de Guémara pleine largeur prise pour un bloc de commentaire n'y gagne rien : ex. Berakhot 11a)
    if nc:
        ls2 = assemble(info_split, info_split['defaults'], side)
        def err_of(ls, x, l):
            r = run(x, ls[x]); k = next((k for k, m in enumerate(ls[x]) if tuple(m[:3]) == tuple(l[:3])), None)
            return r['err'][k] if r is not None and k is not None else None
        cuts = info_split['cuts']; ok = bool(cuts)
        for whole, left, right in cuts:
            xw = next((x for x in 'RT' if any(tuple(m[:3]) == tuple(whole[:3]) for m in lines[x])), None)
            xl, xr = ('T', 'R') if side == 'a' else ('R', 'T')
            ew, el, er = (err_of(lines, xw, whole) if xw else None), err_of(ls2, xl, left), err_of(ls2, xr, right)
            if ew is None or el is None or er is None or not (el <= TOL[xl] and er <= TOL[xr] and max(el, er) < ew - 0.1): ok = False
            print('ligne pleine largeur y=%d : entière %s, coupée %s + %s' % (whole[0], ew if ew is None else round(ew, 2), el if el is None else round(el, 2),
                                                                             er if er is None else round(er, 2)), file=sys.stderr)
        if ok:
            info, lines = info_split, ls2
            print('%d ligne(s) pleine largeur coupée(s) entre les deux commentaires' % nc, file=sys.stderr)
    sides = list(info['defaults'])
    if info['groups']:
        base_cost = cost(lines)
        for i in range(len(sides)):
            alt = list(sides); alt[i] = 'R' if sides[i] == 'L' else 'L'
            ls2 = assemble(info, alt, side); c2 = cost(ls2)
            print('bloc', i, 'défaut', sides[i], 'écart %.1f' % base_cost, 'inversé %.1f' % c2, file=sys.stderr)
            if c2 < base_cost - 0.5: sides, lines, base_cost = alt, ls2, c2
    # lignes fausses en tête ou en queue de la Guémara. Trois cas :
    # - une vraie ligne de Guémara mal lue (grand mot d'ouverture, ex. Berakhot 7a) : dans la colonne de la Guémara, à l'interligne de la Guémara,
    #   avec des mots de la page et une lecture pas trop éloignée (écart ≤ 0,5) : gardée ;
    # - une ligne de Rachi ou de Tossafot prise pour de la Guémara : au-dessus de la Guémara, les lignes larges des deux commentaires peuvent n'être
    #   séparées que par un blanc étroit (ex. 39a) ; au-dessous, une ligne d'un commentaire peut courir sur toute la largeur (ex. 19a). Elle est
    #   essayée entière pour Rachi, entière pour Tossafot, et coupée à son plus grand blanc central (chaque moitié au commentaire de son côté) ;
    #   on retient l'essai qui n'ajoute pas de ligne fausse et accorde le mieux les deux commentaires ;
    # - sinon (réclame, ligne d'un autre texte) : écartée.
    ext_g, base_g, n_g = ext_cache['G']
    def g_edge(end):
        if not lines['G']: return None
        r = run('G', lines['G'])
        if r['err'][end] <= TOL['G']: return None
        l = lines['G'][end]; ws = line_words(r)[end]
        gx0 = float(np.median([x[1] for x in lines['G']])); gx1 = float(np.median([x[2] for x in lines['G']]))
        wide = l[1] < gx0 - 30 or l[2] > gx1 + 30
        ys = [x[0] for x in lines['G']]; pt = float(np.median(np.diff(ys))) if len(ys) > 2 else 18.0
        nb = ys[1] - ys[0] if end == 0 and len(ys) > 1 else (ys[-1] - ys[-2] if len(ys) > 1 else 0)
        if (ws and all(base_g <= w < base_g + n_g for w in ws) and not wide and r['err'][end] <= 0.5 and abs(nb - pt) <= 2): return None
        return l
    extra = []; ng0 = len(lines['G'])
    for end in (0, -1):
        while True:
            # plus d'un quart des lignes de Guémara (et au moins 8) fausses en bord : la Guémara est mal délimitée, le plan ne peut pas être juste ;
            # chaque retrait réalignant la page, le poursuivre coûterait de longues minutes (ex. Chabbath 44b, plus de 50 lignes)
            if len(extra) >= max(8, ng0 // 4): raise Abandon('Guémara mal délimitée : %d lignes fausses en bord' % len(extra))
            l = g_edge(end)
            if l is None: break
            lines['G'] = lines['G'][1:] if end == 0 else lines['G'][:-1]; extra.append(tuple(int(v) for v in l[:3]))
    lft, rgt = ('T', 'R') if side == 'a' else ('R', 'T')
    key = lambda t: (t[0], -t[2])
    def nbad0(x, ls):
        r = run(x, ls)
        return sum(1 for e in r['err'] if e > TOL[x]) if r else 0
    for y, x0, x1 in extra:
        tries = [[('R', (y, x0, x1))], [('T', (y, x0, x1))]]
        prof = ink[max(0, y - 6):y + 5, x0:x1].sum(0); w = x1 - x0; best = None; k = int(w * 0.25)
        while k < int(w * 0.75):
            if prof[k] == 0:
                j = k
                while j < w and prof[j] == 0: j += 1
                if best is None or j - k > best[1] - best[0]: best = (k, j)
                k = j
            else: k += 1
        if best and best[1] - best[0] >= 5: tries.append([(lft, (y, x0, x0 + best[0])), (rgt, (y, x0 + best[1], x1))])
        def score(ls):
            rs = [run(x, ls[x]) for x in 'RT']
            return (sum(sum(1 for e in r['err'] if e > TOL[x]) for x, r in zip('RT', rs) if r), sum(sum(r['err']) for r in rs if r))
        base_sc = score(lines); best_t = None
        for t in tries:
            cand = dict(lines)
            for x in {xx for xx, _ in t}: cand[x] = sorted([list(l) for l in lines[x]] + [list(f) for xx, f in t if xx == x], key=key)
            sc = score(cand)
            if sc[0] <= base_sc[0] and (best_t is None or sc < best_t[0]): best_t = (sc, t, cand)
        if best_t:
            lines = best_t[2]
            print('ligne prise pour la Guémara (y=%d) : rendue à' % y, '+'.join(x for x, _ in best_t[1]), file=sys.stderr)
        else: print('ligne fausse en bord de Guémara écartée (y=%d)' % y, file=sys.stderr)
    # un seul commentaire sur les deux côtés : quand l'un est court, l'imprimé le range sur une page voisine et l'autre occupe toute la place
    # (ex. Berakhot 6b : Rachi des deux côtés, les Tossafot de 6b sont sur 6a). On essaie de donner les deux côtés au même flux, dans les deux
    # ordres de lecture ; c'est retenu si ses lignes concordent bien mieux. Le flux vidé ne montre rien ici : check_coverage.py vérifie que
    # ses mots sont bien sur une page voisine.
    def nbad(x, ls):
        r = run(x, ls)
        return sum(1 for e in r['err'] if e > TOL[x]) if r else 0
    absent = None
    base_bad = nbad('R', lines['R']) + nbad('T', lines['T'])
    if base_bad > 3 and lines['R'] and lines['T']:
        best = None
        for x, y in (('R', 'T'), ('T', 'R')):
            for ls in (lines[x] + lines[y], lines[y] + lines[x]):
                b = nbad(x, ls)
                if best is None or b < best[0]: best = (b, x, y, ls)
        b, x, y, ls = best
        print('un seul commentaire des deux côtés :', x, 'lignes fausses %d (au lieu de %d)' % (b, base_bad), file=sys.stderr)
        if b <= max(1, 0.1 * len(ls)) and b < base_bad / 2:
            lines = dict(lines); lines[x] = ls; lines[y] = []; absent = y
    # une ligne fausse en tête ou en queue d'un flux est écartée (ex. Berakhot 38a : une ligne d'un autre texte en bas de page, où l'alignement
    # avait rangé les 9 premiers mots de 38b) : sinon elle prend des mots à la page voisine. Ses mots, s'il y en a, reviennent à la voisine,
    # et check_coverage.py rejette le plan si elle ne les montre pas.
    for x in 'RT':
        r = run(x, lines[x])
        if r and len(r['err']) >= 20 and nbad(x, lines[x]) > 0.4 * len(r['err']):
            # plus de 40 % des lignes d'un commentaire fausses (ex. Erouvin 101a, 71 sur 72) : le plan ne peut pas passer le contrôle (10 % au plus),
            # et l'élagage ligne par ligne qui suit prendrait de longues minutes
            raise Abandon('%s : %d lignes fausses sur %d' % (x, nbad(x, lines[x]), len(r['err'])))
    dropped = {'R': [], 'T': []}
    for s in 'RT':
        while lines[s]:
            r = run(s, lines[s])
            if r is None: break
            # les lignes fausses consécutives d'un bord d'un coup, sauf la plus intérieure, revue après réalignement (elle redevient souvent juste
            # une fois ses voisines écartées, ex. Berakhot 43b, 61b) ; une seule ligne par passe ralentirait trop une page où tout est faux
            e = r['err']; i = 0; j = len(e)
            while i < j and e[i] > TOL[s]: i += 1
            while j > i and e[j - 1] > TOL[s]: j -= 1
            if i == 0 and j == len(e): break
            i2, j2 = max(0, i - 1), min(len(e), j + 1)
            if i2 == 0 and j2 == len(e): i2, j2 = (1, len(e)) if i else (0, len(e) - 1)
            print(s, '%d ligne(s) fausse(s) en bord de flux écartée(s)' % (i2 + len(e) - j2), file=sys.stderr)
            dropped[s] += lines[s][:i2] + lines[s][j2:]
            lines[s] = lines[s][i2:j2]
    # seconde chance : une ligne écartée d'un commentaire est essayée dans l'autre, à sa place dans la colonne (après la dernière ligne de
    # l'autre flux au-dessus d'elle qui la recouvre en largeur). Gardée si elle y concorde, place plus de mots et ne dégrade pas les autres
    # lignes (ex. Chabbath 39a : lignes de Tossafot du bas de page rangées d'abord dans Rachi)
    def placed(r): return sum(b - a for a, b in r['runs']) if r else 0
    for s in 'RT':
        o_ = 'T' if s == 'R' else 'R'
        for l in sorted(dropped[s]):
            if not lines[o_]: continue
            r0 = run(o_, lines[o_])
            if r0 is None: continue
            ov = [k for k, m in enumerate(lines[o_]) if min(m[2], l[2]) - max(m[1], l[1]) > 0.3 * (l[2] - l[1])]
            above = [k for k in ov if lines[o_][k][0] < l[0]]
            below = [k for k in ov if lines[o_][k][0] > l[0]]
            at = above[-1] + 1 if above else (below[0] if below else None)
            if at is None: continue
            cand = lines[o_][:at] + [l] + lines[o_][at:]
            r1 = run(o_, cand)
            if r1 is None or r1['err'][at] > TOL[o_] or placed(r1) <= placed(r0): continue
            others = sum(e for k, e in enumerate(r1['err']) if k != at)
            if others > sum(r0['err']) + 0.15: continue
            print(s, 'ligne %d écartée, reprise dans %s' % (l[0], o_), file=sys.stderr)
            lines[o_] = cand
    # bout de Guémara pris pour un commentaire : quand la Guémara court à côté d'une colonne de commentaire, la fin d'une de ses lignes peut être
    # rangée dans Rachi ou Tossafot (ex. Chabbath 138b « דבר ה' זו הלכה דבר ה' זה הקץ », 93b, 155a). Cette ligne du commentaire est fausse et
    # prend des mots à la page voisine ; la ligne de Guémara, trop courte, tasse les siens. Une ligne fausse d'un commentaire, à la hauteur d'une
    # ligne de Guémara et séparée d'elle par une gouttière étroite, est donc essayée comme prolongement de cette ligne : gardé si la ligne de
    # Guémara entière concorde (et pas moins bien qu'avant), sans nouvelle ligne fausse dans la Guémara, avec moins de lignes fausses dans le
    # commentaire (les mots que la ligne fausse s'attribuait y sont replacés : les autres lignes peuvent s'en trouver un peu moins bien accordées,
    # d'où la marge). Si la ligne de Guémara n'est juste qu'avec ce bout mais que le commentaire refuse de le céder, le plan est rejeté.
    bad = lambda x, r: sum(1 for e in r['err'] if e > TOL[x]) if r else 0
    def g_pair(l):
        # la ligne de Guémara voisine, à condition qu'une autre ligne de Guémara proche (à 60 px) ait déjà la largeur de la ligne prolongée : là où
        # la Guémara occupe toute la largeur (bas de page). Le long d'une colonne de Guémara étroite, une ligne de Rachi mal lue n'est pas essayée
        # (sans ce filtre, l'essai, qui réaligne toute la Guémara, coûte plusieurs minutes à certaines pages).
        for j, g in enumerate(lines['G']):
            if abs(g[0] - l[0]) <= 3 and (0 <= l[1] - g[2] <= 30 or 0 <= g[1] - l[2] <= 30):
                m0, m1 = min(g[1], l[1]), max(g[2], l[2])
                if any(h is not g and abs(h[0] - l[0]) <= 60 and h[1] <= m0 + 15 and h[2] >= m1 - 15 for h in lines['G']): return j
                return None
        return None
    def give_to_g(s, ks):
        """Rend à la Guémara les lignes ks du flux s (chacune prolonge sa ligne de Guémara) si le contrôle l'accepte."""
        r0, rg0 = run(s, lines[s]), run('G', lines['G'])
        ng = list(lines['G']); gis = []
        for k in ks:
            l = lines[s][k]; gi = g_pair(l); g = ng[gi]; gis.append(gi)
            ng[gi] = type(g)([g[0], min(g[1], l[1]), max(g[2], l[2])] + list(g[3:]))
        ns = [l for k, l in enumerate(lines[s]) if k not in ks]
        rg1 = run('G', ng); r1 = run(s, ns) if ns else None
        ok = (rg1 is not None and all(rg1['err'][gi] <= max(TOL['G'], rg0['err'][gi]) for gi in gis) and bad('G', rg1) <= bad('G', rg0)
              and placed(rg1) >= placed(rg0) and (r1 is None or bad(s, r1) < bad(s, r0)
                                                   and sum(r1['err']) <= sum(r0['err']) - sum(r0['err'][k] for k in ks) + 1.0 * len(ks)))
        if not ok and rg1 is not None and all(rg0['err'][gi] > TOL['G'] >= rg1['err'][gi] for gi in gis):
            g_frag.extend((s, tuple(lines[s][k])) for k in ks)     # la ligne de Guémara n'est juste qu'avec ce bout : le plan qui le laisse au commentaire est faux
        if ok:
            for k, gi in zip(ks, gis): print(s, 'ligne %d : bout de la ligne de Guémara %d, rendu à la Guémara' % (lines[s][k][0], ng[gi][0]), file=sys.stderr)
            lines['G'] = ng; lines[s] = ns
        return ok
    g_frag = []
    for s in 'RT':
        if not lines['G'] or not lines[s]: continue
        r0 = run(s, lines[s])
        if r0 is None: continue
        ks = [k for k, l in enumerate(lines[s]) if r0['err'][k] > TOL[s] and g_pair(l) is not None]
        if len({g_pair(lines[s][k]) for k in ks}) < len(ks): continue          # deux lignes pour une seule ligne de Guémara : pas de choix sûr
        # toutes ensemble d'abord (plusieurs bouts à la suite : déplacé seul, chacun laisse ses mots aux autres, ex. Chabbath 93b), puis une à une
        if len(ks) > 1 and give_to_g(s, ks): continue
        for l in [lines[s][k] for k in ks]:
            if l in lines[s] and lines['G']: give_to_g(s, [lines[s].index(l)])
    g_frag = sorted({l[0] for x, l in g_frag if l in map(tuple, lines[x])})         # seuls comptent les bouts restés au commentaire
    # une ligne coupée à une gouttière (en-tête en gras, hauteur mal mesurée : ex. Chabbath 104a « ליכסיף מיניה… », 35b) est
    # prolongée sur l'encre qui la continue à la même hauteur, tant qu'aucune autre ligne ne la couvre : sinon ses mots seraient tassés dans une
    # ligne trop courte (ou perdus). Le contrôle qui suit relit la ligne entière.
    ext_ls = extend_lines(ink, lines, info['g'], frames, info['cls'])
    for s in 'GRT':
        if ext_ls[s] == list(map(tuple, lines[s])) or not lines[s]: continue
        r0, r1 = run(s, lines[s]), run(s, ext_ls[s])
        if r0 is None or r1 is None: continue
        # une prolongation qui rend fausse une ligne juste (encre d'un autre texte, ligne voisine elle-même fausse : ex. Chabbath 35b) est annulée
        keep = [tuple(l1) if (tuple(l0) == tuple(l1) or r1['err'][k] <= max(TOL[s], r0['err'][k])) else tuple(l0)
                for k, (l0, l1) in enumerate(zip(lines[s], ext_ls[s]))]
        for k, (l0, l1) in enumerate(zip(lines[s], keep)):
            if tuple(l0) != tuple(ext_ls[s][k]) and tuple(l1) == tuple(l0): print(s, 'prolongation de la ligne %d annulée' % l0[0], file=sys.stderr)
        lines[s] = keep
    out = {'v': 2, 'w': int(ink.shape[1]), 'h': int(max([l[0] for s in 'GRT' for l in lines[s]] + [0])) + 14, 'side': side, 'streams': {}}
    report = {}; empty_lines = []
    # taille de lettre : une pour la Guémara, une pour Rachi et Tossafot ensemble (même corps à l'imprimé ; un flux court la mesure mal)
    res = {s: run(s, lines[s]) for s in 'GRT'}
    ratios = {s: font_ratios(ink, s, lines[s], ext_cache[s][0], line_words(res[s])) if res[s] else [] for s in 'GRT'}
    fsz = {'G': ratios['G'], 'R': ratios['R'] + ratios['T']}
    fsz = {k: round(float(np.median(v)), 2) if v else 16.0 for k, v in fsz.items()}
    for s in 'GRT':
        ext, base, ncur = ext_cache[s]
        r = run(s, lines[s])
        if r is None:
            ok = ncur == 0 or s == absent
            out['streams'][s] = {'n': ncur, 'a': 0, 'e': 0, 'fs': 16.0, 'p': 16, 'lines': [], 'q': 1 if ok else 0}
            if s == absent: print(s, 'absent de la page : ses %d mots doivent être sur une page voisine (check_coverage.py)' % ncur, file=sys.stderr)
            elif ncur: print('  échec', s, 'aucune ligne pour %d mots' % ncur, file=sys.stderr)
            continue
        fields, holes = plan_stream(r, base)
        if s == 'G' and 'o' not in fields and not frames:
            # la Guémara de nos données est découpée comme les pages imprimées : 1 à 3 mots laissés au bord de la page (grand mot d'ouverture
            # mal lu, ex. Berakhot 7a « א"ר ») vont à la ligne du bord
            if 0 < fields['a'] <= 3: fields['a'] = 0; fields['first'][0] = 0
            if ncur - 3 <= fields['e'] < ncur: fields['e'] = ncur
        lw = line_words(r)
        fs = fsz['G' if s == 'G' else 'R']
        full = justified(lines[s])
        ls = [[int(y), int(x0), int(x1), int(fields['first'][k]), 1 if full[k] else 0] for k, (y, x0, x1) in enumerate(lines[s])]
        frame_bad = []
        if s == 'G' and frames:
            # cadre : le ou les mots de nos textes juste avant la première ligne qui le suit, s'ils concordent avec le mot lu dans le cadre
            for fx0, fy0, fx1, fy1, ftxt in frames:
                k = next((i for i, l in enumerate(ls) if l[0] > fy1), None)
                if k is None or k != 0 or 'o' in fields: frame_bad.append('cadre non placé'); continue
                f0 = ls[0][3]; best = None
                for kk in (1, 2, 3):
                    if f0 - kk + base < 0: break
                    t = ''.join(ocr_align.norm_text_word(w) for w, _ in ext[f0 - kk + base:f0 + base])
                    for q in ftxt:
                        d = ocr_align._dist(ocr_align.norm_ocr(q, 'G'), t, [])
                        if best is None or d < best[0]: best = (d, kk)
                if best and best[0] <= 0.25:
                    ls.insert(0, [int((fy0 + fy1) / 2), int(fx0), int(fx1), int(f0 - best[1]), 2, int(fy1 - fy0)])
                    fields['a'] = f0 - best[1]
                    print('cadre', repr(ftxt), '->', ' '.join(w for w, _ in ext[f0 - best[1] + base:f0 + base]), file=sys.stderr)
                else: frame_bad.append('cadre illisible ou sans correspondance : %r' % ftxt)
        ys = [l[0] for l in ls if l[4] != 2]
        pitch = int(np.median(np.diff(ys))) if len(ys) > 1 else 16
        st = {'n': ncur, 'a': int(fields['a']), 'e': int(fields['e']), 'fs': fs, 'p': pitch, 'lines': ls}
        if 'o' in fields: st['o'] = [[int(x), int(y)] for x, y in fields['o']]
        st['q'], why = verdict(r['err'], holes, fs, s)
        if frame_bad: st['q'] = 0; why = ' ; '.join([why] + frame_bad if why else frame_bad)   # le mot du cadre manquerait à la page
        out['streams'][s] = st
        bad = sum(1 for e in r['err'] if e > TOL[s])
        print(s, 'lignes', len(ls), 'concordantes', len(ls) - bad, 'mots', st.get('o', [[st['a'], st['e']]]), '/', ncur, 'imprimés ailleurs', [h for h in holes if h[1] - h[0] >= 20], 'lettres', fs, file=sys.stderr)
        if why: print('  échec', s, why, file=sys.stderr)
        report[s] = [{'y': l[0], 'lu': r['qs'][k], 'mots': ' '.join(ext[w][0] for w in lw[k]), 'ecart': r['err'][k]} for k, l in enumerate(x for x in ls if x[4] != 2)]
        # une ligne sans aucun mot serait un blanc dans la page recomposée, là où l'imprimé a du texte (passage que nos données n'ont pas ici :
        # ex. Erouvin 17a, cinq lignes de Rachi « הוצרכו לשש והקיפו לשבע… ») : le plan est rejeté, même sous le seuil des lignes fausses
        empty = [l[0] for k, l in enumerate(x for x in ls if x[4] != 2) if not lw[k]]
        if empty:
            empty_lines.extend((s, y) for y in empty)
            print('  échec', s, 'ligne(s) sans aucun mot :', ', '.join(map(str, empty)), file=sys.stderr)
    out['ok'] = int(all(v['q'] for v in out['streams'].values()))
    if empty_lines: out['ok'] = 0
    # contrôle de la page entière : du texte imprimé qu'aucune ligne du plan ne couvre (ligne manquée, ligne coupée à une gouttière, colonne
    # d'un commentaire que nos données rangent sur une autre page : ex. Berakhot 14b, 63b) laisserait un blanc dans la page recomposée,
    # ou des mots tassés dans les lignes voisines. Au-delà de quelques mots (15 lettres sur 100 px dans une rangée), le plan n'est pas livré.
    unc = uncovered(ink, out, info, frames, header_end(ink) + 3)
    big = [u for u in unc if u[3] >= 15 and u[2] - u[1] >= 100]
    if unc: print('encre non couverte (y, x0, x1, lettres) :', unc, file=sys.stderr)
    if g_frag:
        out['ok'] = 0
        print('  échec page : bout de Guémara laissé au commentaire (lignes %s)' % ', '.join(map(str, g_frag)), file=sys.stderr)
    if big:
        out['ok'] = 0
        print('  échec page : texte imprimé hors de toute ligne du plan', big, file=sys.stderr)
    print('VERDICT', {k: v['q'] for k, v in out['streams'].items()}, file=sys.stderr)
    if a.report: json.dump(report, open(a.report, 'w'), ensure_ascii=False, indent=1)
    if a.out and not out['ok'] and not a.force:
        print('plan NON écrit : le contrôle échoue (voir VERDICT) ; la page reste en reconstruction en colonnes', file=sys.stderr)
    elif a.out:
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        json.dump(out, open(a.out, 'w'), separators=(',', ':'))
        print('écrit', a.out, os.path.getsize(a.out), 'octets', file=sys.stderr)
    return out

if __name__ == '__main__':
    try: main()
    except Abandon as e:
        print('  échec page :', e, file=sys.stderr)
        print('VERDICT abandon', file=sys.stderr)
        print('plan NON écrit : le contrôle échoue (voir VERDICT) ; la page reste en reconstruction en colonnes', file=sys.stderr)
