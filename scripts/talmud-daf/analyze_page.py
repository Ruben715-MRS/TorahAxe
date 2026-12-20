#!/usr/bin/env python3
"""Plan de mise en page d'une page du Talmud (tsourat ha-daf) à partir de son scan.

Usage : python3 scripts/talmud-daf/analyze_page.py <scan> <traité> <amoud, ex. 3a> [--out fichier.json] [--debug dossier]

Le scan ne sert qu'ici, hors de l'application : on en tire, pour la Guémara (G), Rachi (R) et Tossafot (T), la liste des lignes imprimées
(position verticale, bords gauche et droit) et, pour chaque ligne, l'indice du premier mot de NOS textes (data/talmud/) qui s'y trouve.
L'application recompose alors la page avec ces textes, ligne par ligne : mêmes colonnes, mêmes fins de ligne, même longueur de ligne.
Seul ce plan (quelques Ko par page) est livré, jamais l'image.

Méthode : gouttières verticales (bandes blanches persistantes) -> colonnes ; pics du profil horizontal -> lignes ; découpage de chaque ligne
en mots (blobs) ; alignement de la suite des largeurs de mots de l'image sur la suite des largeurs prédites de nos mots (police de la page) ;
ajustement final des coupures sur la largeur de chaque ligne.
Dépendances : numpy, scipy, opencv-python-headless, fonttools, brotli.
"""
import argparse, json, os, re, sys
import cv2, numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
from fontTools.ttLib import TTFont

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

def two_means(vals):
    c0, c1 = min(vals), max(vals)
    for _ in range(20):
        a = [v for v in vals if abs(v - c0) <= abs(v - c1)]; b = [v for v in vals if abs(v - c0) > abs(v - c1)]
        if not a or not b: break
        n0, n1 = float(np.mean(a)), float(np.mean(b))
        if (n0, n1) == (c0, c1): break
        c0, c1 = n0, n1
    return c0, c1

def extract_lines(ink, side):
    """Toutes les lignes du corps de la page, sans supposer la forme de la page : lignes détectées colonne par colonne (gauche, centre, droite ;
    en haut, deux moitiés), étendue réelle de chaque ligne (une ligne peut franchir les gouttières), puis classement :
    ligne contenue dans la colonne de gauche / de droite = commentaire de ce côté ; dans la colonne centrale = Guémara ;
    ligne qui franchit une gouttière = Guémara si ses lettres sont hautes (≈ 10 px), commentaire sinon (≈ 8 px)."""
    g = find_gutters(ink, side)
    lo, hi = g[0][1] + 1, g[3][0]; mid = (g[1][1] + g[2][0]) // 2; yfoot = 1290
    ys = np.where(ink[56:400, mid - 6:mid + 6].sum(1) > 0)[0]
    y_g0 = 56 + int(ys[0]) if len(ys) else 130
    slots = [(g[1][0] - 3, g[1][1] + 3), (g[2][0] - 3, g[2][1] + 3), (mid - 9, mid + 9)]
    slot_ink = [ink[:, g[k][0] + 3:g[k][1] - 3].sum(1) >= 2 for k in (1, 2)]
    def slot_open(k, y): return int(slot_ink[k][max(0, y - 22):y + 23].sum()) >= 6
    strips = [('top', (lo, mid - 8), 56, y_g0 - 4), ('top', (mid + 8, hi), 56, y_g0 - 4),
              ('L', (lo, g[1][0] + 2), y_g0 - 4, yfoot), ('C', (g[1][1] - 2, g[2][0] + 2), y_g0 - 4, yfoot), ('R', (g[2][1] - 2, hi), y_g0 - 4, yfoot)]
    found = []
    for kind, (x0, x1), ya, yb in strips:
        for y in strip_lines(ink, x0, x1, ya, yb):
            e = extent(ink, x0, x1, y, 7)
            if not e or e[1] - e[0] < 18: continue
            sl = [slots[k] for k in (0, 1) if not slot_open(k, y)] + ([slots[2]] if y < y_g0 else [])     # une gouttière que du texte traverse dans cette zone ne coupe plus la ligne
            sp = span_at(ink, y, e[0], e[1], lo, hi, sl)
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
    small = sorted(l[0] for l in out if l[0] > y_g0 + 300 and hs_all[id(l)] is not None and hs_all[id(l)] <= 6.2)
    if len(small) >= 3: yb = min(yb, small[0] - 6)                       # petites notes de bas de page : lettres de ≈ 5 px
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
    # lignes de commentaire larges : en deux moitiés (centre de la ligne d'un côté ou de l'autre de la gouttière centrale), sinon pleine largeur,
    # répartie selon le texte qui reste à placer dans chaque colonne (déficit de largeur)
    full = []
    for l in sorted(wide_c):
        if l[2] - l[1] < 0.7 * (hi - lo): (left_c if (l[1] + l[2]) / 2 < mid else right_c).append(l)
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
    out = {'G': sorted(info['G']), 'R': sorted(R), 'T': sorted(T)}
    return out

