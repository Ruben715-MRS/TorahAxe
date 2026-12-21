"""Alignement des lignes imprimées sur nos textes par la lecture des lettres (OCR), et non plus seulement par la largeur des mots.

Chaque ligne détectée sur le scan est lue par Tesseract (modèle hébreu « heb »). La Guémara, en écriture carrée, est lue presque sans faute ;
l'écriture Rachi (Rachi et Tossafot) est lue avec des confusions de lettres, mais elles sont régulières (ה lu ס, א lu 6…) : la table
`ocr_equiv.json` (apprise par `learn_equiv`) dit quelles lectures valent quelles lettres.
On aligne ensuite, lettre à lettre, la suite des lignes lues sur le flux de nos mots (alignement à début et fin libres : la page imprimée est
une tranche du flux), ce qui donne le premier mot de chaque ligne. Le même alignement mesure, ligne par ligne, la part de lettres qui ne
correspondent pas : c'est le contrôle de qualité du plan.
Dépendances : tesseract (paquet système, avec le modèle heb), edlib.
"""
import json, os, re, subprocess, tempfile
import cv2, numpy as np
import edlib

HERE = os.path.dirname(os.path.abspath(__file__))
EQUIV_FILE = os.path.join(HERE, 'ocr_equiv.json')
FINALS = str.maketrans('ךםןףץ', 'כמנפצ')
HEB = re.compile(r'[\u05D0-\u05EA]')
NIKUD = re.compile(r'[\u0591-\u05C7]')
JUMP = 25                                          # coût d'un saut dans nos textes, en lettres (voir _jmap)
SKIP = set(' \t\'"`.,:;!?|‘’“”״׳-–—_~*•·')    # ponctuation : ni dans l'alignement, ni dans la mesure

def norm_text_word(w):
    """Un mot de nos textes, réduit à ses lettres (sans voyelles, sans ponctuation, finales ramenées à la forme courante)."""
    w = re.sub(r'<[^>]+>', '', NIKUD.sub('', w)).translate(FINALS)
    return ''.join(HEB.findall(w))

def norm_ocr(s, script):
    """Une ligne lue par l'OCR, réduite aux caractères utiles. Pour l'écriture Rachi, les chiffres et lettres latines sont gardés :
    ce sont des lettres hébraïques mal reconnues (voir ocr_equiv.json)."""
    s = s.translate(FINALS)
    if script == 'G': return ''.join(HEB.findall(s))
    return ''.join(c for c in s if c not in SKIP and not c.isspace())

