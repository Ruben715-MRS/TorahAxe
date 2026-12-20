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
def regular_geometry(ink, side):
    """Pages courantes : marge | Tossafot | Guémara | Rachi | marge, séparées par quatre gouttières. Rachi est du côté de la reliure :
    à droite pour une page a (recto), à gauche pour une page b."""
    g = [w for w in white_cols(ink, 200, 600) if w[0] > 100]
    if len(g) != 4: raise SystemExit('page non régulière (gouttières : %s) : à traiter à part' % g)
    gut = cv2.morphologyEx((1 - ink).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (4, 48)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(gut, connectivity=4)
    comps = [(st[i, 0], st[i, 0] + st[i, 2], st[i, 1], st[i, 1] + st[i, 3]) for i in range(1, n) if st[i, 3] >= 120 and st[i, 2] <= 40 and 60 < st[i, 0] < 960]
    def comp_near(x):
        c = [k for k in comps if k[0] <= x <= k[1] + 2]
        return max(c, key=lambda k: k[3] - k[2]) if c else None
    return {'g': g, 'cTG': comp_near(g[1][0] + 5), 'cGR': comp_near(g[2][0] + 5), 'cCenter': [k for k in comps if 480 <= k[0] <= 520]}

def extract_lines(ink, side):
    geo = regular_geometry(ink, side)
    g = geo['g']
    # colonnes : side a -> Tossafot à gauche, Rachi à droite ; side b : l'inverse
    left_x = (g[0][1] + 4, g[1][0] - 2); gem_x = (g[1][1] + 2, g[2][0] - 2); right_x = (g[2][1] + 2, g[3][0] - 2)
    lo, hi = g[0][1] + 1, g[3][0]
    mid_g = (geo['cCenter'][0][0] + 4, geo['cCenter'][0][1] - 4) if geo['cCenter'] else (497, 509)
    # début de la Guémara : première ligne d'encre dans la gouttière centrale du haut
    band = ink[56:400, mid_g[0]:mid_g[1]].sum(1)
    ys = np.where(band > 0)[0]
    y_g0 = 56 + int(ys[0]) if len(ys) else 130
    T, R, G = [], [], []
    tkey, rkey = ('T', 'R') if side == 'a' else ('R', 'T')
    for key, (x0, x1) in ((tkey, (lo, mid_g[0] - 2)), (rkey, (mid_g[1] + 2, hi))):
        for y in find_lines(ink, x0, x1, 56, y_g0 - 4):
            e = extent(ink, x0, x1, y, 7)
            if e: (T if key == 'T' else R).append((y, e[0], e[1]))
    cTG, cGR = geo['cTG'], geo['cGR']
    yb = geo['cCenter'][0][2] if geo['cCenter'] else 1036      # début de la bande du bas
    t_end = (cTG[3] if cTG else yb) ; r_end = (cGR[3] if cGR else yb)
    cols = {'T': left_x if side == 'a' else right_x, 'R': right_x if side == 'a' else left_x}
    ends = {'T': t_end if side == 'a' else r_end, 'R': r_end if side == 'a' else t_end}
    # Tossafot/Rachi en colonne
    for key, lst in (('T', T), ('R', R)):
        x0, x1 = cols[key]; y1 = ends[key] + (28 if key == 'T' else 0)
        for y in find_lines(ink, x0, x1, y_g0 - 4, y1):
            if y > yb + 36: continue
            wide = y > yb - 6 and (cTG is None or y > cTG[3] - 40 or True) and y > max(t_end, r_end) - 40
            e = extent(ink, lo, hi, y, 7) if wide else extent(ink, x0, x1, y, 7)
            if e: lst.append((y, e[0], e[1]))
    # Guémara : étroite tant que les deux gouttières existent, puis plus large (côté libéré)
    y_widen = min(t_end, r_end)
    narrow = find_lines(ink, gem_x[0], gem_x[1], y_g0 - 4, y_widen - 5)
    for y in narrow:
        e = extent(ink, gem_x[0], gem_x[1], y, 8)
        if e: G.append((y, e[0], e[1]))
    wx0 = gem_x[0] if t_end >= r_end else lo
    wx1 = gem_x[1] if r_end >= t_end else hi
    if t_end >= r_end: wx1 = hi
    else: wx0 = lo
    wide_lines = find_lines(ink, wx0, wx1, (narrow[-1] + 10) if narrow else y_widen, yb + 4)
    for y in wide_lines:
        e = extent(ink, wx0, wx1, y, 8)
        if e: G.append((y, e[0], e[1]))
    for l in (G, R, T): l.sort()
    # dédoublonnage de lignes trop proches (même pas)
    return {'G': G, 'R': R, 'T': T}, {'y_g0': y_g0, 'yb': yb}

# ------------------------------------------------------------------ alignement
def image_tokens(ink, lines, stream):
    toks = []
    for li, (y, x0, x1) in enumerate(lines):
        for a, b in sorted(blobs(ink, x0, x1, y, HALF[stream], THR[stream]), key=lambda t: -t[0]):   # de droite à gauche
            toks.append((li, b - a, a, b))
    return toks

def seq_align(pred, img, alpha, skip=0.55):
    N, M = len(pred), len(img); INF = 1e18
    D = np.full((N + 1, M + 1), INF); P = np.zeros((N + 1, M + 1, 2), int); D[0][0] = 0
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
            if i < N and d + skip < D[i + 1][j]: D[i + 1][j] = d + skip; P[i + 1][j] = (1, 0)
            if j < M and d + skip < D[i][j + 1]: D[i][j + 1] = d + skip; P[i][j + 1] = (0, 1)
            if i + 1 < N and j < M:
                c = d + mc(0.8 * (pred[i] + pred[i + 1]), img[j][1]) + 0.35
                if c < D[i + 2][j + 1]: D[i + 2][j + 1] = c; P[i + 2][j + 1] = (2, 1)
            if i < N and j + 1 < M:
                c = d + mc(pred[i] * 1.1, img[j][1] + img[j + 1][1]) + 0.35
                if c < D[i + 1][j + 2]: D[i + 1][j + 2] = c; P[i + 1][j + 2] = (1, 2)
    i, j = N, M; path = []
    while i > 0 or j > 0:
        di, dj = P[i][j]; path.append((i - di, j - dj, di, dj)); i -= di; j -= dj
    return path[::-1], D[N][M]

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

def align_stream(ink, stream, words, lines):
    pred = [pred_width(stream, w) * (1.05 if w[1] and stream != 'G' else 1) for w in words]
    img = image_tokens(ink, lines, stream)
    alpha = sum(t[1] for t in img) / sum(pred)
    for _ in range(3):
        path, cost = seq_align(pred, img, alpha)
        ratios = [img[j][1] / pred[i] for i, j, di, dj in path if di == 1 and dj == 1]
        alpha = float(np.median(ratios))
    path, cost = seq_align(pred, img, alpha)
    ln = line_of_words(path, img, len(words))
    cuts = [0] * (len(lines) + 1)
    for k in range(len(lines)):
        cuts[k] = ln.index(k) if k in ln else (cuts[k - 1] if k else 0)
    cuts[len(lines)] = len(words)
    for k in range(1, len(lines) + 1): cuts[k] = max(cuts[k], cuts[k - 1])
    cuts = [int(c) for c in refine(words, stream, [x1 - x0 for y, x0, x1 in lines], cuts, alpha)]
    stats = {'alpha': round(alpha, 2), 'blobs': len(img), 'words': len(words), 'matched': sum(1 for p in path if p[2] == 1 and p[3] == 1)}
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

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('scan'); ap.add_argument('tractate'); ap.add_argument('amoud')
    ap.add_argument('--out'); ap.add_argument('--start', default='2a', help="premier amoud du traité (index.json : start)")
    a = ap.parse_args()
    side = a.amoud[-1]; num = int(a.amoud[:-1]); start_num = int(a.start[:-1])
    page = (num - start_num) * 2 + (0 if side == 'a' else 1) - (0 if a.start[-1] == 'a' else 1)
    im, ink = load(a.scan)
    lines, info = extract_lines(ink, side)
    out = {'v': 1, 'w': int(ink.shape[1]), 'h': int(max(l[0] for s in 'GRT' for l in lines[s])) + 14, 'side': side, 'streams': {}}
    for s in 'GRT':
        words = page_tokens(s, a.tractate, page)
        cuts, st = align_stream(ink, s, words, lines[s])
        full = justified(lines[s])
        ls = [[int(y), int(x0), int(x1), cuts[k], 1 if full[k] else 0] for k, (y, x0, x1) in enumerate(lines[s])]
        ys = [l[0] for l in ls]
        pitch = int(np.median(np.diff(ys))) if len(ys) > 1 else 16
        out['streams'][s] = {'n': len(words), 'fs': st['alpha'], 'p': pitch, 'lines': ls}
        print(s, st, 'lignes', len(ls), file=sys.stderr)
    if a.out:
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        json.dump(out, open(a.out, 'w'), separators=(',', ':'))
        print('écrit', a.out, os.path.getsize(a.out), 'octets', file=sys.stderr)
    return out

if __name__ == '__main__':
    main()