# ------------------------------------------------------------------ alignement
def image_tokens(ink, lines, stream):
    toks = []
    for li, (y, x0, x1) in enumerate(lines):
        for a, b in sorted(blobs(ink, x0, x1, y, HALF[stream], THR[stream]), key=lambda t: -t[0]):   # de droite à gauche
            toks.append((li, b - a, a, b))
    return toks

def seq_align(pred, img, alpha, skip=0.55, free=False, prior=None, pw=0.0015):
    """Alignement des largeurs de mots de l'image sur celles de nos mots. Avec `free`, le texte est plus long que l'image : début et fin libres
    (la page imprimée est une tranche du flux du commentaire) ; `prior` = indice où la tranche commence le plus probablement (léger rappel)."""
    N, M = len(pred), len(img); INF = 1e18
    D = np.full((N + 1, M + 1), INF); P = np.zeros((N + 1, M + 1, 2), int)
    if free:
        for i in range(N + 1): D[i][0] = 0.0 if prior is None else pw * abs(i - prior)
    else: D[0][0] = 0
    def mc(pw, aw):
        rel = abs(aw - alpha * pw) / max(aw, alpha * pw, 6.0)
        return min(rel * rel * 6, 1.5)
    for i in range(N + 1):
        for j in range(M + 1):
            d = D[i][j]
            if d >= INF: continue
            if i < N and j < M:
                c = d + mc(pred[i], img[j][1])
                if c < D[i + 1][j + 1]: D[i + 1][j + 1] = c; P[i + 1][j + 1] = (1, 1)
            if i < N and d + skip < D[i + 1][j] and not (free and j == 0): D[i + 1][j] = d + skip; P[i + 1][j] = (1, 0)
            if j < M and d + skip < D[i][j + 1]: D[i][j + 1] = d + skip; P[i][j + 1] = (0, 1)
            if i + 1 < N and j < M:
                c = d + mc(0.8 * (pred[i] + pred[i + 1]), img[j][1]) + 0.35
                if c < D[i + 2][j + 1]: D[i + 2][j + 1] = c; P[i + 2][j + 1] = (2, 1)
            if i < N and j + 1 < M:
                c = d + mc(pred[i] * 1.1, img[j][1] + img[j + 1][1]) + 0.35
                if c < D[i + 1][j + 2]: D[i + 1][j + 2] = c; P[i + 1][j + 2] = (1, 2)
    i = int(np.argmin(D[:, M])) if free else N; j = M; path = []
    cost = D[i][M]
    while j > 0 or (not free and i > 0):
        di, dj = P[i][j]; path.append((i - di, j - dj, di, dj)); i -= di; j -= dj
    return path[::-1], cost

def line_of_words(path, img, N):
    line = [None] * N
    for i, j, di, dj in path:
        if di >= 1 and dj >= 1:
            for t in range(di): line[i + t] = img[j][0]
    last = None
    for i in range(N):
        if line[i] is None: line[i] = last
        else: last = line[i]
    nxt = None
    for i in range(N - 1, -1, -1):
        if line[i] is None: line[i] = nxt
        else: nxt = line[i]
    for i in range(1, N): line[i] = max(line[i], line[i - 1])
    return line