# ------------------------------------------------------------------ lecture
def ocr_lines(gray, lines, stream, scale=3, pitch=None):
    """Lit chaque ligne (y, x0, x1) : les bandes de lignes sont recopiées l'une sous l'autre sur une image blanche, agrandie, lue en une fois
    (mode « bloc de texte » de Tesseract) ; chaque mot lu est rendu à la bande d'où il vient. Renvoie une chaîne par ligne."""
    if not lines: return []
    if pitch is None:
        ys = sorted(y for y, _, _ in lines); dy = np.diff(ys); dy = dy[dy > 6]
        pitch = float(np.median(dy)) if len(dy) else (19.0 if stream == 'G' else 16.0)
    ink = (gray < 150).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(ink, connectivity=8)
    up = down = int(pitch * 0.9)
    hb = up + down + 1; gap = 10; H = hb + gap
    W = max(x1 - x0 for _, x0, x1 in lines) + 16
    canvas = np.full((H * len(lines) + gap, W), 255, np.uint8)
    for k, (y, x0, x1) in enumerate(lines):
        ya, yb, xa, xb = max(0, y - up), y + down + 1, max(0, x0 - 2), x1 + 2
        crop = gray[ya:yb, xa:xb].copy(); lb = lab[ya:yb, xa:xb]
        # on ne garde que les signes de cette ligne : composantes dont le centre est à moins d'un demi-pas de la ligne (les hampes de ל et
        # les jambages de ק ך ן ף ץ restent entiers ; ceux des lignes voisines sont effacés)
        ids = np.unique(lb[lb > 0])
        keep = np.zeros(n, bool); keep[ids] = np.abs(cen[ids, 1] - y) <= pitch * 0.5
        crop[(lb > 0) & ~keep[lb]] = 255
        crop[(lb == 0) & (crop < 200)] = 255
        top = gap + k * H; canvas[top:top + crop.shape[0], W - 8 - crop.shape[1]:W - 8] = crop     # alignées à droite (écriture de droite à gauche)
    big = cv2.resize(canvas, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, 'l.png'); cv2.imwrite(p, big)
        out = subprocess.run(['tesseract', p, '-', '-l', 'heb', '--psm', '6', 'tsv'], capture_output=True, text=True, check=True).stdout
    words = [[] for _ in lines]
    for row in out.splitlines()[1:]:
        f = row.split('\t')
        if len(f) < 12 or f[0] != '5' or not f[11].strip(): continue
        left, top, w, h = (int(v) for v in f[6:10])
        k = int(((top + h / 2) / scale - gap / 2) // H)
        if 0 <= k < len(lines): words[k].append((-left, f[11]))
    return [' '.join(t for _, t in sorted(ws)) for ws in words]

# ------------------------------------------------------------------ table des confusions de l'écriture Rachi
def load_equiv():
    if os.path.exists(EQUIV_FILE):
        d = json.load(open(EQUIV_FILE, encoding='utf-8'))
        return {k: [tuple(p) for p in v] for k, v in d.items()}
    return {'G': [], 'R': []}

def script_of(stream): return 'G' if stream == 'G' else 'R'

# ------------------------------------------------------------------ alignement
def _walk(cigar):
    for n, op in re.findall(r'(\d+)([=XID])', cigar): yield op, int(n)

def _map(query, target, eq, lo=0, hi=None):
    """Alignement à début et fin libres de `query` dans target[lo:hi]. Renvoie (distance, qmap : position dans target de chaque lettre lue
    reconnue (-1 sinon), paires de substitution)."""
    t = target[lo:hi]
    r = edlib.align(query, t, mode='HW', task='path', additionalEqualities=eq or None)
    qmap = np.full(len(query), -1); pairs = []; qi, ti = 0, r['locations'][0][0]
    for op, n in _walk(r['cigar']):
        if op in '=X':
            for _ in range(n):
                if op == '=': qmap[qi] = lo + ti
                if query[qi] != t[ti]: pairs.append((query[qi], t[ti]))
                qi += 1; ti += 1
        elif op == 'I': qi += n
        else: ti += n
    return r['editDistance'], qmap, pairs

def _jmap(query, target, eq, jump, delc=None):
    """Alignement de `query` dans `target` à début et fin libres, avec SAUTS : à tout moment, l'alignement peut reprendre n'importe où dans
    `target` pour un coût fixe `jump` (en lettres). Une page imprimée suit nos textes, sauf quand un commentaire y est rangé ailleurs ; un saut
    coûte moins que de sauter ou de mal apparier les lettres d'un passage entier. Programmation dynamique ligne à ligne (numpy) :
    apparier (0 si lettres égales ou équivalentes, 1 sinon), lettre lue en trop (1), lettre de nos textes sautée (`delc`, par lettre : moins cher
    hors initiale, pour les abréviations imprimées, ת"ר pour תנו רבנן), saut (`jump`).
    Renvoie (coût, qmap : position dans target de chaque lettre lue reconnue (-1 sinon), paires de substitution)."""
    n, m = len(query), len(target)
    tarr = np.frombuffer(target.encode('utf-32-le'), dtype=np.uint32)
    masks = {}
    for c in set(query):
        mk = tarr == ord(c)
        for o, t in eq:
            if o == c: mk |= tarr == ord(t)
        masks[c] = mk
    INS, DIAG, DEL, JMP = 1, 2, 3, 4
    ops = np.zeros((n + 1, m + 1), np.uint8); jfrom = np.zeros(n + 1, np.int64)
    prev = np.zeros(m + 1)                         # début libre
    dc = np.ones(m) if delc is None else np.asarray(delc, float)
    idx = np.concatenate([[0.0], np.cumsum(dc)])      # coût cumulé des lettres sautées
    for i in range(1, n + 1):
        cost = np.where(masks[query[i - 1]], 0.0, 1.0)
        row = prev + 1.0; op = np.full(m + 1, INS, np.uint8)
        d = prev[:-1] + cost
        better = d < row[1:]; row[1:][better] = d[better]; op[1:][better] = DIAG
        acc = np.minimum.accumulate(row - idx) + idx   # lettres de nos textes sautées, de gauche à droite
        better = acc < row - 1e-9; row = np.where(better, acc, row); op[better] = DEL
        jb = int(np.argmin(row)); jv = row[jb] + jump
        better = jv < row - 1e-9; row = np.where(better, jv, row); op[better] = JMP; jfrom[i] = jb
        ops[i] = op; prev = row
    j = int(np.argmin(prev)); best = float(prev[j]); i = n
    qmap = np.full(n, -1); pairs = []
    while i > 0:
        o = ops[i, j]
        if o == DIAG:
            if masks[query[i - 1]][j - 1]: qmap[i - 1] = j - 1
            if query[i - 1] != target[j - 1]: pairs.append((query[i - 1], target[j - 1]))
            i -= 1; j -= 1
        elif o == INS: i -= 1
        elif o == DEL: j -= 1
        elif o == JMP: j = int(jfrom[i])
        else: break
    return best, qmap, pairs

def _adist(q, words, eq, cheap=0.4):
    """Distance entre une ligne lue et des mots (liste), les lettres non initiales de nos mots pouvant manquer à moindre coût
    (abréviations imprimées : ר' pour רבי, ת"ר pour תנו רבנן)."""
    t = ''.join(words)
    if not q or not t: return float(max(len(q), sum(1 for w in words if w)))
    delc = np.concatenate([[1.0] + [cheap] * (len(w) - 1) for w in words if w])
    C = np.concatenate([[0.0], np.cumsum(delc)])
    tarr = np.array([ord(c) for c in t]); eqd = {}
    for o, x in eq: eqd.setdefault(o, set()).add(ord(x))
    prev = C.copy()
    for c in q:
        mk = (tarr == ord(c)) | np.isin(tarr, list(eqd.get(c, ()))) if c in eqd else tarr == ord(c)
        row = prev + 1.0
        row[1:] = np.minimum(row[1:], prev[:-1] + np.where(mk, 0.0, 1.0))
        row = np.minimum.accumulate(row - C) + C
        prev = row
    return float(prev[-1])

def _dist(a, b, eq):
    if not a and not b: return 0.0
    if not a or not b: return 1.0
    d = edlib.align(a, b, mode='NW', task='distance', additionalEqualities=[p for p in eq if p[0] in a] or None)['editDistance']
    return d / max(len(a), len(b))

def align(ocr, words, stream, equiv=None, widths=None, wpred=None, full=None):
    """`ocr` = une chaîne lue par ligne ; `words` = nos mots (texte brut) du flux étendu.
    Renvoie `runs` (tranches [début, fin) de `words`, dans l'ordre de l'imprimé ; une seule tranche dans le cas courant), `pos` (pour chaque ligne,
    rang de son premier mot dans la suite des tranches mises bout à bout), `err` (part de lettres non concordantes, par ligne) et les substitutions vues.
    1. Alignement lettre à lettre de toutes les lignes, d'un seul tenant, sur le flux (début et fin libres).
    2. Nos données ne rangent pas toujours les commentaires dans l'ordre de l'imprimé (un dibbour de Tossafot imprimé ailleurs, par exemple) :
       une suite de lignes qui ne concordent pas est cherchée ailleurs dans le flux, avec ses deux lignes voisines, dont on garde la partie qui y
       concorde (le saut peut tomber au milieu d'une ligne) ; le nouvel emplacement est gardé s'il concorde nettement mieux.
    3. Chaque coupure est ensuite ajustée (±2 mots) sur les lettres lues et, en second, sur la largeur : `widths` = largeur imprimée de chaque
       ligne (px), `wpred` = largeur de chacun de nos mots dans la police de l'appli (em), `full` = ligne justifiée (sinon fin de paragraphe).
       La largeur rattrape un mot que l'OCR n'a pas lu en début ou en fin de ligne."""
    script = script_of(stream)
    equiv = load_equiv() if equiv is None else equiv
    tw = [norm_text_word(w) for w in words]
    target = ''.join(tw); woc = np.repeat(np.arange(len(tw)), [len(x) for x in tw])
    wstart = np.cumsum([0] + [len(x) for x in tw])
    qs = [norm_ocr(s, script) for s in ocr]; K = len(qs)
    query = ''.join(qs); qstart = np.cumsum([0] + [len(x) for x in qs])
    if not query or not target: return None
    eq = [p for p in equiv.get(script, []) if p[0] in query]
    delc = np.concatenate([[1.0] + [0.5] * (len(w) - 1) for w in tw if w]) if target else None
    dist, qmap, pairs = _jmap(query, target, eq, JUMP, delc)
    bad_thr = 0.3 if script == 'G' else 0.45

    def build(qm):
        """Suite imprimée des mots d'après la correspondance des lettres : tranches de nos mots, premier mot de chaque ligne, écart par ligne."""
        runs = []; first = [None] * K; owner = {}
        for k in range(K):
            for i in range(qstart[k], qstart[k + 1]):
                t = qm[i]
                if t < 0: continue
                w = int(woc[t])
                if w in owner: continue
                if (t - wstart[w]) * 2 > len(tw[w]) and (w - 1) in owner: continue   # fin d'un mot commencé plus haut : déjà placé
                if (t - wstart[w]) * 2 > len(tw[w]) and not runs: continue         # fin d'un mot commencé sur la page d'avant
                if runs and runs[-1][1] <= w <= runs[-1][1] + 12 and not any(x in owner for x in range(runs[-1][1], w)):
                    for x in range(runs[-1][1], w + 1): owner[x] = len(runs) - 1
                    runs[-1][1] = w + 1
                else:
                    runs.append([w, w + 1]); owner[w] = len(runs) - 1
                if first[k] is None: first[k] = (len(runs) - 1, w)
        if not runs: return None
        off = np.cumsum([0] + [b - a for a, b in runs])
        pos = []
        for k in range(K):
            if first[k] is None: pos.append(pos[-1] if pos else 0); continue
            r, w = first[k]; pos.append(int(off[r] + w - runs[r][0]))
        for k in range(1, K): pos[k] = max(pos[k], pos[k - 1])
        V = [w for a, b in runs for w in range(a, b)]
        # affinage : chaque coupure entre deux lignes est déplacée (±2 mots) si les lettres lues des deux lignes concordent mieux
        # largeur : taille de lettre de la page (px par em), d'après les lignes justifiées telles qu'alignées par les lettres
        fsl = None
        if widths is not None and wpred is not None:
            ends0 = pos[1:] + [len(V)]
            rr = [widths[k] / (sum(wpred[w] for w in V[pos[k]:ends0[k]]) + 0.26 * (ends0[k] - pos[k] - 1))
                  for k in range(K) if (full is None or full[k]) and ends0[k] - pos[k] >= 3]
            fsl = float(np.median(rr)) if len(rr) >= 3 else None
        def wcost(k, a, b):
            if fsl is None or b <= a: return 0.0
            nat = (sum(wpred[w] for w in V[a:b]) + 0.26 * (b - a - 1)) * fsl
            over = max(0.0, nat - widths[k] * 1.03) / fsl           # en em : une ligne ne déborde pas
            under = max(0.0, widths[k] * 0.9 - nat) / fsl if (full is None or full[k]) else 0.0   # une ligne justifiée est pleine
            return 0.5 * (over + under)
        def dd(k, a, b): return _adist(qs[k], [tw[w] for w in V[a:b]], eq) + wcost(k, a, b)
        for _ in range(2):
            for k in range(K - 1):
                lo_ = pos[k]; hi_ = pos[k + 2] if k + 2 < K else len(V)
                if not (lo_ < pos[k + 1] < hi_) or not qs[k] or not qs[k + 1]: continue
                best = (dd(k, lo_, pos[k + 1]) + dd(k + 1, pos[k + 1], hi_), 0)
                for d in (-2, -1, 1, 2):
                    c = pos[k + 1] + d
                    if lo_ < c < hi_:
                        best = min(best, (dd(k, lo_, c) + dd(k + 1, c, hi_) + 0.5, d))     # (le léger surcoût garde la coupure d'origine à égalité)
                pos[k + 1] += best[1]
        if len(runs) > 1: runs, pos, V = fix_edges(runs, pos, V)
        ends = pos[1:] + [len(V)]
        err = [round(_dist(qs[k], ''.join(tw[w] for w in V[pos[k]:ends[k]]), eq), 3) for k in range(K)]
        return {'runs': runs, 'pos': pos, 'err': err}

    def fix_edges(runs, pos, V):
        """Bords des tranches, de part et d'autre d'un saut : on retire ou ajoute un ou deux mots à un bord si les lignes lues concordent mieux
        (un saut se place mal d'un mot quand le mot voisin commence par la même lettre)."""
        firsts = [V[p] if p < len(V) else None for p in pos]
        def layout(rs):
            Vn = [w for a, b in rs for w in range(a, b)]; at = {w: i for i, w in enumerate(Vn)}
            ps = []
            for k, f in enumerate(firsts):
                if f is None: ps.append(len(Vn)); continue
                if f in at: ps.append(at[f]); continue
                # premier mot retiré : la ligne commence au mot suivant de la même suite
                nxt = [at[w] for w in range(f + 1, f + 4) if w in at]
                ps.append(nxt[0] if nxt else (ps[-1] if ps else 0))
            for k in range(1, K): ps[k] = max(ps[k], ps[k - 1])
            return Vn, ps
        def total(rs):
            Vn, ps = layout(rs); en = ps[1:] + [len(Vn)]
            return sum(_adist(qs[k], [tw[w] for w in Vn[ps[k]:en[k]]], eq) for k in range(K)), Vn, ps
        cur_cost, Vb, pb = total(runs)
        for r in range(len(runs)):
            for side in (0, 1):
                if (r == 0 and side == 0) or (r == len(runs) - 1 and side == 1): continue
                best = None
                for d in (1, 2, -1, -2):
                    rs = [list(x) for x in runs]
                    if side == 0: rs[r][0] += d
                    else: rs[r][1] -= d
                    if rs[r][0] >= rs[r][1] or rs[r][0] < 0 or rs[r][1] > len(tw): continue
                    if d < 0:
                        new = range(rs[r][0], runs[r][0]) if side == 0 else range(runs[r][1], rs[r][1])
                        if any(a <= w < b for w in new for i, (a, b) in enumerate(runs) if i != r): continue
                    c, Vn, ps = total(rs)
                    if c < cur_cost - 1.0 and (best is None or c < best[0]): best = (c, rs, Vn, ps)
                if best: cur_cost, runs, Vb, pb = best[0], best[1], best[2], best[3]
        return runs, pb, Vb

    cur = build(qmap)
    if cur is None: return None
    # 2. suites de lignes qui ne concordent pas : cherchées ailleurs dans le flux
    k = 0
    while k < K:
        err = cur['err']
        if err[k] <= bad_thr or len(qs[k]) < 4: k += 1; continue
        j = k
        while j + 1 < K and (err[j + 1] > bad_thr or len(qs[j + 1]) < 4): j += 1
        lo, hi = max(0, k - 1), min(K - 1, j + 1)
        q = ''.join(qs[lo:hi + 1])
        if len(''.join(qs[k:j + 1])) >= 12:
            d2, qm2, p2 = _map(q, target, eq)
            qm = qmap.copy(); base = qstart[lo]
            qm[qstart[k]:qstart[j + 1]] = qm2[qstart[k] - base:qstart[j + 1] - base]
            # lignes voisines : la partie qui concorde au nouvel emplacement (fin de la ligne d'avant, début de la ligne d'après)
            if lo < k:
                a0, a1 = qstart[lo], qstart[k]; g = qmap[a0:a1] >= 0; r = qm2[a0 - base:a1 - base] >= 0
                c = max(range(a1 - a0 + 1), key=lambda c: (g[:c].sum() + r[c:].sum(), c))
                qm[a0 + c:a1] = qm2[a0 + c - base:a1 - base]
            if hi > j:
                a0, a1 = qstart[j + 1], qstart[hi + 1]; g = qmap[a0:a1] >= 0; r = qm2[a0 - base:a1 - base] >= 0
                c = max(range(a1 - a0 + 1), key=lambda c: (r[:c].sum() + g[c:].sum(), -c))
                qm[a0:a0 + c] = qm2[a0 - base:a0 + c - base]
            new = build(qm)
            if new and sum(new['err']) < sum(err) - 0.3 and sum(new['err'][k:j + 1]) / (j + 1 - k) <= bad_thr:
                cur, qmap, pairs = new, qm, pairs + p2
        k = j + 1
    cur.update({'pairs': pairs, 'qs': qs})
    return cur

def learn_equiv(pairs_by_script, min_n=6, min_share=0.12):
    """Table des confusions : une lecture o vaut la lettre t si cette substitution est fréquente (en nombre et en part des lectures de o)."""
    out = {}
    for script, pairs in pairs_by_script.items():
        from collections import Counter
        c = Counter(pairs); tot = Counter(o for o, t in pairs)
        out[script] = sorted([o, t] for (o, t), n in c.items() if o != t and n >= min_n and n / tot[o] >= min_share)
    return out