def refine(words, stream, widths, seq_cuts, alpha, window=3, lam=0.02):
    """Coupures finales : chaque ligne doit tenir dans sa largeur (police de la page), au plus près de l'alignement des mots."""
    N, K = len(words), len(widths)
    pw = [pred_width(stream, w) * alpha * (1.05 if w[1] and stream != 'G' else 1) for w in words]
    space = 0.26 * alpha
    cum = np.concatenate([[0], np.cumsum(pw)])
    INF = 1e18
    cost = np.full((K + 1, N + 1), INF); back = np.zeros((K + 1, N + 1), int); cost[0][0] = 0
    for k in range(1, K + 1):
        W = widths[k - 1]; c0 = seq_cuts[k]
        for j in range(max(k, c0 - window), min(N, c0 + window) + 1):
            best = INF; bi = -1
            for i in range(max(k - 1, seq_cuts[k - 1] - window), min(j, seq_cuts[k - 1] + window) + 1):
                if cost[k - 1][i] >= INF or j <= i: continue
                nat = cum[j] - cum[i] + (j - i - 1) * space
                err = (nat - W) / W
                c = cost[k - 1][i] + err * err + lam * (abs(j - c0))
                if c < best: best = c; bi = i
            cost[k][j] = best; back[k][j] = bi
    if cost[K][N] >= INF: return seq_cuts
    j = N; cuts = [N]
    for k in range(K, 0, -1):
        i = back[k][j]; cuts.append(i); j = i
    return cuts[::-1]

def align_stream(ink, stream, ext, base, ncur, lines, free):
    pw = 0.06 if stream == 'G' else 0.0015
    """Place les mots (`ext`, dont l'amoud occupe [base, base + ncur[) sur les lignes imprimées. Renvoie les indices (relatifs au début de l'amoud,
    éventuellement négatifs ou ≥ ncur : débordement sur la page voisine) du premier mot de chaque ligne et de la fin de la page."""
    pred = [pred_width(stream, w) * (1.05 if w[1] and stream != 'G' else 1) for w in ext]
    img = image_tokens(ink, lines, stream)
    alpha = 16.0
    prior = base if free else None
    for _ in range(3):
        path, cost = seq_align(pred, img, alpha, free=free, prior=prior, pw=pw)
        ratios = [img[j][1] / pred[i] for i, j, di, dj in path if di == 1 and dj == 1]
        if ratios: alpha = float(np.median(ratios))
    path, cost = seq_align(pred, img, alpha, free=free, prior=prior, pw=pw)
    # premier mot de chaque ligne, d'après les mots mis en correspondance
    first = {}; i_start = None; i_end = 0
    for i, j, di, dj in path:
        if di >= 1 and dj >= 1:
            if i_start is None: i_start = i
            i_end = max(i_end, i + di)
            for t in range(di):
                k = img[j][0]
                if k not in first or i + t < first[k]: first[k] = i + t
    if i_start is None: i_start = base
    K = len(lines); cuts = [None] * (K + 1)
    for k in range(K):
        if k in first: cuts[k] = first[k]
    cuts[0] = i_start if cuts[0] is None or cuts[0] > i_start else cuts[0]; cuts[0] = i_start
    cuts[K] = i_end
    last = cuts[0]
    for k in range(1, K):
        if cuts[k] is None: cuts[k] = last
        cuts[k] = max(cuts[k], last); last = cuts[k]
    cuts[K] = max(cuts[K], last)
    words = ext[i_start:cuts[K]]
    rel = [c - i_start for c in cuts]
    rel = [int(c) for c in refine(words, stream, [x1 - x0 for y, x0, x1 in lines], rel, alpha)]
    cuts = [int(c + i_start - base) for c in rel]
    stats = {'cost': float(cost), 'alpha': round(alpha, 2), 'blobs': len(img), 'words': ncur, 'placed': len(words), 'start': cuts[0], 'end': cuts[K], 'matched': sum(1 for q in path if q[2] == 1 and q[3] == 1)}
    return cuts, stats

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

def verdict(st, stream='R'):
    """Contrôle de vraisemblance d'un flux : taille de lettre constante d'une page à l'autre (≈ 16 px/em), autant de mots placés que de blocs lus
    (la Guémara a davantage de mots que de blocs : abréviations imprimées développées dans nos textes), et une bonne part de mots en correspondance directe.
    Un flux qui échoue ne doit pas être livré (repli sur la reconstruction en colonnes). Renvoie (1 ou 0, raison)."""
    b = max(st['blobs'], 1); r = st['placed'] / b; why = []
    if not 15.3 <= st['alpha'] <= 17.0: why.append('lettres %.1f' % st['alpha'])
    if not (0.9 <= r <= (1.25 if stream == 'G' else 1.1)) and abs(st['placed'] - st['blobs']) > 8: why.append('mots/blocs %.2f' % r)     # (tolérance absolue pour les flux très courts)
    if st['matched'] / b < 0.55: why.append('correspondance %.2f' % (st['matched'] / b))
    return (0 if why else 1), ' '.join(why)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('scan'); ap.add_argument('tractate'); ap.add_argument('amoud')
    ap.add_argument('--out'); ap.add_argument('--force', action='store_true', help='écrire le plan même si le contrôle échoue (essais)'); ap.add_argument('--start', default='2a', help="premier amoud du traité (index.json : start)")
    a = ap.parse_args()
    side = a.amoud[-1]; num = int(a.amoud[:-1]); start_num = int(a.start[:-1])
    page = (num - start_num) * 2 + (0 if side == 'a' else 1) - (0 if a.start[-1] == 'a' else 1)
    im, ink = load(a.scan)
    lines, info = extract_lines(ink, side)
    ext_cache = {x: ext_tokens(x, a.tractate, page, 40 if x == 'G' else 700) for x in 'GRT'}
    memo = {}
    def run(x, ls):
        key = (x, tuple(tuple(l) for l in ls))
        if key not in memo:
            e, bs, nc = ext_cache[x]
            memo[key] = align_stream(ink, x, e, bs, nc, ls, True)
        return memo[key]
    # blocs pleine largeur : on garde l'attribution (gauche / droite) qui donne le meilleur alignement des deux commentaires
    sides = list(info['defaults'])
    if info['groups']:
        base_cost = sum(run(x, lines[x])[1]['cost'] for x in 'RT')
        for i in range(len(sides)):
            alt = list(sides); alt[i] = 'R' if sides[i] == 'L' else 'L'
            ls2 = assemble(info, alt, side)
            c2 = sum(run(x, ls2[x])[1]['cost'] for x in 'RT')
            print('bloc', i, 'défaut', sides[i], 'coût %.1f' % base_cost, 'inversé %.1f' % c2, file=sys.stderr)
            if c2 < base_cost - 1.0: sides, lines, base_cost = alt, ls2, c2
    out = {'v': 2, 'w': int(ink.shape[1]), 'h': int(max(l[0] for s in 'GRT' for l in lines[s])) + 14, 'side': side, 'streams': {}}
    for s in 'GRT':
        ncur = ext_cache[s][2]
        cuts, st = run(s, lines[s])
        full = justified(lines[s])
        ls = [[int(y), int(x0), int(x1), cuts[k], 1 if full[k] else 0] for k, (y, x0, x1) in enumerate(lines[s])]
        ys = [l[0] for l in ls]
        pitch = int(np.median(np.diff(ys))) if len(ys) > 1 else 16
        out['streams'][s] = {'n': ncur, 'a': cuts[0], 'e': cuts[len(ls)], 'fs': st['alpha'], 'p': pitch, 'lines': ls}
        print(s, st, 'lignes', len(ls), file=sys.stderr)
        out['streams'][s]['q'], why = verdict(st, s)
        if why: print('  échec', s, why, file=sys.stderr)
    out['ok'] = int(all(v['q'] for v in out['streams'].values()))
    print('VERDICT', {k: v['q'] for k, v in out['streams'].items()}, file=sys.stderr)
    if a.out and not out['ok'] and not a.force:
        print('plan NON écrit : le contrôle de vraisemblance échoue (voir VERDICT) ; la page reste en reconstruction en colonnes', file=sys.stderr)
    elif a.out:
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        json.dump(out, open(a.out, 'w'), separators=(',', ':'))
        print('écrit', a.out, os.path.getsize(a.out), 'octets', file=sys.stderr)
    return out

if __name__ == '__main__':
    main()
